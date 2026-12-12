using System;
using Avalonia.Controls;
using Avalonia.Interactivity;
using Avalonia.Threading;
using Kairos.Windows.ViewModels;

namespace Kairos.Windows.Views;

public partial class TimerPage : UserControl
{
    private MainViewModel? _viewModel;

    public TimerPage()
    {
        InitializeComponent();
        DataContextChanged += (_, _) => AttachViewModel();
        Loaded += (_, _) =>
        {
            AttachViewModel();
            Dispatcher.UIThread.Post(ScrollTodayToNow, DispatcherPriority.Loaded);
        };
    }

    private void AttachViewModel()
    {
        var next = DataContext as MainViewModel;
        if (ReferenceEquals(next, _viewModel))
        {
            return;
        }
        if (_viewModel is not null)
        {
            _viewModel.PropertyChanged -= OnViewModelPropertyChanged;
        }
        _viewModel = next;
        if (_viewModel is not null)
        {
            _viewModel.PropertyChanged += OnViewModelPropertyChanged;
        }
    }

    private void OnViewModelPropertyChanged(object? sender, System.ComponentModel.PropertyChangedEventArgs e)
    {
        if (e.PropertyName == nameof(MainViewModel.IsTimerSection) && _viewModel?.IsTimerSection == true)
        {
            Dispatcher.UIThread.Post(ScrollTodayToNow, DispatcherPriority.Loaded);
        }
    }

    private void ScrollTodayToNow()
    {
        var now = DateTimeOffset.Now;
        var pixelsPerHour = 10.0;
        var y = (now.Hour + now.Minute / 60.0) * pixelsPerHour;
        TodayScroll.Offset = new Avalonia.Vector(0, Math.Max(0, y - 66));
    }

    private void OnDescriptionLostFocus(object? sender, RoutedEventArgs e)
    {
        if (DataContext is MainViewModel viewModel)
        {
            viewModel.SaveDescriptionCommand.Execute(null);
        }
    }
}
