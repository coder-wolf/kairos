using System;
using System.Collections.Generic;

namespace Kairos.Windows.Models;

public sealed class UserDto
{
    public string Id { get; set; } = "";
    public string Name { get; set; } = "";
    public string Email { get; set; } = "";
    public string Timezone { get; set; } = "UTC";
    public int WeekStartsOn { get; set; } = 1;
    public int[] WeekendDays { get; set; } = [0, 6];
    public bool TimerReminderEnabled { get; set; } = true;
    public int TimerReminderMinutes { get; set; } = 120;
    public int TimerReminderRepeatMinutes { get; set; } = 30;
}

public sealed class WorkspaceDto
{
    public string Id { get; set; } = "";
    public string Name { get; set; } = "";
    public string? Icon { get; set; }
}

public sealed class PlanDto
{
    public string Plan { get; set; } = "free";
    public bool IsPro { get; set; }
}

public sealed class MeResponse
{
    public UserDto User { get; set; } = new();
    public WorkspaceDto Workspace { get; set; } = new();
    public PlanDto Plan { get; set; } = new();
}

public sealed class ItemDto
{
    public string Id { get; set; } = "";
    public string Name { get; set; } = "";
    public string? ParentId { get; set; }
    public string? Type { get; set; }
    public string? Icon { get; set; }
    public string? Color { get; set; }
    public bool IsSystem { get; set; }
    public bool? Billable { get; set; }
    public int? HourlyRateCents { get; set; }
    public DateTimeOffset? ArchivedAt { get; set; }
    public int SortOrder { get; set; }
}

public sealed class ItemsResponse
{
    public List<ItemDto> Items { get; set; } = [];
}

public sealed class TimerDto
{
    public string Id { get; set; } = "";
    public string ItemId { get; set; } = "";
    public string ItemName { get; set; } = "";
    public string? ItemColor { get; set; }
    public bool IsUnassigned { get; set; }
    public string Status { get; set; } = "RUNNING";
    public DateTimeOffset StartedAt { get; set; }
    public int AccumulatedSeconds { get; set; }
    public int ElapsedSeconds { get; set; }
    public string? Description { get; set; }
    public string Source { get; set; } = "TIMER";
    public bool Billable { get; set; }
    public int? HourlyRateCents { get; set; }

    public bool IsRunning => Status == "RUNNING";
}

public sealed class TimerResponse
{
    public TimerDto? Timer { get; set; }
}

public sealed class StopResponse
{
    public TimerDto? Timer { get; set; }
    public string? Session { get; set; }
}

public sealed class SessionDto
{
    public string Id { get; set; } = "";
    public string ItemId { get; set; } = "";
    public string ItemName { get; set; } = "";
    public string? ItemColor { get; set; }
    public string? ItemIcon { get; set; }
    public bool? ItemArchived { get; set; }
    public DateTimeOffset StartTime { get; set; }
    public DateTimeOffset EndTime { get; set; }
    public int DurationSeconds { get; set; }
    public string? Description { get; set; }
    public string Source { get; set; } = "TIMER";

    public string DurationText
    {
        get
        {
            var total = Math.Max(0, DurationSeconds);
            if (total < 60) return $"{total}s";
            var hours = total / 3600;
            var minutes = total % 3600 / 60;
            return hours > 0 ? (minutes > 0 ? $"{hours}h {minutes}m" : $"{hours}h") : $"{minutes}m";
        }
    }
}

public sealed class SessionsResponse
{
    public List<SessionDto> Sessions { get; set; } = [];
}

public sealed class SessionWriteResponse
{
    public string Id { get; set; } = "";
}

public sealed class SimpleOk
{
    public bool Ok { get; set; }
}

public sealed class ExchangeResponse
{
    public string Token { get; set; } = "";
    public ExchangeUser User { get; set; } = new();
    public ExchangeWorkspace? Workspace { get; set; }

    public sealed class ExchangeUser
    {
        public string Id { get; set; } = "";
        public string Name { get; set; } = "";
        public string Email { get; set; } = "";
    }

    public sealed class ExchangeWorkspace
    {
        public string Id { get; set; } = "";
        public string Name { get; set; } = "";
    }
}

public sealed record ProjectOption(ItemDto Item, int Depth, string Label);
