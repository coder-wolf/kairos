using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Avalonia.Controls;
using Avalonia.Interactivity;
using Avalonia.Media;
using Kairos.Windows.Models;
using Kairos.Windows.ViewModels;

namespace Kairos.Windows.Views;

public partial class SessionEditorWindow : Window
{
    private readonly MainViewModel _app;
    private readonly SessionDto? _session;
    private readonly List<ProjectOption> _choices;

    public SessionEditorWindow()
    {
        InitializeComponent();
        _app = null!;
        _choices = [];
    }

    public SessionEditorWindow(MainViewModel app, SessionDto? session, DateTimeOffset start, DateTimeOffset end)
    {
        InitializeComponent();
        _app = app;
        _session = session;

        _choices = app.ProjectOptions.ToList();
        ProjectCombo.ItemsSource = _choices;

        var selectedId = session?.ItemId;
        ProjectCombo.SelectedItem = _choices.FirstOrDefault(choice => choice.Item.Id == selectedId) ?? _choices[0];

        StartDate.SelectedDate = start.Date;
        StartTime.SelectedTime = start.TimeOfDay;
        EndDate.SelectedDate = end.Date;
        EndTime.SelectedTime = end.TimeOfDay;
        DetailsBox.Text = session?.Description ?? "";
        TitleText.Text = session is null ? "New entry" : "Edit entry";
        DateText.Text = TimeZoneInfo.ConvertTime(start, app.AppTimezone).ToString("dddd, MMMM d");
        Title = TitleText.Text;
        DeleteButton.IsVisible = session is not null;
    }

    private void OnCancel(object? sender, RoutedEventArgs e) => Close();

    private async void OnSave(object? sender, RoutedEventArgs e)
    {
        var start = Combine(StartDate, StartTime);
        var end = Combine(EndDate, EndTime);
        if (end <= start)
        {
            ShowError("The end time must be after the start time.");
            return;
        }

        var item = (ProjectCombo.SelectedItem as ProjectOption)?.Item.Id;
        var ok = await _app.SaveSessionAsync(
            _session?.Id,
            string.IsNullOrWhiteSpace(item) ? null : item,
            start,
            end,
            DetailsBox.Text ?? "");
        if (ok)
        {
            Close();
        }
        else
        {
            ShowError(_app.Message ?? "Could not save this entry.");
        }
    }

    private async void OnDelete(object? sender, RoutedEventArgs e)
    {
        if (_session is null)
        {
            return;
        }
        var ok = await _app.DeleteSessionAsync(_session.Id);
        if (ok)
        {
            Close();
        }
        else
        {
            ShowError(_app.Message ?? "Could not delete this entry.");
        }
    }

    private DateTimeOffset Combine(CalendarDatePicker datePicker, TimePicker timePicker)
    {
        var date = datePicker.SelectedDate ?? DateTime.Today;
        var time = timePicker.SelectedTime ?? TimeSpan.Zero;
        var local = new DateTime(date.Year, date.Month, date.Day, time.Hours, time.Minutes, time.Seconds, DateTimeKind.Unspecified);
        return new DateTimeOffset(local, _app.AppTimezone.GetUtcOffset(local));
    }

    private void ShowError(string message)
    {
        ErrorText.Text = message;
        ErrorText.IsVisible = true;
    }
}
