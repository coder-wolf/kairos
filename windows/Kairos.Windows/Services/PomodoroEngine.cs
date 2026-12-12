using System;
using System.Collections.Generic;
using System.IO;
using System.Text.Json;
using System.Threading;
using System.Threading.Tasks;
using Avalonia.Threading;
using CommunityToolkit.Mvvm.ComponentModel;

namespace Kairos.Windows.Services;

public enum PomodoroPhase
{
    Focus,
    ShortBreak,
    LongBreak,
}

public sealed partial class PomodoroEngine : ObservableObject
{
    private readonly DispatcherTimer _timer;
    private DateTimeOffset? _endAt;
    private DateTimeOffset? _phaseStartedAt;
    private DateTimeOffset? _segmentStartedAt;
    private int _focusedSeconds;
    private bool _restoring;

    public Func<bool>? HasRegularTimer { get; set; }
    public Func<bool>? IsPro { get; set; }
    public Func<DateTimeOffset, DateTimeOffset, string?, string?, Task>? SaveFocus { get; set; }
    public Action<string, string>? Notify { get; set; }

    [ObservableProperty] private PomodoroPhase _phase = PomodoroPhase.Focus;
    [ObservableProperty] private bool _running;
    [ObservableProperty] private bool _engaged;
    [ObservableProperty] private int _remaining = 25 * 60;
    [ObservableProperty] private int _completed;
    [ObservableProperty] private int _focusMinutes = 25;
    [ObservableProperty] private int _shortBreakMinutes = 5;
    [ObservableProperty] private int _longBreakMinutes = 15;
    [ObservableProperty] private int _sessionsUntilLongBreak = 4;
    [ObservableProperty] private string? _itemId;
    [ObservableProperty] private string _description = "";

    public PomodoroEngine()
    {
        _timer = new DispatcherTimer { Interval = TimeSpan.FromSeconds(1) };
        _timer.Tick += (_, _) => Tick();
        Restore();
    }

    partial void OnFocusMinutesChanged(int value) => Persist();
    partial void OnShortBreakMinutesChanged(int value) => Persist();
    partial void OnLongBreakMinutesChanged(int value) => Persist();
    partial void OnSessionsUntilLongBreakChanged(int value) => Persist();
    partial void OnItemIdChanged(string? value) => Persist();
    partial void OnDescriptionChanged(string value) => Persist();

    public bool IsActive => Engaged;
    public int PhaseTotal => Duration(Phase);
    public double Progress => PhaseTotal <= 0 ? 0 : 1 - (double)Remaining / PhaseTotal;
    public int FocusElapsedSeconds => Math.Min(Math.Max(0, _focusedSeconds + SegmentSeconds()), Math.Max(0, FocusMinutes) * 60);
    public DateTimeOffset? FocusStartedAt => Phase == PomodoroPhase.Focus ? _phaseStartedAt : null;

    public string PhaseLabel => Phase switch
    {
        PomodoroPhase.Focus => "Focus",
        PomodoroPhase.ShortBreak => "Short break",
        _ => "Long break",
    };

    public int Duration(PomodoroPhase phase) => phase switch
    {
        PomodoroPhase.Focus => Math.Max(1, FocusMinutes) * 60,
        PomodoroPhase.ShortBreak => Math.Max(1, ShortBreakMinutes) * 60,
        _ => Math.Max(1, LongBreakMinutes) * 60,
    };

    public void Start()
    {
        if (HasRegularTimer?.Invoke() == true)
        {
            return;
        }

        if (IsPro?.Invoke() != true)
        {
            return;
        }

        Phase = PomodoroPhase.Focus;
        Engaged = true;
        Remaining = Duration(PomodoroPhase.Focus);
        _focusedSeconds = 0;
        _phaseStartedAt = DateTimeOffset.Now;
        _segmentStartedAt = DateTimeOffset.Now;
        _endAt = DateTimeOffset.Now.AddSeconds(Remaining);
        Running = true;
        _timer.Start();
        Persist();
    }

