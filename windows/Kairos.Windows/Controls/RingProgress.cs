using System;
using Avalonia;
using Avalonia.Controls;
using Avalonia.Media;

namespace Kairos.Windows.Controls;

public sealed class RingProgress : Control
{
    public static readonly StyledProperty<double> ProgressProperty =
        AvaloniaProperty.Register<RingProgress, double>(nameof(Progress));

    public static readonly StyledProperty<IBrush?> RingBrushProperty =
        AvaloniaProperty.Register<RingProgress, IBrush?>(nameof(RingBrush));

    public static readonly StyledProperty<IBrush?> TrackBrushProperty =
        AvaloniaProperty.Register<RingProgress, IBrush?>(nameof(TrackBrush));

    public static readonly StyledProperty<double> ThicknessProperty =
        AvaloniaProperty.Register<RingProgress, double>(nameof(Thickness), 4);

    static RingProgress()
    {
        AffectsRender<RingProgress>(ProgressProperty, RingBrushProperty, TrackBrushProperty, ThicknessProperty);
    }

    public double Progress
    {
        get => GetValue(ProgressProperty);
        set => SetValue(ProgressProperty, value);
    }

    public IBrush? RingBrush
    {
        get => GetValue(RingBrushProperty);
        set => SetValue(RingBrushProperty, value);
    }

    public IBrush? TrackBrush
    {
        get => GetValue(TrackBrushProperty);
        set => SetValue(TrackBrushProperty, value);
    }

    public double Thickness
    {
        get => GetValue(ThicknessProperty);
        set => SetValue(ThicknessProperty, value);
    }

    public override void Render(DrawingContext context)
    {
        base.Render(context);
        var size = Math.Min(Bounds.Width, Bounds.Height) - Thickness;
        if (size <= 0)
        {
            return;
        }

        var center = new Point(Bounds.Width / 2, Bounds.Height / 2);
        var radius = size / 2;
        var track = TrackBrush ?? Brushes.Transparent;
        var ring = RingBrush ?? Brushes.Transparent;
        context.DrawEllipse(null, new Pen(track, Thickness), center, radius, radius);

        var progress = Math.Clamp(Progress, 0, 0.9999);
        if (progress <= 0)
        {
            return;
        }

        var startAngle = -Math.PI / 2;
        var endAngle = startAngle + Math.PI * 2 * progress;
        var start = new Point(center.X + Math.Cos(startAngle) * radius, center.Y + Math.Sin(startAngle) * radius);
        var end = new Point(center.X + Math.Cos(endAngle) * radius, center.Y + Math.Sin(endAngle) * radius);
        var geometry = new StreamGeometry();
        using (var stream = geometry.Open())
        {
            stream.BeginFigure(start, false);
            stream.ArcTo(
                end,
                new Size(radius, radius),
                0,
                progress > 0.5,
                SweepDirection.Clockwise);
            stream.EndFigure(false);
        }

        context.DrawGeometry(null, new Pen(ring, Thickness, lineCap: PenLineCap.Round), geometry);
    }
}
