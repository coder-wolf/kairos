using System;
using System.Runtime.InteropServices;
using System.Threading;
using Avalonia.Threading;

namespace Kairos.Windows.Services;

/// <summary>
/// Registers system-wide hotkeys on Windows using a dedicated message-loop thread.
/// No-ops on other platforms so the app still builds and runs cross-platform.
/// </summary>
public static class GlobalHotkeys
{
    private const int WmHotkey = 0x0312;
    private const uint ModAlt = 0x0001;
    private const uint ModControl = 0x0002;
    private const uint ModShift = 0x0004;
    private const uint VkSpace = 0x20;
    private const uint VkK = 0x4B;

    private const int ToggleId = 1;
    private const int StopId = 2;
    private const int OpenId = 3;

    private static Thread? _thread;
    private static Action? _toggle;
    private static Action? _stop;
    private static Action? _open;

    [DllImport("user32.dll", SetLastError = true)]
    private static extern bool RegisterHotKey(IntPtr hWnd, int id, uint fsModifiers, uint vk);

    [DllImport("user32.dll", SetLastError = true)]
    private static extern bool UnregisterHotKey(IntPtr hWnd, int id);

    [DllImport("user32.dll")]
    private static extern int GetMessage(out Msg msg, IntPtr hWnd, uint min, uint max);

    [DllImport("user32.dll")]
    private static extern bool TranslateMessage(ref Msg msg);

    [DllImport("user32.dll")]
    private static extern IntPtr DispatchMessage(ref Msg msg);

    [StructLayout(LayoutKind.Sequential)]
    private struct Msg
    {
        public IntPtr Hwnd;
        public uint Message;
        public IntPtr WParam;
        public IntPtr LParam;
        public uint Time;
        public int PointX;
        public int PointY;
        public uint Private;
    }

    public static void Register(Action toggle, Action stop, Action open)
    {
        if (!OperatingSystem.IsWindows())
        {
            return;
        }

        _toggle = toggle;
        _stop = stop;
        _open = open;

        _thread = new Thread(Run)
        {
            IsBackground = true,
            Name = "Kairos hotkeys",
        };
        _thread.Start();
    }

    private static void Run()
    {
        // Another app may already own a shortcut; the rest keep working.
        RegisterHotKey(IntPtr.Zero, ToggleId, ModControl | ModAlt, VkSpace);
        RegisterHotKey(IntPtr.Zero, StopId, ModControl | ModAlt | ModShift, VkSpace);
        RegisterHotKey(IntPtr.Zero, OpenId, ModControl | ModAlt, VkK);

        while (GetMessage(out var msg, IntPtr.Zero, 0, 0) > 0)
        {
            if (msg.Message == WmHotkey)
            {
                switch (msg.WParam.ToInt32())
                {
                    case ToggleId:
                        Dispatch(_toggle);
                        break;
                    case StopId:
                        Dispatch(_stop);
                        break;
                    case OpenId:
                        Dispatch(_open);
                        break;
                }
            }

            TranslateMessage(ref msg);
            DispatchMessage(ref msg);
        }

        UnregisterHotKey(IntPtr.Zero, ToggleId);
        UnregisterHotKey(IntPtr.Zero, StopId);
        UnregisterHotKey(IntPtr.Zero, OpenId);
    }

    private static void Dispatch(Action? action)
    {
        if (action is null)
        {
            return;
        }
        Dispatcher.UIThread.Post(action);
    }
}