    public void Pause()
    {
        if (!Running)
        {
            return;
        }

        Accumulate();
        Running = false;
        _timer.Stop();
        if (_endAt is { } end)
        {
            Remaining = Math.Max(0, (int)(end - DateTimeOffset.Now).TotalSeconds);
        }
        _endAt = null;
        Persist();
    }

    public void Resume()
    {
        if (Running || HasRegularTimer?.Invoke() == true)
        {
            return;
        }

        if (Remaining <= 0)
        {
            Remaining = Duration(Phase);
        }

        Engaged = true;
        if (Phase == PomodoroPhase.Focus)
        {
            if (_phaseStartedAt is null)
            {
                _phaseStartedAt = DateTimeOffset.Now;
                _focusedSeconds = 0;
            }
            _segmentStartedAt ??= DateTimeOffset.Now;
        }

        _endAt = DateTimeOffset.Now.AddSeconds(Remaining);
        Running = true;
        _timer.Start();
        Persist();
    }

    public void Skip()
    {
        _ = SaveFocusIfNeededAsync();
        AdvancePhase();
    }

    public void End()
    {
        _ = SaveFocusIfNeededAsync();
        Reset();
    }

    public void Reset()
    {
        _timer.Stop();
        Running = false;
        Engaged = false;
        Phase = PomodoroPhase.Focus;
        Remaining = Duration(PomodoroPhase.Focus);
        _endAt = null;
        _phaseStartedAt = null;
        _segmentStartedAt = null;
        _focusedSeconds = 0;
        Persist();
    }

    private void Tick()
    {
        if (!Running || _endAt is not { } end)
        {
            return;
        }

        Remaining = Math.Max(0, (int)(end - DateTimeOffset.Now).TotalSeconds);
        OnPropertyChanged(nameof(Progress));
        if (Remaining <= 0)
        {
            _ = CompletePhaseAsync();
        }
    }

    private async Task CompletePhaseAsync()
    {
        await SaveFocusIfNeededAsync();
        _timer.Stop();
        _endAt = null;
        _phaseStartedAt = null;
        _segmentStartedAt = null;
        Running = false;

        var finished = Phase;
        if (Phase == PomodoroPhase.Focus)
        {
            Completed += 1;
            Phase = Completed % Math.Max(1, SessionsUntilLongBreak) == 0
                ? PomodoroPhase.LongBreak
                : PomodoroPhase.ShortBreak;
        }
        else
        {
            Phase = PomodoroPhase.Focus;
        }

        Remaining = Duration(Phase);
        OnPropertyChanged(nameof(Progress));
        OnPropertyChanged(nameof(PhaseLabel));
        Persist();

        Notify?.Invoke(
            finished == PomodoroPhase.Focus ? "Focus complete" : "Break complete",
            finished == PomodoroPhase.Focus
                ? $"Nice work. Time for a {PhaseLabel.ToLowerInvariant()}."
                : "Break is over. Ready to focus again?");
    }

    private void AdvancePhase()
    {
        Phase = Phase == PomodoroPhase.Focus ? PomodoroPhase.ShortBreak : PomodoroPhase.Focus;
        Engaged = true;
        Remaining = Duration(Phase);
        Running = false;
        _endAt = null;
        _phaseStartedAt = null;
        _segmentStartedAt = null;
        _focusedSeconds = 0;
        OnPropertyChanged(nameof(Progress));
        OnPropertyChanged(nameof(PhaseLabel));
        Persist();
    }

    private void Accumulate()
    {
        if (_segmentStartedAt is { } start)
        {
            _focusedSeconds += Math.Max(0, (int)(DateTimeOffset.Now - start).TotalSeconds);
            _segmentStartedAt = null;
        }
    }

    private int SegmentSeconds()
    {
        return _segmentStartedAt is { } start
            ? Math.Max(0, (int)(DateTimeOffset.Now - start).TotalSeconds)
            : 0;
    }

