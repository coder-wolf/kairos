using System;
using System.Collections.Generic;
using System.Net;
using System.Net.Http;
using System.Net.Http.Json;
using System.Text.Json;
using System.Threading;
using System.Threading.Tasks;
using Kairos.Windows.Models;

namespace Kairos.Windows.Services;

public sealed class ApiException(string message, int? status = null) : Exception(message)
{
    public int? Status { get; } = status;
}

public sealed class ApiClient
{
    public static readonly Uri ProductionBase = new("https://kairos-app.live");

    private static readonly JsonSerializerOptions JsonOptions = new()
    {
        PropertyNameCaseInsensitive = true,
        DefaultIgnoreCondition = System.Text.Json.Serialization.JsonIgnoreCondition.WhenWritingNull,
    };

    private readonly HttpClient _http;
    private readonly string? _token;

    public ApiClient(string? token = null, Uri? baseUri = null)
    {
        _token = token;
        var baseAddress = baseUri ?? BaseUri;
        _http = new HttpClient
        {
            BaseAddress = baseAddress,
            Timeout = TimeSpan.FromSeconds(20),
        };
        if (!string.IsNullOrWhiteSpace(token))
        {
            _http.DefaultRequestHeaders.Authorization =
                new System.Net.Http.Headers.AuthenticationHeaderValue("Bearer", token);
        }
    }

    public static Uri BaseUri
    {
        get
        {
#if DEBUG
            if (Environment.GetEnvironmentVariable("KAIROS_API_BASE") is { Length: > 0 } configured)
            {
                return new Uri(configured);
            }
#endif
            return ProductionBase;
        }
    }

    public string? Token => _token;

    public Task<T> GetAsync<T>(string path, CancellationToken cancellationToken = default) =>
        SendAsync<T>(HttpMethod.Get, path, null, cancellationToken);

    public Task<T> PostAsync<T>(string path, object? body = null, CancellationToken cancellationToken = default) =>
        SendAsync<T>(HttpMethod.Post, path, body, cancellationToken);

    public Task<T> PatchAsync<T>(string path, object body, CancellationToken cancellationToken = default) =>
        SendAsync<T>(HttpMethod.Patch, path, body, cancellationToken);

    public Task<T> DeleteAsync<T>(string path, CancellationToken cancellationToken = default) =>
        SendAsync<T>(HttpMethod.Delete, path, null, cancellationToken);

    private async Task<T> SendAsync<T>(HttpMethod method, string path, object? body, CancellationToken cancellationToken)
    {
        using var request = new HttpRequestMessage(method, $"api/desktop/v1/{path}");
        request.Headers.Accept.ParseAdd("application/json");
        if (body is not null)
        {
            request.Content = JsonContent.Create(body, options: JsonOptions);
        }

        HttpResponseMessage response;
        try
        {
            response = await _http.SendAsync(request, cancellationToken).ConfigureAwait(false);
        }
        catch (Exception error) when (error is HttpRequestException or TaskCanceledException)
        {
            throw new ApiException("Kairos could not be reached.", null);
        }

        await using var content = await response.Content.ReadAsStreamAsync(cancellationToken).ConfigureAwait(false);
        if (!response.IsSuccessStatusCode)
        {
            string? message = null;
            try
            {
                using var document = await JsonDocument.ParseAsync(content, cancellationToken: cancellationToken)
                    .ConfigureAwait(false);
                if (document.RootElement.TryGetProperty("error", out var error))
                {
                    message = error.GetString();
                }
            }
            catch (JsonException)
            {
                // Ignore malformed error bodies.
            }

            throw new ApiException(message ?? $"Kairos returned {(int)response.StatusCode}.", (int)response.StatusCode);
        }

        var result = await JsonSerializer.DeserializeAsync<T>(content, JsonOptions, cancellationToken)
            .ConfigureAwait(false);
        return result ?? throw new ApiException("Kairos returned an empty response.");
    }

    public static async Task<ExchangeResponse> ExchangeHandoffAsync(
        string code,
        string verifier,
        CancellationToken cancellationToken = default)
    {
        using var http = new HttpClient { BaseAddress = BaseUri, Timeout = TimeSpan.FromSeconds(20) };
        using var request = new HttpRequestMessage(
            HttpMethod.Post,
            "api/desktop/v1/handoff/exchange")
        {
            Content = JsonContent.Create(new { code, verifier }, options: JsonOptions),
        };
        request.Headers.Accept.ParseAdd("application/json");

        using var response = await http.SendAsync(request, cancellationToken).ConfigureAwait(false);
        await using var stream = await response.Content.ReadAsStreamAsync(cancellationToken).ConfigureAwait(false);
        if (!response.IsSuccessStatusCode)
        {
            string? message = null;
            try
            {
                using var document = await JsonDocument.ParseAsync(stream, cancellationToken: cancellationToken)
                    .ConfigureAwait(false);
                if (document.RootElement.TryGetProperty("error", out var error))
                {
                    message = error.GetString();
                }
            }
            catch (JsonException)
            {
            }

            throw new ApiException(message ?? "Could not connect this PC.", (int)response.StatusCode);
        }

        return await JsonSerializer.DeserializeAsync<ExchangeResponse>(stream, JsonOptions, cancellationToken)
            .ConfigureAwait(false)
            ?? throw new ApiException("Kairos returned an empty response.");
    }
}
