using System;
using System.Threading;
using Avalonia.Threading;

namespace Kairos.Windows.Services;

/// <summary>
/// Keeps a single Kairos process. A second launch signals the first to surface
/// its window instead of spawning a duplicate tray icon and timer.
/// </summary>
public sealed class SingleInstance : IDisposable
{
    private const string MutexName = @"Local\Kairos.Windows.SingleInstance";
    private const string EventName = @"Local\Kairos.Windows.Activate";

    private readonly Mutex? _mutex;
    private readonly EventWaitHandle? _activate;

    public SingleInstance()
    {
        if (!OperatingSystem.IsWindows())
        {
            IsFirstInstance = true;
            return;
        }

        try
        {
            _mutex = new Mutex(true, MutexName, out var isFirst);
            IsFirstInstance = isFirst;
            _activate = new EventWaitHandle(false, EventResetMode.AutoReset, EventName);
        }
        catch (Exception)
        {
            IsFirstInstance = true;
        }
    }

    public bool IsFirstInstance { get; }

    public void SignalExisting()
    {
        try
        {
            _activate?.Set();
        }
        catch (Exception)
        {
        }
    }

    public void Listen(Action onActivate)
    {
        if (_activate is null)
        {
            return;
        }

        var thread = new Thread(() =>
        {
            while (true)
            {
                if (!_activate.WaitOne())
                {
                    continue;
                }
                Dispatcher.UIThread.Post(onActivate);
            }
        })
        {
            IsBackground = true,
            Name = "Kairos single instance",
        };
        thread.Start();
    }

    public void Dispose()
    {
        try
        {
            if (_mutex is not null && IsFirstInstance)
            {
                _mutex.ReleaseMutex();
            }
        }
        catch (Exception)
        {
        }

        _mutex?.Dispose();
        _activate?.Dispose();
    }
}
