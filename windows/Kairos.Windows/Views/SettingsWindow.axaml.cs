using Avalonia.Controls;
using Avalonia.Interactivity;
using Kairos.Windows.Services;
using Kairos.Windows.ViewModels;

namespace Kairos.Windows.Views;

public partial class SettingsWindow : Window
{
    public SettingsWindow()
    {
        InitializeComponent();
        Opened += (_, _) => SettingsScroll.Offset = new Avalonia.Vector(0, 0);
    }

    private void OnSignOut(object? sender, RoutedEventArgs e)
    {
        (DataContext as MainViewModel)?.SignOutCommand.Execute(null);
        Close();
    }

    private void OnTestNotification(object? sender, RoutedEventArgs e)
    {
        Notifications.Show("Kairos", "Pomodoro notifications are working.");
    }
}
