using System;
using System.Collections;
using System.Collections.Generic;
using System.Linq;
using Avalonia;
using Avalonia.Controls;
using Avalonia.Media;
using Avalonia.Threading;
using Kairos.Windows.Models;

namespace Kairos.Windows.Controls;

public sealed class MiniTimeline : Control
{
    public static readonly StyledProperty<IEnumerable?> SessionsProperty =
        AvaloniaProperty.Register<MiniTimeline, IEnumerable?>(nameof(Sessions));

    public static readonly StyledProperty<TimerDto?> TimerProperty =
        AvaloniaProperty.Register<MiniTimeline, TimerDto?>(nameof(Timer));

    public static readonly StyledProperty<int> ElapsedProperty =
        AvaloniaProperty.Register<MiniTimeline, int>(nameof(Elapsed));

    public static readonly StyledProperty<DateTimeOffset?> PomodoroStartProperty =
        AvaloniaProperty.Register<MiniTimeline, DateTimeOffset?>(nameof(PomodoroStart));

    public static readonly StyledProperty<int> PomodoroSecondsProperty =
        AvaloniaProperty.Register<MiniTimeline, int>(nameof(PomodoroSeconds));

    public static readonly StyledProperty<string?> PomodoroColorProperty =
        AvaloniaProperty.Register<MiniTimeline, string?>(nameof(PomodoroColor));

    public static readonly StyledProperty<TimeZoneInfo?> TimeZoneProperty =
        AvaloniaProperty.Register<MiniTimeline, TimeZoneInfo?>(nameof(TimeZone));

    public static readonly StyledProperty<bool> IsTodayProperty =
        AvaloniaProperty.Register<MiniTimeline, bool>(nameof(IsToday));

    public static readonly StyledProperty<DateTimeOffset> DayStartProperty =
        AvaloniaProperty.Register<MiniTimeline, DateTimeOffset>(nameof(DayStart));

    private readonly DispatcherTimer _timer;

    public MiniTimeline()
    {
        _timer = new DispatcherTimer { Interval = TimeSpan.FromSeconds(1) };
        _timer.Tick += (_, _) => InvalidateVisual();
        _timer.Start();
        ClipToBounds = true;
    }

    public IEnumerable? Sessions { get => GetValue(SessionsProperty); set => SetValue(SessionsProperty, value); }
    public TimerDto? Timer { get => GetValue(TimerProperty); set => SetValue(TimerProperty, value); }
    public int Elapsed { get => GetValue(ElapsedProperty); set => SetValue(ElapsedProperty, value); }
    public DateTimeOffset? PomodoroStart { get => GetValue(PomodoroStartProperty); set => SetValue(PomodoroStartProperty, value); }
    public int PomodoroSeconds { get => GetValue(PomodoroSecondsProperty); set => SetValue(PomodoroSecondsProperty, value); }
    public string? PomodoroColor { get => GetValue(PomodoroColorProperty); set => SetValue(PomodoroColorProperty, value); }
    public TimeZoneInfo? TimeZone { get => GetValue(TimeZoneProperty); set => SetValue(TimeZoneProperty, value); }
    public bool IsToday { get => GetValue(IsTodayProperty); set => SetValue(IsTodayProperty, value); }
    public DateTimeOffset DayStart { get => GetValue(DayStartProperty); set => SetValue(DayStartProperty, value); }

    public override void Render(DrawingContext context)
    {
        base.Render(context);
        var timezone = TimeZone ?? TimeZoneInfo.Local;
        var width = Bounds.Width;
        var height = Bounds.Height;
        var hour = height / 24.0;
        var gutter = 30.0;
        var line = new Pen(new SolidColorBrush(Color.Parse("#18FFFFFF")), 1);
        var labelBrush = new SolidColorBrush(Color.Parse("#6B6875"));
        var accent = new SolidColorBrush(Color.Parse("#8D7CF9"));
        var surfaceAlt = new SolidColorBrush(Color.Parse("#1C1F26"));

        context.FillRectangle(surfaceAlt, new Rect(0, 0, width, height));

        for (var i = 0; i < 24; i++)
        {
            var y = i * hour;
            context.DrawLine(line, new Point(gutter, y), new Point(width, y));
            if (i % 3 == 0)
            {
                var text = new FormattedText(
                    i == 0 ? "12a" : i < 12 ? $"{i}a" : i == 12 ? "12p" : $"{i - 12}p",
                    System.Globalization.CultureInfo.CurrentCulture,
                    FlowDirection.LeftToRight,
                    new Typeface("Inter"),
                    7,
                    labelBrush);
                context.DrawText(text, new Point(15 - text.Width / 2, y - text.Height / 2));
            }
        }

        var sessions = Sessions?.OfType<SessionDto>().ToList() ?? [];
        foreach (var session in sessions)
        {
            DrawBlock(context, timezone, session.StartTime, session.EndTime, session.ItemColor, false, hour, gutter, width);
        }

        if (IsToday && Timer is not null)
        {
            DrawBlock(context, timezone, Timer.StartedAt, Timer.StartedAt.AddSeconds(Elapsed), Timer.ItemColor, true, hour, gutter, width);
        }

        if (IsToday && PomodoroStart is { } pomodoroStart && PomodoroSeconds > 0)
        {
            DrawBlock(context, timezone, pomodoroStart, pomodoroStart.AddSeconds(PomodoroSeconds), PomodoroColor, true, hour, gutter, width);
        }

        if (IsToday)
        {
            var now = TimeZoneInfo.ConvertTime(DateTimeOffset.Now, timezone);
            var nowMinutes = now.Hour * 60 + now.Minute + now.Second / 60.0;
            var nowY = nowMinutes / 60.0 * hour;
            context.DrawLine(new Pen(accent, 1.5), new Point(gutter, nowY), new Point(width - 4, nowY));
            context.DrawEllipse(accent, null, new Point(gutter - 2, nowY), 2.5, 2.5);
        }
    }

    private void DrawBlock(
        DrawingContext context,
        TimeZoneInfo timezone,
        DateTimeOffset start,
        DateTimeOffset end,
        string? colorHex,
        bool live,
        double hour,
        double gutter,
        double width)
    {
        var localStart = TimeZoneInfo.ConvertTime(start, timezone);
        var localEnd = TimeZoneInfo.ConvertTime(end, timezone);
        var dayStart = TimeZoneInfo.ConvertTime(DayStart, timezone);
        var startMinutes = Math.Max(0, (localStart - dayStart).TotalMinutes);
        var endMinutes = Math.Min(1440, (localEnd - dayStart).TotalMinutes);
        if (endMinutes <= startMinutes)
        {
            return;
        }

        var y = startMinutes / 60.0 * hour;
        var h = Math.Max(2.5, (endMinutes - startMinutes) / 60.0 * hour);
        var color = ParseColor(colorHex, "#8D7CF9");
        var brush = new SolidColorBrush(color, live ? 0.9 : 0.65);
        context.FillRectangle(brush, new Rect(gutter + 2, y, Math.Max(4, width - gutter - 9), h), 2.5f);
    }

    private static Color ParseColor(string? value, string fallback)
    {
        try
        {
            return Color.Parse(string.IsNullOrWhiteSpace(value) ? fallback : value);
        }
        catch (FormatException)
        {
            return Color.Parse(fallback);
        }
    }
}