    private async Task SaveFocusIfNeededAsync()
    {
        if (Phase != PomodoroPhase.Focus || _phaseStartedAt is not { } start)
        {
            return;
        }

        Accumulate();
        var seconds = Math.Min(Math.Max(0, _focusedSeconds), Math.Max(0, FocusMinutes) * 60);
        if (seconds < 30)
        {
            _focusedSeconds = 0;
            _phaseStartedAt = null;
            return;
        }

        var end = start.AddSeconds(seconds);
        var item = ItemId;
        var note = string.IsNullOrWhiteSpace(Description) ? "Pomodoro focus" : Description.Trim();
        if (SaveFocus is not null)
        {
            await SaveFocus(start, end, note, item);
        }

        _focusedSeconds = 0;
        _phaseStartedAt = null;
        _segmentStartedAt = null;
    }

    public void Persist()
    {
        if (_restoring)
        {
            return;
        }

        try
        {
            var directory = Path.Combine(
                Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
                "Kairos");
            Directory.CreateDirectory(directory);
            File.WriteAllText(
                Path.Combine(directory, "pomodoro.json"),
                JsonSerializer.Serialize(new StoredState
                {
                    Phase = Phase,
                    Running = Running,
                    Engaged = Engaged,
                    Remaining = Remaining,
                    Completed = Completed,
                    FocusMinutes = FocusMinutes,
                    ShortBreakMinutes = ShortBreakMinutes,
                    LongBreakMinutes = LongBreakMinutes,
                    SessionsUntilLongBreak = SessionsUntilLongBreak,
                    EndAt = _endAt,
                    PhaseStartedAt = _phaseStartedAt,
                    SegmentStartedAt = _segmentStartedAt,
                    FocusedSeconds = _focusedSeconds,
                    ItemId = ItemId,
                    Description = Description,
                }));
        }
        catch (Exception)
        {
        }
    }

    private void Restore()
    {
        try
        {
            var path = Path.Combine(
                Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
                "Kairos",
                "pomodoro.json");
            if (!File.Exists(path))
            {
                return;
            }

            var state = JsonSerializer.Deserialize<StoredState>(File.ReadAllText(path));
            if (state is null)
            {
                return;
            }

            _restoring = true;
            Phase = state.Phase;
            Engaged = state.Engaged;
            Remaining = Math.Max(0, state.Remaining);
            Completed = state.Completed;
            FocusMinutes = Math.Max(1, state.FocusMinutes);
            ShortBreakMinutes = Math.Max(1, state.ShortBreakMinutes);
            LongBreakMinutes = Math.Max(1, state.LongBreakMinutes);
            SessionsUntilLongBreak = Math.Max(2, state.SessionsUntilLongBreak);
            _endAt = state.EndAt;
            _phaseStartedAt = state.PhaseStartedAt;
            _segmentStartedAt = state.SegmentStartedAt;
            _focusedSeconds = state.FocusedSeconds;
            ItemId = state.ItemId;
            Description = state.Description;
            Running = state.Running;
            if (Running && _endAt is { } end)
            {
                Remaining = Math.Max(0, (int)(end - DateTimeOffset.Now).TotalSeconds);
                _timer.Start();
            }
            else
            {
                Running = false;
            }
        }
        catch (Exception)
        {
        }
        finally
        {
            _restoring = false;
        }
    }

    private sealed class StoredState
    {
        public PomodoroPhase Phase { get; set; }
        public bool Running { get; set; }
        public bool Engaged { get; set; }
        public int Remaining { get; set; }
        public int Completed { get; set; }
        public int FocusMinutes { get; set; }
        public int ShortBreakMinutes { get; set; }
        public int LongBreakMinutes { get; set; }
        public int SessionsUntilLongBreak { get; set; }
        public DateTimeOffset? EndAt { get; set; }
        public DateTimeOffset? PhaseStartedAt { get; set; }
        public DateTimeOffset? SegmentStartedAt { get; set; }
        public int FocusedSeconds { get; set; }
        public string? ItemId { get; set; }
        public string Description { get; set; } = "";
    }
}
