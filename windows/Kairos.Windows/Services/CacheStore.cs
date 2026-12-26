using System;
using System.Collections.Generic;
using System.IO;
using System.Text.Json;
using Kairos.Windows.Models;

namespace Kairos.Windows.Services;

public sealed class OfflineSessionDraft
{
    public string Id { get; set; } = Guid.NewGuid().ToString();
    public string? ItemId { get; set; }
    public string ItemName { get; set; } = "";
    public string? ItemColor { get; set; }
    public string Description { get; set; } = "";
    public DateTimeOffset StartTime { get; set; }
    public DateTimeOffset EndTime { get; set; }
    public int DurationSeconds { get; set; }
    public bool FromBaselineTimer { get; set; }
    public string? BaselineTimerId { get; set; }
    public bool? Billable { get; set; }
}

public sealed class OfflineTimerState
{
    public TimerDto? BaselineTimer { get; set; }
    public bool BaselineKnown { get; set; }
    public bool Pending { get; set; }
    public List<OfflineSessionDraft> Completed { get; set; } = [];
}

public sealed class CacheSnapshot
{
    public MeResponse? Me { get; set; }
    public List<ItemDto> Items { get; set; } = [];
    public TimerDto? Timer { get; set; }
    public DateTimeOffset? TimerFetchedAt { get; set; }
    public OfflineTimerState? OfflineTimer { get; set; }
    public string? DayKey { get; set; }
    public List<SessionDto> Sessions { get; set; } = [];
    public List<SessionDto> CalendarSessions { get; set; } = [];
    public DateTimeOffset SavedAt { get; set; }
}

public static class CacheStore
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
            return Path.Combine(directory, "cache.json");
        }
    }

    public static CacheSnapshot? Load()
    {
        try
        {
            if (!File.Exists(FilePath))
            {
                return null;
            }

            return JsonSerializer.Deserialize<CacheSnapshot>(File.ReadAllText(FilePath), JsonOptions);
        }
        catch (Exception)
        {
            return null;
        }
    }

    public static void Save(CacheSnapshot snapshot)
    {
        try
        {
            File.WriteAllText(
                FilePath,
                JsonSerializer.Serialize(snapshot, new JsonSerializerOptions { WriteIndented = false }));
        }
        catch (Exception)
        {
            // The cache is best effort.
        }
    }

    public static void Clear()
    {
        try
        {
            File.Delete(FilePath);
        }
        catch (IOException)
        {
        }
    }
}
