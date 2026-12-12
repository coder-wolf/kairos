using Avalonia;
using System;
using Kairos.Windows.Services;

namespace Kairos.Windows;

sealed class Program
{
    private static SingleInstance? _instance;

    public static SingleInstance? Instance => _instance;

    // Initialization code. Don't use any Avalonia, third-party APIs or any
    // SynchronizationContext-reliant code before AppMain is called: things aren't initialized
    // yet and stuff might break.
    [STAThread]
    public static void Main(string[] args)
    {
        _instance = new SingleInstance();
        if (!_instance.IsFirstInstance)
        {
            _instance.SignalExisting();
            return;
        }

        App.StartupArgs = args;
        BuildAvaloniaApp().StartWithClassicDesktopLifetime(args);
        _instance.Dispose();
    }

    // Avalonia configuration, don't remove; also used by visual designer.
    public static AppBuilder BuildAvaloniaApp()
        => AppBuilder.Configure<App>()
            .UsePlatformDetect()
#if DEBUG
            .WithDeveloperTools()
#endif
            .WithInterFont()
            .LogToTrace();
}
