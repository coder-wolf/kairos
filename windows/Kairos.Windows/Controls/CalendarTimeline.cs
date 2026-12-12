using System;
using System.Collections;
using System.Collections.Generic;
using System.Globalization;
using System.Linq;
using Avalonia;
using Avalonia.Controls;
using Avalonia.Input;
using Avalonia.Media;
using Kairos.Windows.Models;
using Kairos.Windows.ViewModels;

namespace Kairos.Windows.Controls;

public sealed record CalendarCreateRequest(DateTimeOffset Start, DateTimeOffset End);
public sealed record CalendarResizeRequest(SessionDto Session, DateTimeOffset NewEnd);

public sealed class CalendarTimeline : Control
{
    public static readonly StyledProperty<IEnumerable?> DaysProperty =
        AvaloniaProperty.Register<CalendarTimeline, IEnumerable?>(nameof(Days));

    public static readonly StyledProperty<TimerDto?> TimerProperty =
        AvaloniaProperty.Register<CalendarTimeline, TimerDto?>(nameof(Timer));

    public static readonly StyledProperty<int> ElapsedProperty =
        AvaloniaProperty.Register<CalendarTimeline, int>(nameof(Elapsed));

    public static readonly StyledProperty<DateTimeOffset?> PomodoroStartProperty =
        AvaloniaProperty.Register<CalendarTimeline, DateTimeOffset?>(nameof(PomodoroStart));

    public static readonly StyledProperty<int> PomodoroSecondsProperty =
        AvaloniaProperty.Register<CalendarTimeline, int>(nameof(PomodoroSeconds));

    public static readonly StyledProperty<string?> PomodoroColorProperty =
        AvaloniaProperty.Register<CalendarTimeline, string?>(nameof(PomodoroColor));

    public static readonly StyledProperty<TimeZoneInfo?> TimeZoneProperty =
        AvaloniaProperty.Register<CalendarTimeline, TimeZoneInfo?>(nameof(TimeZone));

    private const double HourHeight = 52;
    private const double Gutter = 56;
    private const double TopInset = 10;

    private readonly List<BlockHit> _hits = [];
    private readonly List<CalendarDayVm> _days = [];
    private readonly Avalonia.Threading.DispatcherTimer _clockTimer;

    private BlockHit? _pressedBlock;
    private Point _pressPoint;
    private bool _dragMoved;
    private SessionDto? _resizing;
    private int _resizeDay = -1;
    private double _resizePreviewMinute;

    private int _selectionDay = -1;
    private double _selectionStartMinute;
    private double _selectionCurrentMinute;
    private bool _selecting;

    public CalendarTimeline()
    {
        ClipToBounds = true;
        Focusable = true;
        _clockTimer = new Avalonia.Threading.DispatcherTimer
        {
            Interval = TimeSpan.FromSeconds(1),
        };
        _clockTimer.Tick += (_, _) => InvalidateVisual();
        _clockTimer.Start();
    }

    public IEnumerable? Days { get => GetValue(DaysProperty); set => SetValue(DaysProperty, value); }
    public TimerDto? Timer { get => GetValue(TimerProperty); set => SetValue(TimerProperty, value); }
    public int Elapsed { get => GetValue(ElapsedProperty); set => SetValue(ElapsedProperty, value); }
    public DateTimeOffset? PomodoroStart { get => GetValue(PomodoroStartProperty); set => SetValue(PomodoroStartProperty, value); }
    public int PomodoroSeconds { get => GetValue(PomodoroSecondsProperty); set => SetValue(PomodoroSecondsProperty, value); }
    public string? PomodoroColor { get => GetValue(PomodoroColorProperty); set => SetValue(PomodoroColorProperty, value); }
    public TimeZoneInfo? TimeZone { get => GetValue(TimeZoneProperty); set => SetValue(TimeZoneProperty, value); }

