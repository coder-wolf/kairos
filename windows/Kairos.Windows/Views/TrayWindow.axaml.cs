using Avalonia.Controls;
using Avalonia.Interactivity;

namespace Kairos.Windows.Views;

public partial class TrayWindow : Window
{
    public TrayWindow()
    {
        InitializeComponent();
        Deactivated += (_, _) => Hide();
    }

    private void OnClose(object? sender, RoutedEventArgs e) => Hide();

    private void OnOpen(object? sender, RoutedEventArgs e)
    {
        (Avalonia.Application.Current as App)?.OpenMainWindow();
        Hide();
    }

    private void OnSettings(object? sender, RoutedEventArgs e)
    {
        (Avalonia.Application.Current as App)?.OpenSettings();
        Hide();
    }

    private void OnQuit(object? sender, RoutedEventArgs e)
    {
        (Avalonia.Application.Current as App)?.Quit();
    }
}
