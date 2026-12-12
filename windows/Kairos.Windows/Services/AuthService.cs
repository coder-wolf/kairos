using System;
using System.Diagnostics;
using System.IO;
using System.Linq;
using System.Net;
using System.Net.Sockets;
using System.Security.Cryptography;
using System.Text;
using System.Threading;
using System.Threading.Tasks;
using Kairos.Windows.Models;

namespace Kairos.Windows.Services;

public sealed class AuthService
{
    public async Task<string> ConnectAsync(CancellationToken cancellationToken = default)
    {
        var verifier = RandomUrlSafe(32);
        var challenge = Base64Url(SHA256.HashData(Encoding.UTF8.GetBytes(verifier)));
        var state = RandomUrlSafe(16);
        var device = Environment.MachineName;

        var listener = new TcpListener(IPAddress.Loopback, 0);
        listener.Start();
        var port = ((IPEndPoint)listener.LocalEndpoint).Port;
        var callback = $"http://127.0.0.1:{port}/callback";

        var connectUrl = BuildConnectUrl(challenge, device, state, callback);
        try
        {
            Process.Start(new ProcessStartInfo(connectUrl) { UseShellExecute = true });
        }
        catch (Exception error)
        {
            listener.Stop();
            throw new AuthException($"Could not open the browser: {error.Message}");
        }

        using var timeout = CancellationTokenSource.CreateLinkedTokenSource(cancellationToken);
        timeout.CancelAfter(TimeSpan.FromMinutes(5));

        try
        {
            while (!timeout.IsCancellationRequested)
            {
                using var client = await listener.AcceptTcpClientAsync(timeout.Token).ConfigureAwait(false);
                await using var stream = client.GetStream();
                using var reader = new StreamReader(stream, Encoding.ASCII, leaveOpen: true);
                var requestLine = await reader.ReadLineAsync(timeout.Token).ConfigureAwait(false);
                if (string.IsNullOrWhiteSpace(requestLine))
                {
                    continue;
                }

                var parts = requestLine.Split(' ');
                if (parts.Length < 2)
                {
                    continue;
                }

                var target = parts[1];
                if (!target.StartsWith("/callback", StringComparison.Ordinal))
                {
                    await WriteResponseAsync(stream, 404, "Not found", timeout.Token).ConfigureAwait(false);
                    continue;
                }

                if (!Uri.TryCreate($"http://127.0.0.1:{port}{target}", UriKind.Absolute, out var callbackUri))
                {
                    await WriteResponseAsync(stream, 400, "Invalid callback", timeout.Token).ConfigureAwait(false);
                    continue;
                }

                var query = ParseQuery(callbackUri.Query);
                query.TryGetValue("state", out var returnedState);
                if (!string.Equals(returnedState, state, StringComparison.Ordinal))
                {
                    await WriteResponseAsync(stream, 400, "This sign-in request does not match.", timeout.Token)
                        .ConfigureAwait(false);
                    throw new AuthException("The sign-in response did not match this app. Start again.");
                }

                if (query.TryGetValue("error", out var error) && !string.IsNullOrWhiteSpace(error))
                {
                    await WriteResponseAsync(stream, 400, "Kairos could not connect this PC.", timeout.Token)
                        .ConfigureAwait(false);
                    throw new AuthException("Kairos could not connect this PC.");
                }

                if (!query.TryGetValue("code", out var code) || string.IsNullOrWhiteSpace(code))
                {
                    await WriteResponseAsync(stream, 400, "The sign-in response was incomplete.", timeout.Token)
                        .ConfigureAwait(false);
                    throw new AuthException("The sign-in response was incomplete. Start again.");
                }

                await WriteResponseAsync(stream, 200, "Kairos is connected. You can close this tab.", timeout.Token)
                    .ConfigureAwait(false);

                var exchange = await ApiClient.ExchangeHandoffAsync(code, verifier, timeout.Token)
                    .ConfigureAwait(false);
                return exchange.Token;
            }
        }
        finally
        {
            listener.Stop();
        }

        throw new AuthException("The sign-in timed out. Start again from the app.");
    }

    private static string BuildConnectUrl(string challenge, string device, string state, string callback)
    {
        var baseUri = ApiClient.BaseUri;
        var query = string.Join(
            "&",
            new[]
            {
                $"challenge={Uri.EscapeDataString(challenge)}",
                $"device={Uri.EscapeDataString(device)}",
                $"state={Uri.EscapeDataString(state)}",
                $"redirect={Uri.EscapeDataString(callback)}",
                "platform=windows",
            });
        return $"{baseUri.ToString().TrimEnd('/')}/desktop/connect?{query}";
    }

    private static System.Collections.Generic.Dictionary<string, string> ParseQuery(string query)
    {
        var result = new System.Collections.Generic.Dictionary<string, string>(StringComparer.Ordinal);
        foreach (var pair in query.TrimStart('?').Split('&', StringSplitOptions.RemoveEmptyEntries))
        {
            var index = pair.IndexOf('=');
            if (index < 0)
            {
                continue;
            }

            var key = Uri.UnescapeDataString(pair[..index]);
            var value = Uri.UnescapeDataString(pair[(index + 1)..]);
            result[key] = value;
        }

        return result;
    }

    private static async Task WriteResponseAsync(Stream stream, int status, string message, CancellationToken cancellationToken)
    {
        var html = $$"""
            <!doctype html>
            <html lang="en">
            <head><meta charset="utf-8"><title>Kairos</title>
            <style>
              body { margin: 0; min-height: 100vh; display: grid; place-items: center;
                     background: #0c0d10; color: #f3f0ea;
                     font: 15px/1.6 -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; }
              .card { max-width: 420px; padding: 32px; border: 1px solid #2a2d35; border-radius: 18px;
                       background: #15171c; text-align: center; }
              .mark { width: 42px; height: 42px; margin: 0 auto 16px; border-radius: 12px;
                       background: #6e65e2; display: grid; place-items: center; font-weight: 800; color: #fff; }
              h1 { font-size: 20px; margin: 0 0 6px; }
              p { color: #9b9aa3; margin: 0; }
            </style></head>
            <body><div class="card"><div class="mark">K</div>
            <h1>Kairos for Windows</h1><p>{{WebUtility.HtmlEncode(message)}}</p></div></body></html>
            """;
        var bytes = Encoding.UTF8.GetBytes(html);
        var header = Encoding.ASCII.GetBytes(
            $"HTTP/1.1 {status} {(status == 200 ? "OK" : "Error")}\r\n" +
            "Content-Type: text/html; charset=utf-8\r\n" +
            $"Content-Length: {bytes.Length}\r\n" +
            "Connection: close\r\n\r\n");
        await stream.WriteAsync(header, cancellationToken).ConfigureAwait(false);
        await stream.WriteAsync(bytes, cancellationToken).ConfigureAwait(false);
        await stream.FlushAsync(cancellationToken).ConfigureAwait(false);
    }

    private static string RandomUrlSafe(int bytes)
    {
        var buffer = RandomNumberGenerator.GetBytes(bytes);
        return Base64Url(buffer);
    }

    private static string Base64Url(byte[] data) =>
        Convert.ToBase64String(data).TrimEnd('=').Replace('+', '-').Replace('/', '_');
}

public sealed class AuthException(string message) : Exception(message);