    public event EventHandler<SessionDto>? EditRequested;
    public event EventHandler<CalendarCreateRequest>? CreateRequested;
    public event EventHandler<CalendarResizeRequest>? ResizeRequested;

    static CalendarTimeline()
    {
        AffectsRender<CalendarTimeline>(DaysProperty, TimerProperty, ElapsedProperty,
            PomodoroStartProperty, PomodoroSecondsProperty, PomodoroColorProperty, TimeZoneProperty);
    }

    public override void Render(DrawingContext context)
    {
        base.Render(context);
        _hits.Clear();
        _days.Clear();
        if (Days is not null)
        {
            _days.AddRange(Days.OfType<CalendarDayVm>());
        }
        if (_days.Count == 0)
        {
            return;
        }

        var timezone = TimeZone ?? TimeZoneInfo.Local;
        var width = Bounds.Width;
        var height = Bounds.Height;
        var columnWidth = (width - Gutter) / _days.Count;
        var labelBrush = new SolidColorBrush(Color.Parse("#6B6875"));
        var line = new Pen(new SolidColorBrush(Color.Parse("#16FFFFFF")), 1);
        var strongLine = new Pen(new SolidColorBrush(Color.Parse("#26FFFFFF")), 1);

        for (var hour = 0; hour < 24; hour++)
        {
            var y = TopInset + hour * HourHeight;
            context.DrawLine(hour == 0 ? strongLine : line, new Point(Gutter, y), new Point(width, y));
            var text = Text(FormatHour(hour), 7.5, labelBrush);
            context.DrawText(text, new Point(Gutter - 10 - text.Width, y - text.Height / 2));
        }

        for (var index = 0; index < _days.Count; index++)
        {
            var day = _days[index];
            var x = Gutter + index * columnWidth;
            if (day.IsToday)
            {
                context.FillRectangle(new SolidColorBrush(Color.Parse("#08FFFFFF")),
                    new Rect(x + 1, 0, columnWidth - 2, height));
            }
            if (index > 0)
            {
                context.DrawLine(line, new Point(x, 0), new Point(x, height));
            }

            var blocks = BlocksFor(day, timezone);
            foreach (var block in blocks)
            {
                DrawBlock(context, block, index, columnWidth, timezone);
            }
        }

        var todayIndex = _days.FindIndex(day => day.IsToday);
        if (todayIndex >= 0)
        {
            var now = TimeZoneInfo.ConvertTime(DateTimeOffset.Now, timezone);
            var minutes = now.Hour * 60 + now.Minute + now.Second / 60.0;
            var y = TopInset + minutes / 60 * HourHeight;
            var x = Gutter + todayIndex * columnWidth;
            var accent = new SolidColorBrush(Color.Parse("#8D7CF9"));
            context.DrawLine(new Pen(accent, 1.5), new Point(x + 4, y), new Point(x + columnWidth - 8, y));
            context.DrawEllipse(accent, null, new Point(x + 4, y), 3, 3);
            var badge = Text(now.ToString("h:mm tt"), 8, Brushes.White);
            var badgeRect = new Rect(x + 10, y - 7, badge.Width + 10, 14);
            context.DrawRectangle(accent, null, badgeRect, 7, 7);
            context.DrawText(badge, new Point(badgeRect.X + 5, badgeRect.Y + 1));
        }

        if (_selecting)
        {
            var dayIndex = Math.Clamp(_selectionDay, 0, _days.Count - 1);
            var lower = Math.Min(_selectionStartMinute, _selectionCurrentMinute);
            var upper = Math.Max(_selectionStartMinute, _selectionCurrentMinute);
            var x = Gutter + dayIndex * columnWidth + 4;
            var y = TopInset + lower / 60 * HourHeight;
            var h = Math.Max(8, (upper - lower) / 60 * HourHeight);
            var accent = new SolidColorBrush(Color.Parse("#3D8D7CF9"));
            context.DrawRectangle(accent, new Pen(new SolidColorBrush(Color.Parse("#8D7CF9")), 1),
                new Rect(x, y, Math.Max(40, columnWidth - 9), h), 6, 6);
        }

        if (_resizing is not null && _resizeDay >= 0)
        {
            var x = Gutter + _resizeDay * columnWidth + 4;
            var y = TopInset + _resizePreviewMinute / 60 * HourHeight;
            context.DrawLine(new Pen(new SolidColorBrush(Color.Parse("#EE6A4D")), 1.5),
                new Point(x, y), new Point(x + columnWidth - 9, y));
        }
    }

