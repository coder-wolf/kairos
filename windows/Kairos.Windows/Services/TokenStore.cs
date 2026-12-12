using System;
using System.IO;
using System.Runtime.InteropServices;
using System.Text;

namespace Kairos.Windows.Services;

public static class TokenStore
{
    private const string Target = "Kairos/device-token";

    public static string? Load()
    {
        if (OperatingSystem.IsWindows())
        {
            return ReadCredential();
        }

        var path = DevelopmentPath;
        return File.Exists(path) ? File.ReadAllText(path).Trim() : null;
    }

    public static void Save(string token)
    {
        if (OperatingSystem.IsWindows())
        {
            WriteCredential(token);
            return;
        }

        var path = DevelopmentPath;
        Directory.CreateDirectory(Path.GetDirectoryName(path)!);
        File.WriteAllText(path, token);
        if (!OperatingSystem.IsWindows())
        {
            File.SetUnixFileMode(path, UnixFileMode.UserRead | UnixFileMode.UserWrite);
        }
    }

    public static void Delete()
    {
        if (OperatingSystem.IsWindows())
        {
            CredDeleteW(Target, 1, 0);
            return;
        }

        try
        {
            File.Delete(DevelopmentPath);
        }
        catch (IOException)
        {
        }
    }

    private static string DevelopmentPath =>
        Path.Combine(
            Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
            "Kairos",
            "dev-token");

    private static string? ReadCredential()
    {
        if (!CredReadW(Target, 1, 0, out var pointer))
        {
            return null;
        }

        try
        {
            var credential = Marshal.PtrToStructure<Credential>(pointer);
            if (credential.CredentialBlob == IntPtr.Zero || credential.CredentialBlobSize <= 0)
            {
                return null;
            }

            return Marshal.PtrToStringUni(credential.CredentialBlob, credential.CredentialBlobSize / 2);
        }
        finally
        {
            CredFree(pointer);
        }
    }

    private static void WriteCredential(string token)
    {
        var bytes = Encoding.Unicode.GetBytes(token);
        var blob = Marshal.AllocHGlobal(bytes.Length);
        Marshal.Copy(bytes, 0, blob, bytes.Length);

        var credential = new Credential
        {
            Type = 1,
            TargetName = Target,
            CredentialBlobSize = bytes.Length,
            CredentialBlob = blob,
            Persist = 2,
            UserName = Environment.UserName,
        };

        try
        {
            if (!CredWriteW(ref credential, 0))
            {
                throw new InvalidOperationException($"Could not store the device token ({Marshal.GetLastWin32Error()}).");
            }
        }
        finally
        {
            Marshal.FreeHGlobal(blob);
        }
    }

    [StructLayout(LayoutKind.Sequential, CharSet = CharSet.Unicode)]
    private struct Credential
    {
        public int Flags;
        public int Type;
        public string TargetName;
        public string? Comment;
        public long LastWritten;
        public int CredentialBlobSize;
        public IntPtr CredentialBlob;
        public int Persist;
        public int AttributeCount;
        public IntPtr Attributes;
        public string? TargetAlias;
        public string? UserName;
    }

    [DllImport("advapi32.dll", EntryPoint = "CredReadW", CharSet = CharSet.Unicode, SetLastError = true)]
    private static extern bool CredReadW(string target, int type, int flags, out IntPtr credential);

    [DllImport("advapi32.dll", EntryPoint = "CredWriteW", CharSet = CharSet.Unicode, SetLastError = true)]
    private static extern bool CredWriteW(ref Credential credential, int flags);

    [DllImport("advapi32.dll", EntryPoint = "CredDeleteW", CharSet = CharSet.Unicode, SetLastError = true)]
    private static extern bool CredDeleteW(string target, int type, int flags);

    [DllImport("advapi32.dll")]
    private static extern void CredFree(IntPtr buffer);
}
