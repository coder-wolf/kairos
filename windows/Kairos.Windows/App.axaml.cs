using System;
using System.Linq;
using System.Threading.Tasks;
using Avalonia;
using Avalonia.Controls;
using Avalonia.Controls.ApplicationLifetimes;
using Avalonia.Markup.Xaml;
using Avalonia.Threading;
using Kairos.Windows.Services;
using Kairos.Windows.ViewModels;
using Kairos.Windows.Views;

namespace Kairos.Windows;

public partial class App : Application
{
    private IClassicDesktopStyleApplicationLifetime? _desktop;
    private MainWindow? _window;
    private TrayWindow? _trayWindow;
    private SettingsWindow? _settingsWindow;
    private TrayIcon? _tray;
    private NativeMenuItem? _trayNowItem;

    public static string[] StartupArgs { get; set; } = [];

    public MainViewModel ViewModel { get; } = new();

    public override void Initialize()
    {
        AvaloniaXamlLoader.Load(this);
    }

    public override void OnFrameworkInitializationCompleted()
    {
#if DEBUG
        if (Environment.GetEnvironmentVariable("KAIROS_DEBUG_LOG") is { Length: > 0 } logPath)
        {
            void Log(string message)
            {
                try { System.IO.File.AppendAllText(logPath, $"{DateTimeOffset.Now:HH:mm:ss.fff} {message}\n"); } catch { }
            }
            Log($"start args={string.Join(',', StartupArgs)}");
            AppDomain.CurrentDomain.UnhandledException += (_, e) => Log("UNHANDLED " + e.ExceptionObject);
            TaskScheduler.UnobservedTaskException += (_, e) => Log("TASK " + e.Exception);
        }
#endif
#if DEBUG
        void DebugLog(string message)
        {
            if (Environment.GetEnvironmentVariable("KAIROS_DEBUG_LOG") is { Length: > 0 } path)
            {
                try { System.IO.File.AppendAllText(path, $"{DateTimeOffset.Now:HH:mm:ss.fff} {message}\n"); } catch { }
            }
        }
        DebugLog($"lifetime={ApplicationLifetime?.GetType().Name}");
#endif
        if (ApplicationLifetime is IClassicDesktopStyleApplicationLifetime desktop)
        {
            _desktop = desktop;
#if DEBUG
            DebugLog("desktop lifetime");
#endif
            desktop.ShutdownMode = ShutdownMode.OnExplicitShutdown;
            if (!StartupArgs.Contains("--tray", StringComparer.OrdinalIgnoreCase))
            {
#if DEBUG
                DebugLog("showing main");
#endif
                ShowMainWindow();
                if (StartupArgs.Contains("--settings", StringComparer.OrdinalIgnoreCase))
                {
                    Dispatcher.UIThread.Post(OpenSettings);
                }
            }
        }

        var trayIcons = GetValue(TrayIcon.IconsProperty) as TrayIcons;
        var tray = trayIcons?.FirstOrDefault();
        if (tray is not null)
        {
            _tray = tray;
            _trayNowItem = tray.Menu?.Items.OfType<NativeMenuItem>().FirstOrDefault();
            tray.Clicked += (_, _) => ToggleTrayWindow();
            ViewModel.PropertyChanged += (_, e) =>
            {
                if (e.PropertyName == nameof(MainViewModel.TrayStatus))
                {
                    UpdateTrayText();
                }
            };
            UpdateTrayText();
        }

#if DEBUG
        if (StartupArgs.Contains("--editor", StringComparer.OrdinalIgnoreCase))
        {
            Dispatcher.UIThread.Post(() =>
            {
                var start = DateTimeOffset.Now;
                new SessionEditorWindow(ViewModel, null, start, start.AddHours(1)).Show();
            });
        }
        if (StartupArgs.Contains("--tray-window", StringComparer.OrdinalIgnoreCase))
        {
            Dispatcher.UIThread.Post(ToggleTrayWindow);
        }
        if (StartupArgs.Contains("--notify", StringComparer.OrdinalIgnoreCase))
        {
            Dispatcher.UIThread.Post(() => Notifications.Show("Focus complete", "Nice work. Time for a short break."));
        }
#endif

        Program.Instance?.Listen(ShowMainWindow);

        GlobalHotkeys.Register(
            () => ViewModel.ToggleTimerCommand.Execute(null),
            () => ViewModel.StopTimerCommand.Execute(null),
            ShowMainWindow);

        base.OnFrameworkInitializationCompleted();
    }

    public void OpenMainWindow() => ShowMainWindow();

    public void OpenSettings()
    {
        if (!Dispatcher.UIThread.CheckAccess())
        {
            Dispatcher.UIThread.Post(OpenSettings);
            return;
        }

        if (_settingsWindow is { IsVisible: true })
        {
            _settingsWindow.Activate();
            return;
        }

        _settingsWindow = new SettingsWindow { DataContext = ViewModel };
        _settingsWindow.Closed += (_, _) => _settingsWindow = null;
        _settingsWindow.Show();
    }