    private List<RenderBlock> BlocksFor(CalendarDayVm day, TimeZoneInfo timezone)
    {
        var result = new List<RenderBlock>();
        foreach (var session in day.Sessions)
        {
            var start = Math.Max(0, (session.StartTime - day.Date).TotalMinutes);
            var end = Math.Min(1440, (session.EndTime - day.Date).TotalMinutes);
            if (end <= start)
            {
                continue;
            }
            result.Add(new RenderBlock(session.ItemName, start, end, session.ItemColor, false, session));
        }

        if (day.IsToday && Timer is not null)
        {
            var start = Math.Max(0, (Timer.StartedAt - day.Date).TotalMinutes);
            var end = Math.Min(1440, (Timer.StartedAt.AddSeconds(Elapsed) - day.Date).TotalMinutes);
            if (end > start)
            {
                result.Add(new RenderBlock(Timer.ItemName, start, end, Timer.ItemColor, true, null));
            }
        }

        if (day.IsToday && PomodoroStart is { } pomodoroStart && PomodoroSeconds > 0)
        {
            var start = Math.Max(0, (pomodoroStart - day.Date).TotalMinutes);
            var end = Math.Min(1440, (pomodoroStart.AddSeconds(PomodoroSeconds) - day.Date).TotalMinutes);
            if (end > start)
            {
                result.Add(new RenderBlock("Pomodoro focus", start, end, PomodoroColor, true, null));
            }
        }

        return Layout(result);
    }

    private void DrawBlock(DrawingContext context, RenderBlock block, int dayIndex, double columnWidth, TimeZoneInfo timezone)
    {
        var day = _days[dayIndex];
        var lanes = Math.Max(1, block.LaneCount);
        var spacing = 3.0;
        var available = columnWidth - 9;
        var width = Math.Max(42, (available - spacing * (lanes - 1)) / lanes);
        var x = Gutter + dayIndex * columnWidth + 4 + block.Lane * (width + spacing);
        var y = TopInset + block.Start / 60 * HourHeight;
        var rawHeight = (block.End - block.Start) / 60 * HourHeight;
        var height = Math.Max(6, rawHeight);
        var rect = new Rect(x, y, width, height);
        var color = ParseColor(block.Color);
        var fill = new SolidColorBrush(color, block.Live ? 0.22 : 0.13);
        var border = new Pen(new SolidColorBrush(color, block.Live ? 0.7 : 0.32), block.Live ? 1.2 : 0.8);
        context.DrawRectangle(fill, border, rect, height < 12 ? 3 : 6, height < 12 ? 3 : 6);
        context.FillRectangle(new SolidColorBrush(color), new Rect(x, y + Math.Min(3, height / 4), 3, Math.Max(3, height - 6)), 1.5f);

        if (height >= 12)
        {
            using (context.PushClip(new Rect(x + 6, y + 2, Math.Max(0, width - 10), Math.Max(0, height - 4))))
            {
                var title = Text(block.Title, height < 30 ? 9.5 : 10.5, new SolidColorBrush(Color.Parse("#F3F0EA")));
                context.DrawText(title, new Point(x + 10, y + 3));
                var duration = Text(FormatDuration((int)(block.End - block.Start) * 60), 8,
                    new SolidColorBrush(Color.Parse("#74717C")));
                context.DrawText(duration, new Point(x + Math.Max(10, width - duration.Width - 8), y + 4));
                if (height >= 30)
                {
                    var range = Text($"{FormatMinute(block.Start)} – {FormatMinute(block.End)}", 8.5,
                        new SolidColorBrush(Color.Parse("#74717C")));
                    context.DrawText(range, new Point(x + 10, y + 18));
                }
            }
        }

        _hits.Add(new BlockHit(rect, dayIndex, block.Session, block.Start, block.End));
    }

