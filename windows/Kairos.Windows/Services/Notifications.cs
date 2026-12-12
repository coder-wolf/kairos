using System;
using Avalonia.Threading;
using Kairos.Windows.Views;

namespace Kairos.Windows.Services;

public static class Notifications
{
    private static NotificationWindow? _current;

    public static void Show(
        string title,
        string body,
        string glyph = "🍅",
        string? actionLabel = null,
        Action? action = null)
    {
        if (!Dispatcher.UIThread.CheckAccess())
        {
            Dispatcher.UIThread.Post(() => Show(title, body, glyph, actionLabel, action));
            return;
        }

        try
        {
            _current?.Close();
            _current = new NotificationWindow(title, body, glyph, actionLabel, action);
            _current.Closed += (_, _) => _current = null;
            _current.Show();
        }
        catch (Exception)
        {
        }
    }
}
