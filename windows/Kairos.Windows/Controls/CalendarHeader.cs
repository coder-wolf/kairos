using System;
using System.Collections;
using System.Globalization;
using System.Linq;
using Avalonia;
using Avalonia.Controls;
using Avalonia.Media;
using Kairos.Windows.ViewModels;

namespace Kairos.Windows.Controls;

public sealed class CalendarHeader : Control
{
    public static readonly StyledProperty<IEnumerable?> DaysProperty =
        AvaloniaProperty.Register<CalendarHeader, IEnumerable?>(nameof(Days));

    private const double Gutter = 56;

    public IEnumerable? Days { get => GetValue(DaysProperty); set => SetValue(DaysProperty, value); }

    static CalendarHeader()
    {
        AffectsRender<CalendarHeader>(DaysProperty);
    }

    public override void Render(DrawingContext context)
    {
        base.Render(context);
        var days = Days?.OfType<CalendarDayVm>().ToList() ?? [];
        if (days.Count == 0)
        {
            return;
        }

        var width = Bounds.Width;
        var height = Bounds.Height;
        var columnWidth = (width - Gutter) / days.Count;
        var faint = new SolidColorBrush(Color.Parse("#6B6875"));
        var text = new SolidColorBrush(Color.Parse("#F3F0EA"));
        var accent = new SolidColorBrush(Color.Parse("#8D7CF9"));
        var green = new SolidColorBrush(Color.Parse("#6FCF97"));
        var line = new Pen(new SolidColorBrush(Color.Parse("#16FFFFFF")), 1);

        for (var index = 0; index < days.Count; index++)
        {
            var day = days[index];
            var x = Gutter + index * columnWidth;
            if (day.IsToday)
            {
                context.FillRectangle(new SolidColorBrush(Color.Parse("#0C8D7CF9")),
                    new Rect(x + 1, 0, columnWidth - 2, height));
                context.FillRectangle(accent, new Rect(x + 1, height - 2, columnWidth - 2, 2));
            }
            if (index > 0)
            {
                context.DrawLine(line, new Point(x, 0), new Point(x, height));
            }

            var weekday = new FormattedText(day.Weekday, CultureInfo.CurrentCulture, FlowDirection.LeftToRight,
                new Typeface("Inter"), 9, day.IsToday ? accent : faint);
            context.DrawText(weekday, new Point(x + 12, 9));

            if (day.IsToday)
            {
                var today = new FormattedText("TODAY", CultureInfo.CurrentCulture, FlowDirection.LeftToRight,
                    new Typeface("Inter"), 8, green);
                context.DrawText(today, new Point(x + 12 + weekday.Width + 6, 10));
            }

            var number = new FormattedText(day.DayNumber, CultureInfo.CurrentCulture, FlowDirection.LeftToRight,
                new Typeface("Inter", FontStyle.Normal, FontWeight.Bold), 21, text);
            context.DrawText(number, new Point(x + 12, 23));

            var showMonth = index == 0 || day.Month != days[index - 1].Month;
            if (showMonth)
            {
                var month = new FormattedText(day.Month, CultureInfo.CurrentCulture, FlowDirection.LeftToRight,
                    new Typeface("Inter"), 10, faint);
                context.DrawText(month, new Point(x + 12 + number.Width + 6, 36));
            }

            var total = new FormattedText(day.TotalLabel, CultureInfo.CurrentCulture, FlowDirection.LeftToRight,
                new Typeface("Consolas"), 9, faint);
            context.DrawText(total, new Point(x + columnWidth - total.Width - 12, 9));

            var count = new FormattedText(day.CountLabel, CultureInfo.CurrentCulture, FlowDirection.LeftToRight,
                new Typeface("Inter"), 8.5, faint);
            context.DrawText(count, new Point(x + columnWidth - count.Width - 12, 35));
        }
    }
}