    private static List<RenderBlock> Layout(List<RenderBlock> raw)
    {
        var sorted = raw.OrderBy(block => block.Start).ThenBy(block => block.End).ToList();
        var result = new List<RenderBlock>();
        var active = new List<(double End, int Lane)>();
        var cluster = new List<(RenderBlock Block, int Lane)>();
        var laneCount = 1;

        void Flush()
        {
            foreach (var entry in cluster)
            {
                entry.Block.Lane = entry.Lane;
                entry.Block.LaneCount = Math.Max(1, laneCount);
                result.Add(entry.Block);
            }
            cluster.Clear();
            laneCount = 1;
        }

        foreach (var block in sorted)
        {
            active.RemoveAll(item => item.End <= block.Start);
            if (active.Count == 0)
            {
                Flush();
            }
            var used = active.Select(item => item.Lane).ToHashSet();
            var lane = 0;
            while (used.Contains(lane))
            {
                lane++;
            }
            active.Add((block.End, lane));
            cluster.Add((block, lane));
            laneCount = Math.Max(laneCount, lane + 1);
        }
        Flush();
        return result;
    }

    protected override void OnPointerPressed(PointerPressedEventArgs e)
    {
        base.OnPointerPressed(e);
        var point = e.GetPosition(this);
        if (!e.GetCurrentPoint(this).Properties.IsLeftButtonPressed || point.X < Gutter || point.Y < TopInset)
        {
            return;
        }

        _pressPoint = point;
        _dragMoved = false;
        _pressedBlock = _hits.LastOrDefault(hit => hit.Rect.Contains(point));
        if (_pressedBlock is { Session: not null } block && point.Y >= block.Rect.Bottom - 11)
        {
            _resizing = block.Session;
            _resizeDay = block.DayIndex;
            _resizePreviewMinute = Snap(MinuteAt(point.Y));
        }
        else
        {
            _resizing = null;
            _resizeDay = -1;
        }

        var dayIndex = DayAt(point.X);
        if (_pressedBlock is null)
        {
            _selecting = true;
            _selectionDay = dayIndex;
            _selectionStartMinute = Snap(MinuteAt(point.Y));
            _selectionCurrentMinute = _selectionStartMinute;
        }

        e.Pointer.Capture(this);
        InvalidateVisual();
    }

    protected override void OnPointerMoved(PointerEventArgs e)
    {
        base.OnPointerMoved(e);
        var point = e.GetPosition(this);
        if (Math.Abs(point.X - _pressPoint.X) + Math.Abs(point.Y - _pressPoint.Y) > 3)
        {
            _dragMoved = true;
        }

        if (_resizing is not null)
        {
            _resizePreviewMinute = Math.Clamp(Snap(MinuteAt(point.Y)), 0, 1440);
            InvalidateVisual();
            return;
        }

        if (_selecting)
        {
            _selectionCurrentMinute = Math.Clamp(Snap(MinuteAt(point.Y)), 0, 1440);
            InvalidateVisual();
        }
    }