    public void Quit() => _desktop?.Shutdown();

    private void ShowMainWindow()
    {
#if DEBUG
        void DebugLog(string message)
        {
            if (Environment.GetEnvironmentVariable("KAIROS_DEBUG_LOG") is { Length: > 0 } path)
            {
                try { System.IO.File.AppendAllText(path, $"{DateTimeOffset.Now:HH:mm:ss.fff} {message}\n"); } catch { }
            }
        }
        DebugLog("ShowMainWindow enter");
#endif
        if (!Dispatcher.UIThread.CheckAccess())
        {
            Dispatcher.UIThread.Post(ShowMainWindow);
            return;
        }

        if (_window is { IsVisible: true })
        {
            if (_window.WindowState == WindowState.Minimized)
            {
                _window.WindowState = WindowState.Normal;
            }
            _window.Activate();
            return;
        }

#if DEBUG
        try
        {
#endif
#if DEBUG
        DebugLog("constructing window");
#endif
        _window = new MainWindow { DataContext = ViewModel };
#if DEBUG
        DebugLog("window constructed");
#endif
        _window.Closed += (_, _) => _window = null;
        _window.Activated += (_, _) => _ = ViewModel.RefreshOnOpenAsync();
#if DEBUG
        DebugLog("showing window");
#endif
        _window.Show();
#if DEBUG
        DebugLog("window shown");
#endif
        EnsureOnScreen(_window);
        _window.Activate();
#if DEBUG
        DebugLog("window activated");
#endif
#if DEBUG
        }
        catch (Exception error)
        {
            if (Environment.GetEnvironmentVariable("KAIROS_DEBUG_LOG") is { Length: > 0 } logPath)
            {
                try { System.IO.File.AppendAllText(logPath, $"WINDOW ERROR {error}\n"); } catch { }
            }
            throw;
        }
#endif
    }

    private static void EnsureOnScreen(Window window)
    {
        var screens = window.Screens.All;
        if (screens.Count == 0)
        {
            return;
        }

        var scaling = window.RenderScaling;
        var size = new PixelSize(
            Math.Max(1, (int)(window.Bounds.Width * scaling)),
            Math.Max(1, (int)(window.Bounds.Height * scaling)));
        var position = window.Position;
        var left = position.X;
        var top = position.Y;
        var right = left + size.Width;
        var bottom = top + size.Height;

        foreach (var screen in screens)
        {
            var area = screen.WorkingArea;
            if (right > area.X && left < area.Right && bottom > area.Y && top < area.Bottom)
            {
                return;
            }
        }

        var primary = window.Screens.Primary?.WorkingArea ?? screens[0].WorkingArea;
        window.Position = new PixelPoint(
            primary.X + Math.Max(0, (primary.Width - size.Width) / 2),
            primary.Y + Math.Max(0, (primary.Height - size.Height) / 2));
    }

    private void UpdateTrayText()
    {
        if (_tray is not null)
        {
            _tray.ToolTipText = ViewModel.TrayStatus;
        }
        if (_trayNowItem is not null)
        {
            _trayNowItem.Header = ViewModel.TrayStatus;
        }
    }

    private void ToggleTrayWindow()
    {
        if (_trayWindow is { IsVisible: true })
        {
            _trayWindow.Hide();
            return;
        }

        _trayWindow ??= new TrayWindow { DataContext = ViewModel };
        _trayWindow.Closed += (_, _) => _trayWindow = null;
        PositionTrayWindow(_trayWindow);
        _trayWindow.Show();
        _trayWindow.Activate();
        _ = ViewModel.RefreshOnOpenAsync();
    }

    private void PositionTrayWindow(TrayWindow window)
    {
        var screen = window.Screens.Primary ?? (window.Screens.All.Count > 0 ? window.Screens.All[0] : null);
        if (screen is null)
        {
            return;
        }
        var area = screen.WorkingArea;
        var width = (int)(340 * screen.Scaling);
        var height = (int)(430 * screen.Scaling);
        window.Position = new PixelPoint(
            Math.Max(area.X, area.Right - width - 12),
            Math.Max(area.Y, area.Bottom - height - 12));
    }

    private void OnTrayOpen(object? sender, EventArgs e)
    {
        ShowMainWindow();
    }

    private void OnTrayToggle(object? sender, EventArgs e)
    {
        ViewModel.ToggleTimerCommand.Execute(null);
    }

    private void OnTrayStop(object? sender, EventArgs e)
    {
        ViewModel.StopTimerCommand.Execute(null);
    }

    private void OnTraySettings(object? sender, EventArgs e)
    {
        OpenSettings();
    }

    private void OnTrayQuit(object? sender, EventArgs e)
    {
        _desktop?.Shutdown();
    }
}
