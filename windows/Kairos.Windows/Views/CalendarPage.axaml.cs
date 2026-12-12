using System;
using Avalonia;
using Avalonia.Controls;
using Avalonia.Threading;
using Kairos.Windows.Controls;
using Kairos.Windows.Models;
using Kairos.Windows.ViewModels;

namespace Kairos.Windows.Views;

public partial class CalendarPage : UserControl
{
    private MainViewModel? _viewModel;

    public CalendarPage()
    {
        InitializeComponent();
        DataContextChanged += (_, _) => AttachViewModel();
        Loaded += (_, _) =>
        {
            AttachViewModel();
            _viewModel?.SetCalendarWidth(Bounds.Width);
            Dispatcher.UIThread.Post(ScrollToNow, DispatcherPriority.Loaded);
        };
        SizeChanged += (_, _) =>
        {
            AttachViewModel();
            _viewModel?.SetCalendarWidth(Bounds.Width);
        };
        CalendarCanvas.EditRequested += OnEditRequested;
        CalendarCanvas.CreateRequested += OnCreateRequested;
        CalendarCanvas.ResizeRequested += OnResizeRequested;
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
        if (e.PropertyName == nameof(MainViewModel.IsCalendarSection) && _viewModel?.IsCalendarSection == true)
        {
            _viewModel.SetCalendarWidth(Bounds.Width);
            Dispatcher.UIThread.Post(ScrollToNow, DispatcherPriority.Loaded);
        }
    }

    private async void OnEditRequested(object? sender, SessionDto session)
    {
        if (_viewModel is null || TopLevel.GetTopLevel(this) is not Window owner)
        {
            return;
        }
        var editor = new SessionEditorWindow(_viewModel, session, session.StartTime, session.EndTime);
        await editor.ShowDialog(owner);
        Dispatcher.UIThread.Post(ScrollToNow);
    }

    private async void OnCreateRequested(object? sender, CalendarCreateRequest request)
    {
        if (_viewModel is null || TopLevel.GetTopLevel(this) is not Window owner)
        {
            return;
        }
        var editor = new SessionEditorWindow(_viewModel, null, request.Start, request.End);
        await editor.ShowDialog(owner);
        Dispatcher.UIThread.Post(ScrollToNow);
    }

    private async void OnResizeRequested(object? sender, CalendarResizeRequest request)
    {
        if (_viewModel is null)
        {
            return;
        }
        await _viewModel.ResizeSessionAsync(request.Session, request.NewEnd);
    }

    private void ScrollToNow()
    {
        if (_viewModel is null || CalendarScroll is null)
        {
            return;
        }
        var now = TimeZoneInfo.ConvertTime(DateTimeOffset.Now, _viewModel.AppTimezone);
        var y = 10 + (now.Hour + now.Minute / 60.0) * 52;
        CalendarScroll.Offset = new Vector(0, Math.Max(0, y - 240));
    }
}