    protected override void OnPointerReleased(PointerReleasedEventArgs e)
    {
        base.OnPointerReleased(e);
        var point = e.GetPosition(this);

        if (_resizing is { } session)
        {
            var newMinute = Math.Clamp(_resizePreviewMinute, 0, 1440);
            var day = _days[Math.Clamp(_resizeDay, 0, _days.Count - 1)];
            var dayEnd = day.Date.AddDays(1);
            var originalClippedEnd = session.EndTime < dayEnd ? session.EndTime : dayEnd;
            var newClippedEnd = day.Date.AddMinutes(newMinute);
            var newEnd = session.EndTime + (newClippedEnd - originalClippedEnd);
            var minimumEnd = session.StartTime.AddMinutes(15);
            if (newEnd < minimumEnd)
            {
                newEnd = minimumEnd;
            }
            if (newEnd > session.StartTime)
            {
                ResizeRequested?.Invoke(this, new CalendarResizeRequest(session, newEnd));
            }
        }
        else if (_selecting)
        {
            var lower = Math.Min(_selectionStartMinute, _selectionCurrentMinute);
            var upper = Math.Max(_selectionStartMinute, _selectionCurrentMinute);
            if (upper - lower < 15)
            {
                upper = lower + 60;
            }
            var day = _days[Math.Clamp(_selectionDay, 0, _days.Count - 1)];
            CreateRequested?.Invoke(this, new CalendarCreateRequest(
                day.Date.AddMinutes(lower),
                day.Date.AddMinutes(upper)));
        }
        else if (!_dragMoved && _pressedBlock?.Session is { } pressedSession)
        {
            EditRequested?.Invoke(this, pressedSession);
        }

        _resizing = null;
        _resizeDay = -1;
        _selecting = false;
        _pressedBlock = null;
        e.Pointer.Capture(null);
        InvalidateVisual();
    }

    protected override void OnPointerCaptureLost(PointerCaptureLostEventArgs e)
    {
        base.OnPointerCaptureLost(e);
        _resizing = null;
        _selecting = false;
        _pressedBlock = null;
        InvalidateVisual();
    }

    private int DayAt(double x)
    {
        if (_days.Count == 0)
        {
            return 0;
        }
        var columnWidth = (Bounds.Width - Gutter) / _days.Count;
        return Math.Clamp((int)((x - Gutter) / columnWidth), 0, _days.Count - 1);
    }

    private double MinuteAt(double y) => Math.Clamp((y - TopInset) / HourHeight * 60, 0, 1440);

    private static double Snap(double minutes) => Math.Round(minutes / 15) * 15;

    private static FormattedText Text(string value, double size, IBrush brush) =>
        new(value, CultureInfo.CurrentCulture, FlowDirection.LeftToRight,
            new Typeface("Inter"), size, brush);

    private static string FormatHour(int hour) =>
        hour == 0 ? "12 AM" : hour < 12 ? $"{hour} AM" : hour == 12 ? "12 PM" : $"{hour - 12} PM";

    private static string FormatMinute(double minutes)
    {
        var total = (int)Math.Round(minutes);
        var hour = total / 60 % 24;
        var minute = total % 60;
        var suffix = hour < 12 ? "AM" : "PM";
        var display = hour % 12 == 0 ? 12 : hour % 12;
        return $"{display}:{minute:00} {suffix}";
    }

    private static string FormatDuration(int seconds)
    {
        var total = Math.Max(0, seconds);
        if (total < 60) return $"{total}s";
        var hours = total / 3600;
        var minutes = total % 3600 / 60;
        return hours > 0 ? (minutes > 0 ? $"{hours}h {minutes}m" : $"{hours}h") : $"{minutes}m";
    }

    private static Color ParseColor(string? value)
    {
        try
        {
            return Color.Parse(string.IsNullOrWhiteSpace(value) ? "#8D7CF9" : value);
        }
        catch (FormatException)
        {
            return Color.Parse("#8D7CF9");
        }
    }

    private sealed record BlockHit(Rect Rect, int DayIndex, SessionDto? Session, double Start, double End);

    private sealed class RenderBlock(string title, double start, double end, string? color, bool live, SessionDto? session)
    {
        public string Title { get; } = title;
        public double Start { get; } = start;
        public double End { get; } = end;
        public string? Color { get; } = color;
        public bool Live { get; } = live;
        public SessionDto? Session { get; } = session;
        public int Lane { get; set; }
        public int LaneCount { get; set; } = 1;
    }
}
