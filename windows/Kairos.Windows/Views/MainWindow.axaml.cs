using Avalonia.Controls;
using Avalonia.Interactivity;

namespace Kairos.Windows.Views;

public partial class MainWindow : Window
{
    public MainWindow()
    {
        InitializeComponent();
    }

    private void OnSettings(object? sender, RoutedEventArgs e)
    {
        (Avalonia.Application.Current as App)?.OpenSettings();
    }
}
