using System;
using System.IO;
using System.Text.Json;

namespace Kairos.Windows.Services;

public sealed class TimerReminderState
{
    public string SessionKey { get; set; } = "";
    public int LastSlotSeconds { get; set; }
}

/// <summary>
/// Remembers the last reminder slot for the current timer session so relaunches
/// do not replay notifications that were already shown.
/// </summary>
public static class TimerReminderStore
{
    private static readonly JsonSerializerOptions JsonOptions = new()
    {
        PropertyNameCaseInsensitive = true,
    };

    private static string FilePath
    {
        get
        {
            var directory = Path.Combine(
                Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
                "Kairos");
            Directory.CreateDirectory(directory);
            return Path.Combine(directory, "timer-reminder.json");
        }
    }

    public static TimerReminderState? Load()
    {
        try
        {
            if (!File.Exists(FilePath))
            {
                return null;
            }

            return JsonSerializer.Deserialize<TimerReminderState>(File.ReadAllText(FilePath), JsonOptions);
        }
        catch (Exception)
        {
            return null;
        }
    }

    public static void Save(TimerReminderState state)
    {
        try
        {
            File.WriteAllText(FilePath, JsonSerializer.Serialize(state, JsonOptions));
        }
        catch (Exception)
        {
            // Reminder bookkeeping is best effort.
        }
    }
}
