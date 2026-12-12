using System;
using Avalonia;
using Avalonia.Controls;
using Avalonia.Input;
using Avalonia.Interactivity;
using Avalonia.Threading;
using Avalonia.VisualTree;

namespace Kairos.Windows.Views;

public partial class NotificationWindow : Window
{
    private readonly DispatcherTimer _timer;
    private Action? _action;

    public NotificationWindow()
    {
        InitializeComponent();
        _timer = new DispatcherTimer { Interval = TimeSpan.FromSeconds(7) };
        _timer.Tick += (_, _) => Close();
        PointerPressed += OnWindowPointerPressed;
    }

    public NotificationWindow(string title, string body, string glyph) : this()
    {
        TitleText.Text = title;
        BodyText.Text = body;
        Glyph.Text = glyph;
    }

    public NotificationWindow(
        string title,
        string body,
        string glyph,
        string? actionLabel,
        Action? action) : this(title, body, glyph)
    {
        if (string.IsNullOrWhiteSpace(actionLabel) || action is null)
        {
            return;
        }

        _action = action;
        ActionButton.Content = actionLabel;
        ActionButton.IsVisible = true;
        Height = 150;
    }

    private void OnWindowPointerPressed(object? sender, PointerPressedEventArgs e)
    {
        // Clicking the action button must not dismiss the card before its Click fires.
        if (e.Source is Visual visual && visual.FindAncestorOfType<Button>(includeSelf: true) is not null)
        {
            return;
        }

        Close();
    }

    private void OnActionClick(object? sender, RoutedEventArgs e)
    {
        var action = _action;
        _action = null;
        Close();
        action?.Invoke();
    }

    protected override void OnOpened(EventArgs e)
    {
        base.OnOpened(e);
        PositionBottomRight();
        _timer.Start();
    }

    protected override void OnClosed(EventArgs e)
    {
        _timer.Stop();
        base.OnClosed(e);
    }

    private void PositionBottomRight()
    {
        var screen = Screens.Primary ?? (Screens.All.Count > 0 ? Screens.All[0] : null);
        if (screen is null)
        {
            return;
        }
        var area = screen.WorkingArea;
        var width = (int)(Width * screen.Scaling);
        var height = (int)(Height * screen.Scaling);
        Position = new PixelPoint(
            Math.Max(area.X, area.Right - width - 16),
            Math.Max(area.Y, area.Bottom - height - 16));
    }
}
