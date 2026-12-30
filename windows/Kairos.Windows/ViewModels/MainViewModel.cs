using System;
using System.Collections.Generic;
using System.Collections.ObjectModel;
using System.Diagnostics;
using System.IO;
using System.Linq;
using System.Threading.Tasks;
using Avalonia.Media;
using Avalonia.Threading;
using CommunityToolkit.Mvvm.ComponentModel;
using CommunityToolkit.Mvvm.Input;
using Kairos.Windows.Models;
using Kairos.Windows.Services;

namespace Kairos.Windows.ViewModels;

public enum AppSection
{
    Timer,
    Calendar,
}

public partial class MainViewModel : ObservableObject
{
    private readonly TokenStoreService _tokens = new();
    private readonly AuthService _auth = new();
    private readonly DispatcherTimer _uiTimer;
    private readonly DispatcherTimer _messageTimer;
    private readonly DispatcherTimer _syncTimer;
    private ApiClient? _api;
    private DateTimeOffset _timerFetchedAt = DateTimeOffset.Now;
    private bool _suppressProjectChange;
    private bool _suppressPomodoroProjectChange;
    private bool _followsToday = true;
    private string _lastDayKey = "";
    private int _retrySeconds = 5;
    private DateTimeOffset? _retryAt;
    private const int DefaultTimerReminderMinutes = 120;
    private const int DefaultTimerReminderRepeatMinutes = 30;
    private bool _suppressReminderSettings;
    private string? _reminderSessionKey;
    private int _reminderLastSlotSeconds;
    private int _timerMutationVersion;
    private bool _syncInFlight;
    private bool _bootstrapInFlight;
    private bool _reconcilingOffline;
    private bool? _pendingBillable;
    private int _timerSyncFailures;
    private OfflineTimerState _offlineState = new();

    [ObservableProperty] private MeResponse? _me;
    [ObservableProperty] private TimerDto? _timer;
    [ObservableProperty] private bool _signedIn;
    [ObservableProperty] private bool _loading;
    [ObservableProperty] private bool _offline;
    [ObservableProperty] private string? _message;
    [ObservableProperty] private DateTimeOffset? _lastSynced;
    [ObservableProperty] private AppSection _section = AppSection.Timer;
    [ObservableProperty] private DateTimeOffset _selectedDate = DateTimeOffset.Now;
    [ObservableProperty] private string _clock = "00:00:00";
    [ObservableProperty] private string _timerStatus = "Ready";
    [ObservableProperty] private string _timerStatusKind = "idle";
    [ObservableProperty] private string _timerItemName = "No project";
    [ObservableProperty] private string? _timerItemColor;
    [ObservableProperty] private string _description = "";
    [ObservableProperty] private string _todayDateLabel = "";
    [ObservableProperty] private bool _isToday = true;
    [ObservableProperty] private int _todayTotalSeconds;
    [ObservableProperty] private int _todaySessionCount;
    [ObservableProperty] private string _windowTitle = "";
    [ObservableProperty] private string _trayStatus = "Kairos";
    [ObservableProperty] private int _elapsedNow;
    [ObservableProperty] private int _visibleDayCount = 3;
    [ObservableProperty] private bool _launchAtLogin = StartupService.IsEnabled();
    [ObservableProperty] private bool _timerReminderEnabled = true;
    [ObservableProperty] private int _timerReminderMinutes = DefaultTimerReminderMinutes;
    [ObservableProperty] private int _timerReminderRepeatMinutes = DefaultTimerReminderRepeatMinutes;

    public ObservableCollection<ItemDto> Items { get; } = [];
    public ObservableCollection<ProjectOption> ProjectOptions { get; } = [];
    public ObservableCollection<SessionDto> Sessions { get; } = [];
    public ObservableCollection<SessionDto> CalendarSessions { get; } = [];
    public ObservableCollection<SessionDto> RecentSessions { get; } = [];
    public ObservableCollection<CalendarDayVm> CalendarDays { get; } = [];
    public IReadOnlyList<int> TimerReminderMinuteOptions { get; } = [60, 90, 120, 180, 240, 480];
    public IReadOnlyList<int> TimerReminderRepeatOptions { get; } = [0, 15, 30, 60, 120];

    public PomodoroEngine Pomodoro { get; } = new();

    private ProjectOption? _selectedProject;
    public ProjectOption? SelectedProject
    {
        get => _selectedProject;
        set
        {
            if (!SetProperty(ref _selectedProject, value) || _suppressProjectChange)
            {
                return;
            }

            if (Timer is null)
            {
                _pendingBillable = null;
                OnPropertyChanged(nameof(CurrentBillable));
                OnPropertyChanged(nameof(BillableButtonLabel));
                return;
            }

            _ = ChangeTimerItemAsync(value?.Item.Id);
        }
    }

    private ProjectOption? _selectedPomodoroProject;
    public ProjectOption? SelectedPomodoroProject
    {
        get => _selectedPomodoroProject;
        set
        {
            if (!SetProperty(ref _selectedPomodoroProject, value) || _suppressPomodoroProjectChange)
            {
                return;
            }

            Pomodoro.ItemId = value?.Item.Id;
            OnPropertyChanged(nameof(PomodoroColor));
        }
    }

    public bool IsPro => Me?.Plan.IsPro == true;
    public bool IsFree => !IsPro;
    public bool HasTimer => Timer is not null;
    public bool CurrentBillable
    {
        get
        {
            if (Timer is not null)
            {
                return Timer.Billable;
            }
            if (_pendingBillable is bool pending)
            {
                return pending;
            }
            var itemId = string.IsNullOrWhiteSpace(SelectedProject?.Item.Id) ? null : SelectedProject.Item.Id;
            return EffectiveItemBillable(itemId);
        }
    }
    public bool TimerBillable => CurrentBillable;
    public string BillableButtonLabel => CurrentBillable ? "Billable · On" : "Billable · Off";
    public string? PomodoroColor => SelectedPomodoroProject?.Item.Color;
    public IBrush SyncDotBrush => Offline
        ? new SolidColorBrush(Color.Parse("#F2C94C"))
        : new SolidColorBrush(Color.Parse("#6FCF97"));
    public IBrush StatusDotBrush => TimerStatusKind switch
    {
        "offline" => new SolidColorBrush(Color.Parse("#F2C94C")),
        "paused" => new SolidColorBrush(Color.Parse("#F2C94C")),
        "live" => new SolidColorBrush(Color.Parse("#6FCF97")),
        _ => new SolidColorBrush(Color.Parse("#5B8CFF")),
    };
    public bool IsSignedOut => !SignedIn;
    public bool IsTimerSection => Section == AppSection.Timer;
    public bool IsCalendarSection => Section == AppSection.Calendar;
    public string SyncLabel => Offline ? "Offline" : "Synced";
    public string AccountInitials => Initials(Me?.User.Name);
    public string PlanLabel => IsPro ? "Pro" : "Free";
    public string TodayTitle => IsToday ? "Today" : "Day";
    public string TodayTotalLabel => FormatDuration(TodayTotalSeconds);
    public string TodaySessionLabel => TodaySessionCount == 1 ? "1 session" : $"{TodaySessionCount} sessions";
    public double CycleProgress => Timer is null ? 0 : (ElapsedSeconds() % 3600) / 3600.0 * 100;
    public string CycleLabel => $"{(Timer is null ? 0 : ElapsedSeconds() % 3600 / 60):00} / 60 min";
    public string PrimaryActionLabel => Timer is null ? "Start timer" : Timer.IsRunning ? "Pause" : "Resume";
    public string PomodoroActionLabel => Pomodoro.Running ? "Pause" : Pomodoro.IsActive ? "Resume" : "Start";
    public bool ShowStop => Timer is not null;
    public int PomodoroSeconds => Pomodoro.FocusElapsedSeconds;
    public DateTimeOffset? PomodoroStart => Pomodoro.FocusStartedAt;
    public DateTimeOffset SelectedDayStart => SelectedDate;
    public TimeZoneInfo AppTimezone => Timezone;
    public string PomodoroPhaseLabel => Pomodoro.PhaseLabel;
    public int PomodoroRemaining => Pomodoro.Remaining;
    public string PomodoroRemainingLabel => FormatMinutes(Pomodoro.Remaining);
    public double PomodoroProgress => Pomodoro.Progress;
    public string PomodoroStatus => Pomodoro.Running ? "Counting down" : Pomodoro.IsActive ? "Paused" : "Ready";
    public string PomodoroSubtitle => $"{Pomodoro.PhaseLabel} · {Pomodoro.Remaining / 60:00} min";
    public string PomodoroRoundLabel => $"Round {Pomodoro.Completed + 1}";
    public string CalendarTitle => CalendarTitleValue();
    public string CalendarTotalLabel => FormatDuration(CalendarDays.Sum(day => day.TotalSeconds));
    public string CalendarSessionLabel => CalendarDays.Sum(day => day.SessionCount) == 1
        ? "1 session"
        : $"{CalendarDays.Sum(day => day.SessionCount)} sessions";
    public bool CanUsePomodoro => IsPro;
    public bool ShowPomodoroCard => Timer is null;
    public bool PomodoroRunning => Pomodoro.Running;
    public bool PomodoroActive => Pomodoro.IsActive;

    public MainViewModel()
    {
        Pomodoro.HasRegularTimer = () => Timer is not null;
        Pomodoro.IsPro = () => IsPro;
        Pomodoro.SaveFocus = SavePomodoroAsync;
        Pomodoro.Notify = (title, body) => Notifications.Show(title, body);
        Pomodoro.PropertyChanged += (_, _) =>
        {
            OnPropertyChanged(nameof(PomodoroPhaseLabel));
            OnPropertyChanged(nameof(PomodoroRemaining));
            OnPropertyChanged(nameof(PomodoroRemainingLabel));
            OnPropertyChanged(nameof(PomodoroProgress));
            OnPropertyChanged(nameof(PomodoroStatus));
            OnPropertyChanged(nameof(PomodoroSubtitle));
            OnPropertyChanged(nameof(PomodoroRoundLabel));
            OnPropertyChanged(nameof(PomodoroActionLabel));
            OnPropertyChanged(nameof(PomodoroSeconds));
            OnPropertyChanged(nameof(PomodoroStart));
            OnPropertyChanged(nameof(PomodoroRunning));
            OnPropertyChanged(nameof(PomodoroActive));
            OnPropertyChanged(nameof(TodayTotalSeconds));
            OnPropertyChanged(nameof(TodayTotalLabel));
            UpdateTrayStatus();
        };

        _uiTimer = new DispatcherTimer { Interval = TimeSpan.FromSeconds(1) };
        _uiTimer.Tick += (_, _) => UiTick();
        _uiTimer.Start();

        // Only retries offline work in the background. Normal timer sync is
        // event-driven (window/tray open, activation, actions) so an idle client
        // does not keep the serverless database compute awake.
        _syncTimer = new DispatcherTimer { Interval = TimeSpan.FromSeconds(15) };
        _syncTimer.Tick += (_, _) => _ = RetryOfflineTickAsync();
        _syncTimer.Start();

        _messageTimer = new DispatcherTimer { Interval = TimeSpan.FromSeconds(6) };
        _messageTimer.Tick += (_, _) =>
        {
            _messageTimer.Stop();
            Message = null;
        };

        if (TimerReminderStore.Load() is { } reminderState)
        {
            _reminderSessionKey = reminderState.SessionKey;
            _reminderLastSlotSeconds = reminderState.LastSlotSeconds;
        }

        SelectedDate = StartOfDay(DateTimeOffset.Now);
        _lastDayKey = DayKey(DateTimeOffset.Now);
        IsToday = true;
        TodayDateLabel = FormatDate(SelectedDate);
        WindowTitle = FormatWindowTitle();
        _ = InitializeAsync();
    }

    private async Task InitializeAsync()
    {
        var cached = CacheStore.Load();
#if DEBUG
        if (string.Equals(Environment.GetEnvironmentVariable("KAIROS_SECTION"), "calendar", StringComparison.OrdinalIgnoreCase))
        {
            Section = AppSection.Calendar;
        }
#endif
        string? token = null;
#if DEBUG
        token = Environment.GetEnvironmentVariable("KAIROS_TOKEN");
#endif
        if (string.IsNullOrWhiteSpace(token))
        {
            token = _tokens.Load();
        }

        if (!string.IsNullOrWhiteSpace(token))
        {
            _api = new ApiClient(token);
            SignedIn = true;
            if (cached is not null)
            {
                ApplyCache(cached);
            }
            await BootstrapAsync();
        }
        else
        {
            if (cached is not null)
            {
                ApplyCache(cached);
            }
            SignedIn = false;
        }
    }

    public async Task BootstrapAsync()
    {
        if (_api is null || _bootstrapInFlight)
        {
            return;
        }

        _bootstrapInFlight = true;
        Loading = true;
        try
        {
            var meTask = _api.GetAsync<MeResponse>("me");
            var itemsTask = _api.GetAsync<ItemsResponse>("items");
            var timerTask = _api.GetAsync<TimerResponse>("timer");
            await Task.WhenAll(meTask, itemsTask, timerTask);
            var me = await SyncDeviceTimezoneAsync(meTask.Result);
            var items = itemsTask.Result;
            var timer = timerTask.Result.Timer;
            string? syncMessage = null;
            if (_offlineState.Pending)
            {
                _reconcilingOffline = true;
                bool hadConflict;
                try
                {
                    hadConflict = await ReconcileOfflineTimerAsync(_api);
                }
                finally
                {
                    _reconcilingOffline = false;
                }
                timer = (await _api.GetAsync<TimerResponse>("timer")).Timer;
                syncMessage = hadConflict
                    ? "Back online — resolved timer conflicts with your other devices."
                    : "Back online — offline timer synced.";
            }
            Me = me;
            SetItems(items.Items);
            SetTimer(timer);
            _timerFetchedAt = DateTimeOffset.Now;
            SyncBaselineAfterSuccess(timer);
            Offline = false;
            SignedIn = true;
            Message = syncMessage;
            LastSynced = DateTimeOffset.Now;
            _retrySeconds = 5;
            _retryAt = null;
            _lastDayKey = DayKey(DateTimeOffset.Now);
            await LoadCalendarAsync();
            NotifyDerived();
            PersistCache();
        }
        catch (ApiException error) when (error.Status == 401)
        {
            SignOut();
        }
        catch (Exception)
        {
            Offline = true;
            Message = _offlineState.Pending
                ? "Offline — the timer is saved on this PC and will sync when you reconnect."
                : "Offline · showing the last synced state.";
            if (CacheStore.Load() is { } cached)
            {
                ApplyCache(cached);
            }
            ScheduleRetry();
        }
        finally
        {
            _bootstrapInFlight = false;
            Loading = false;
        }
    }

    /// <summary>
    /// Mirrors the web's TimezoneSync and the Android client: the machine's zone
    /// wins and is saved back to the profile, so the calendar renders and stamps
    /// entries in the zone the user reads off the clock.
    /// </summary>
    private async Task<MeResponse> SyncDeviceTimezoneAsync(MeResponse me)
    {
        var device = DeviceIanaTimezone();
        if (device is null || string.Equals(me.User.Timezone, device, StringComparison.Ordinal))
        {
            return me;
        }

        if (_api is not null)
        {
            try
            {
                await _api.PatchAsync<SimpleOk>("preferences", new Dictionary<string, object?> { ["timezone"] = device });
            }
            catch
            {
                // Keep the local zone for this run; the next bootstrap retries.
            }
        }

        me.User.Timezone = device;
        return me;
    }

    /// <summary>Windows reports zones like "Bangladesh Standard Time"; the API only stores IANA ids.</summary>
    private static string? DeviceIanaTimezone()
    {
        var local = TimeZoneInfo.Local;
        if (TimeZoneInfo.TryConvertWindowsIdToIanaId(local.Id, out var iana) && !string.IsNullOrWhiteSpace(iana))
        {
            return iana;
        }

        return local.HasIanaId ? local.Id : null;
    }

    public async Task LoadCalendarAsync()
    {
        if (_api is null)
        {
            return;
        }

        try
        {
            var center = StartOfDay(SelectedDate);
            var start = center.AddDays(-3);
            var end = center.AddDays(4);
            var response = await _api.GetAsync<SessionsResponse>(
                $"sessions?from={Uri.EscapeDataString(start.ToUniversalTime().ToString("O"))}&to={Uri.EscapeDataString(end.ToUniversalTime().ToString("O"))}");
            CalendarSessions.Clear();
            foreach (var session in response.Sessions)
            {
                CalendarSessions.Add(session);
            }

            Sessions.Clear();
            var dayEnd = center.AddDays(1);
            foreach (var session in response.Sessions.Where(s => s.StartTime < dayEnd && s.EndTime > center))
            {
                Sessions.Add(session);
            }

            if (!_offlineState.Pending)
            {
                Offline = false;
            }
            LastSynced = DateTimeOffset.Now;
            _retrySeconds = 5;
            _retryAt = null;
            RefreshCalendarDays();
            NotifyDerived();
            PersistCache();
        }
        catch (Exception)
        {
            Offline = true;
            ScheduleRetry();
        }
    }

    [RelayCommand]
    private async Task ToggleTimerAsync()
    {
        if (Timer is not null)
        {
            if (Timer.IsRunning)
            {
                await PauseTimerAsync();
            }
            else
            {
                await ResumeTimerAsync();
            }
        }
        else
        {
            await StartTimerAsync();
        }
    }

    private static bool IsLocalTimerId(string? id) =>
        id is not null && id.StartsWith("local-", StringComparison.Ordinal);

    private bool EffectiveItemBillable(string? itemId)
    {
        if (string.IsNullOrWhiteSpace(itemId)) return false;
        var byId = Items.ToDictionary(item => item.Id, StringComparer.Ordinal);
        var guard = 0;
        byId.TryGetValue(itemId, out var current);
        while (current is not null && guard < 100)
        {
            if (current.Billable is bool billable) return billable;
            current = current.ParentId is not null && byId.TryGetValue(current.ParentId, out var parent)
                ? parent
                : null;
            guard++;
        }
        return false;
    }

    private static bool IsConnectivityError(Exception error) =>
        error is not ApiException api || api.Status is null || api.Status >= 500;

    private static TimerDto? CloneTimer(TimerDto? timer) => timer is null
        ? null
        : new TimerDto
        {
            Id = timer.Id,
            ItemId = timer.ItemId,
            ItemName = timer.ItemName,
            ItemColor = timer.ItemColor,
            IsUnassigned = timer.IsUnassigned,
            Status = timer.Status,
            StartedAt = timer.StartedAt,
            AccumulatedSeconds = timer.AccumulatedSeconds,
            ElapsedSeconds = timer.ElapsedSeconds,
            Description = timer.Description,
            Source = timer.Source,
            Billable = timer.Billable,
            HourlyRateCents = timer.HourlyRateCents,
        };

    private void EnsureBaseline()
    {
        if (!_offlineState.BaselineKnown)
        {
            _offlineState.BaselineTimer = CloneTimer(Timer);
            _offlineState.BaselineKnown = true;
        }
    }

    private void SyncBaselineAfterSuccess(TimerDto? timer)
    {
        _offlineState.BaselineTimer = CloneTimer(timer);
        _offlineState.BaselineKnown = true;
        if (!_offlineState.Pending)
        {
            _offlineState.Completed.Clear();
        }
    }

    private void ApplyTimerSuccess(TimerDto? timer)
    {
        _offlineState.Pending = false;
        SetTimer(timer);
        _timerFetchedAt = DateTimeOffset.Now;
        SyncBaselineAfterSuccess(timer);
        Offline = false;
        LastSynced = DateTimeOffset.Now;
        _retrySeconds = 5;
        _retryAt = null;
        Message = null;
        PersistCache();
    }

    private void MarkOfflineTimerChange(string? message = null)
    {
        _timerMutationVersion++;
        _offlineState.Pending = true;
        Offline = true;
        Message = message ?? "Offline — the timer is saved on this PC and will sync when you reconnect.";
        ScheduleRetry();
        PersistCache();
        NotifyDerived();
    }

    private void StartTimerOffline()
    {
        var now = DateTimeOffset.Now;
        EnsureBaseline();
        var project = SelectedProject?.Item;
        var itemId = project?.Id ?? "";
        var unassigned = string.IsNullOrWhiteSpace(itemId);
        var local = new TimerDto
        {
            Id = $"local-{Guid.NewGuid()}",
            ItemId = itemId,
            ItemName = unassigned ? "No project" : project?.Name ?? "No project",
            ItemColor = project?.Color,
            IsUnassigned = unassigned,
            Status = "RUNNING",
            StartedAt = now,
            AccumulatedSeconds = 0,
            ElapsedSeconds = 0,
            Description = string.IsNullOrWhiteSpace(Description) ? null : Description.Trim(),
            Source = "TIMER",
            Billable = _pendingBillable ?? EffectiveItemBillable(itemId),
        };
        SetTimer(local);
        _timerFetchedAt = now;
        MarkOfflineTimerChange("Offline — timer started on this PC. It will sync when you reconnect.");
    }

    private void InsertLocalSession(SessionDto session)
    {
        var index = 0;
        while (index < Sessions.Count && Sessions[index].StartTime <= session.StartTime)
        {
            index++;
        }
        Sessions.Insert(index, session);
        index = 0;
        while (index < CalendarSessions.Count && CalendarSessions[index].StartTime <= session.StartTime)
        {
            index++;
        }
        CalendarSessions.Insert(index, session);
    }

    public async Task StartTimerAsync()
    {
        if (_reconcilingOffline)
        {
            return;
        }
        if (Pomodoro.IsActive)
        {
            Message = "End the Pomodoro before starting the regular timer.";
            return;
        }
        if (_api is null)
        {
            return;
        }
        if (Offline || _offlineState.Pending)
        {
            StartTimerOffline();
            return;
        }

        _timerMutationVersion++;
        var version = _timerMutationVersion;
        Loading = true;
        try
        {
            var startItemId = string.IsNullOrWhiteSpace(SelectedProject?.Item.Id) ? null : SelectedProject?.Item.Id;
            var payload = new Dictionary<string, object?>
            {
                ["itemId"] = startItemId,
                ["description"] = Description,
                ["billable"] = _pendingBillable ?? EffectiveItemBillable(startItemId),
            };
            var response = await _api.PostAsync<TimerResponse>("timer/start", payload);
            if (version != _timerMutationVersion)
            {
                return;
            }
            ApplyTimerSuccess(response.Timer);
        }
        catch (ApiException error) when (error.Status == 401)
        {
            SignOut();
        }
        catch (Exception error)
        {
            if (version != _timerMutationVersion)
            {
                return;
            }
            if (error is ApiException api && api.Status is >= 400 and < 500)
            {
                Message = api.Message ?? "Could not start the timer.";
            }
            else if (Timer is null)
            {
                StartTimerOffline();
            }
        }
        finally
        {
            Loading = false;
        }
    }

    public async Task PauseTimerAsync()
    {
        if (_reconcilingOffline)
        {
            return;
        }
        if (_api is null || Timer is null)
        {
            return;
        }

        var current = Timer;
        if (!current.IsRunning)
        {
            return;
        }
        var now = DateTimeOffset.Now;
        var elapsed = ElapsedSeconds();
        var previousPending = _offlineState.Pending;
        var paused = CloneTimer(current)!;
        paused.Status = "PAUSED";
        paused.AccumulatedSeconds = elapsed;
        paused.ElapsedSeconds = elapsed;
        paused.StartedAt = now;
        EnsureBaseline();
        _offlineState.Pending = true;
        _timerMutationVersion++;
        var version = _timerMutationVersion;
        SetTimer(paused);
        _timerFetchedAt = now;
        PersistCache();
        if (Offline || previousPending)
        {
            Offline = true;
            Message = "Offline — timer paused and saved on this PC. It will sync when you reconnect.";
            ScheduleRetry();
            NotifyDerived();
            PersistCache();
            return;
        }
        try
        {
            var response = await _api.PostAsync<TimerResponse>("timer/pause");
            if (version != _timerMutationVersion)
            {
                return;
            }
            ApplyTimerSuccess(response.Timer);
        }
        catch (ApiException error) when (error.Status == 401)
        {
            SignOut();
        }
        catch (Exception error)
        {
            if (version != _timerMutationVersion)
            {
                return;
            }
            if (!IsConnectivityError(error))
            {
                _offlineState.Pending = previousPending;
                _timerMutationVersion++;
                SetTimer(current);
                _timerFetchedAt = now;
                PersistCache();
                Message = (error as ApiException)?.Message ?? "Could not pause the timer.";
            }
            else
            {
                Offline = true;
                Message = "Offline — timer paused and saved on this PC. It will sync when you reconnect.";
                ScheduleRetry();
                NotifyDerived();
                PersistCache();
            }
        }
    }

    public async Task ResumeTimerAsync()
    {
        if (_reconcilingOffline)
        {
            return;
        }
        if (Pomodoro.IsActive)
        {
            Message = "End the Pomodoro before resuming the regular timer.";
            return;
        }
        if (_api is null || Timer is null)
        {
            return;
        }

        var current = Timer;
        if (current.IsRunning)
        {
            return;
        }
        var now = DateTimeOffset.Now;
        var previousPending = _offlineState.Pending;
        var resumed = CloneTimer(current)!;
        resumed.Status = "RUNNING";
        resumed.StartedAt = now;
        EnsureBaseline();
        _offlineState.Pending = true;
        _timerMutationVersion++;
        var version = _timerMutationVersion;
        SetTimer(resumed);
        _timerFetchedAt = now;
        PersistCache();
        if (Offline || previousPending)
        {
            Offline = true;
            Message = "Offline — timer resumed and saved on this PC. It will sync when you reconnect.";
            ScheduleRetry();
            NotifyDerived();
            PersistCache();
            return;
        }
        try
        {
            var response = await _api.PostAsync<TimerResponse>("timer/resume");
            if (version != _timerMutationVersion)
            {
                return;
            }
            ApplyTimerSuccess(response.Timer);
        }
        catch (ApiException error) when (error.Status == 401)
        {
            SignOut();
        }
        catch (Exception error)
        {
            if (version != _timerMutationVersion)
            {
                return;
            }
            if (!IsConnectivityError(error))
            {
                _offlineState.Pending = previousPending;
                _timerMutationVersion++;
                SetTimer(current);
                _timerFetchedAt = now;
                PersistCache();
                Message = (error as ApiException)?.Message ?? "Could not resume the timer.";
            }
            else
            {
                Offline = true;
                Message = "Offline — timer resumed and saved on this PC. It will sync when you reconnect.";
                ScheduleRetry();
                NotifyDerived();
                PersistCache();
            }
        }
    }

    [RelayCommand]
    private async Task StopTimerAsync()
    {
        if (_reconcilingOffline)
        {
            return;
        }
        if (Pomodoro.IsActive)
        {
            Pomodoro.End();
            return;
        }
        if (_api is null || Timer is null)
        {
            return;
        }

        var current = Timer;
        var wasOffline = Offline || _offlineState.Pending;
        var now = DateTimeOffset.Now;
        var elapsed = Math.Max(0, ElapsedSeconds());
        var duration = Math.Clamp(elapsed, 1, 86_400);
        var local = IsLocalTimerId(current.Id);
        EnsureBaseline();
        _offlineState.Pending = true;
        _timerMutationVersion++;
        var itemId = current.IsUnassigned || string.IsNullOrWhiteSpace(current.ItemId) ? null : current.ItemId;
        var description = current.Description ?? "";
        var session = new SessionDto
        {
            Id = $"local-{Guid.NewGuid()}",
            ItemId = itemId ?? "",
            ItemName = current.ItemName,
            ItemColor = current.ItemColor,
            StartTime = now.AddSeconds(-duration),
            EndTime = now,
            DurationSeconds = duration,
            Description = string.IsNullOrWhiteSpace(description) ? null : description,
            Source = current.Source,
        };
        _offlineState.Completed.Add(new OfflineSessionDraft
        {
            ItemId = itemId,
            ItemName = current.ItemName,
            ItemColor = current.ItemColor,
            Description = description,
            StartTime = session.StartTime,
            EndTime = session.EndTime,
            DurationSeconds = duration,
            FromBaselineTimer = !local,
            BaselineTimerId = local ? null : current.Id,
            Billable = current.Billable,
        });
        InsertLocalSession(session);
        SetTimer(null);
        _timerFetchedAt = now;
        PersistCache();
        RefreshCalendarDays();
        NotifyDerived();
        if (wasOffline)
        {
            Offline = true;
            Message = "Offline — timer stopped and saved on this PC. It will sync when you reconnect.";
            ScheduleRetry();
            PersistCache();
            return;
        }
        await BootstrapAsync();
        if (!Offline)
        {
            Message = "Timer stopped and saved.";
        }
    }

    public async Task ChangeTimerItemAsync(string? itemId)
    {
        if (_reconcilingOffline)
        {
            return;
        }
        if (_api is null || Timer is null)
        {
            return;
        }

        var current = Timer;
        var resolvedId = itemId ?? "";
        var option = ProjectOptions.FirstOrDefault(entry => entry.Item.Id == resolvedId);
        var updated = CloneTimer(current)!;
        updated.ItemId = resolvedId;
        updated.ItemName = string.IsNullOrWhiteSpace(resolvedId) ? "No project" : option?.Item.Name ?? "Project";
        updated.ItemColor = option?.Item.Color;
        updated.IsUnassigned = string.IsNullOrWhiteSpace(resolvedId);
        updated.Billable = EffectiveItemBillable(string.IsNullOrWhiteSpace(resolvedId) ? null : resolvedId);

        var offline = current.Id.StartsWith("local-", StringComparison.Ordinal) || Offline || _offlineState.Pending;
        EnsureBaseline();
        _offlineState.Pending = true;
        _timerMutationVersion++;
        var version = _timerMutationVersion;
        SetTimer(updated);
        PersistCache();
        if (offline)
        {
            Offline = true;
            Message = "Offline — project saved on this PC. It will sync when you reconnect.";
            ScheduleRetry();
            NotifyDerived();
            PersistCache();
            return;
        }
        try
        {
            var payload = new Dictionary<string, object?>
            {
                ["itemId"] = string.IsNullOrWhiteSpace(resolvedId) ? null : resolvedId,
            };
            var response = await _api.PatchAsync<TimerResponse>("timer", payload);
            if (version != _timerMutationVersion)
            {
                return;
            }
            ApplyTimerSuccess(response.Timer);
        }
        catch (ApiException error) when (error.Status == 401)
        {
            SignOut();
        }
        catch (Exception error)
        {
            if (version != _timerMutationVersion)
            {
                return;
            }
            if (!IsConnectivityError(error))
            {
                _offlineState.Pending = false;
                _timerMutationVersion++;
                SetTimer(current);
                PersistCache();
                Message = (error as ApiException)?.Message ?? "Could not change the project.";
            }
            else
            {
                Offline = true;
                Message = "Offline — project saved on this PC. It will sync when you reconnect.";
                ScheduleRetry();
                NotifyDerived();
                PersistCache();
            }
        }
    }

    [RelayCommand]
    private async Task ToggleBillableAsync()
    {
        if (_reconcilingOffline || Pomodoro.IsActive)
        {
            return;
        }
        if (Timer is null)
        {
            var pendingItemId = string.IsNullOrWhiteSpace(SelectedProject?.Item.Id) ? null : SelectedProject.Item.Id;
            var currentPending = _pendingBillable ?? EffectiveItemBillable(pendingItemId);
            _pendingBillable = !currentPending;
            OnPropertyChanged(nameof(CurrentBillable));
            OnPropertyChanged(nameof(BillableButtonLabel));
            return;
        }
        if (_api is null)
        {
            return;
        }
        var current = Timer;
        var updated = CloneTimer(current)!;
        updated.Billable = !current.Billable;
        var offline = IsLocalTimerId(current.Id) || Offline || _offlineState.Pending;
        EnsureBaseline();
        _offlineState.Pending = true;
        _timerMutationVersion++;
        var version = _timerMutationVersion;
        SetTimer(updated);
        PersistCache();
        if (offline)
        {
            Offline = true;
            Message = "Offline — billing saved on this PC. It will sync when you reconnect.";
            ScheduleRetry();
            NotifyDerived();
            PersistCache();
            return;
        }
        try
        {
            var response = await _api.PatchAsync<TimerResponse>("timer", new { billable = updated.Billable });
            if (version != _timerMutationVersion)
            {
                return;
            }
            ApplyTimerSuccess(response.Timer);
        }
        catch (ApiException error) when (error.Status == 401)
        {
            SignOut();
        }
        catch (Exception error)
        {
            if (version != _timerMutationVersion)
            {
                return;
            }
            if (!IsConnectivityError(error))
            {
                _offlineState.Pending = false;
                _timerMutationVersion++;
                SetTimer(current);
                PersistCache();
                Message = (error as ApiException)?.Message ?? "Could not update billing.";
            }
            else
            {
                Offline = true;
                Message = "Offline — billing saved on this PC. It will sync when you reconnect.";
                ScheduleRetry();
                NotifyDerived();
                PersistCache();
            }
        }
    }

    [RelayCommand]
    private async Task SaveDescriptionAsync()
    {
        if (_reconcilingOffline)
        {
            return;
        }
        if (_api is null || Timer is null)
        {
            return;
        }
        var current = Timer;
        var trimmed = Description.Trim();
        var description = trimmed.Length > 280 ? trimmed[..280] : trimmed;
        if (string.Equals((current.Description ?? "").Trim(), description, StringComparison.Ordinal))
        {
            return;
        }
        var updated = CloneTimer(current)!;
        updated.Description = string.IsNullOrEmpty(description) ? null : description;
        var local = IsLocalTimerId(current.Id);
        var offline = local || Offline || _offlineState.Pending;
        EnsureBaseline();
        _offlineState.Pending = true;
        _timerMutationVersion++;
        var version = _timerMutationVersion;
        SetTimer(updated);
        PersistCache();
        if (offline)
        {
            Offline = true;
            Message = "Offline — note saved on this PC. It will sync when you reconnect.";
            ScheduleRetry();
            NotifyDerived();
            PersistCache();
            return;
        }
        try
        {
            var response = await _api.PatchAsync<TimerResponse>("timer", new { description });
            if (version != _timerMutationVersion)
            {
                return;
            }
            ApplyTimerSuccess(response.Timer);
        }
        catch (ApiException error) when (error.Status == 401)
        {
            SignOut();
        }
        catch (Exception error)
        {
            if (version != _timerMutationVersion)
            {
                return;
            }
            if (!IsConnectivityError(error))
            {
                _offlineState.Pending = false;
                _timerMutationVersion++;
                SetTimer(current);
                PersistCache();
                Message = (error as ApiException)?.Message ?? "Could not save the description.";
            }
            else
            {
                Offline = true;
                Message = "Offline — note saved on this PC. It will sync when you reconnect.";
                ScheduleRetry();
                NotifyDerived();
                PersistCache();
            }
        }
    }

    public async Task SavePomodoroAsync(DateTimeOffset start, DateTimeOffset end, string? note, string? itemId)
    {
        if (_api is null)
        {
            return;
        }
        try
        {
            await _api.PostAsync<SessionWriteResponse>("pomodoro/sessions", new
            {
                itemId,
                startTime = start.ToUniversalTime().ToString("O"),
                endTime = end.ToUniversalTime().ToString("O"),
                description = note,
            });
            await LoadCalendarAsync();
        }
        catch (Exception)
        {
            Message = "Could not save the focus block.";
        }
    }

    public async Task<bool> SaveSessionAsync(string? id, string? itemId, DateTimeOffset start, DateTimeOffset end, string description)
    {
        if (_api is null)
        {
            return false;
        }
        if (Offline || _offlineState.Pending)
        {
            Message = "Reconnect to edit the day.";
            return false;
        }
        if (end <= start)
        {
            Message = "The end time must be after the start time.";
            return false;
        }

        try
        {
            var payload = new Dictionary<string, object?>
            {
                ["itemId"] = string.IsNullOrWhiteSpace(itemId) ? null : itemId,
                ["startTime"] = start.ToUniversalTime().ToString("O"),
                ["endTime"] = end.ToUniversalTime().ToString("O"),
                ["description"] = description,
            };
            if (string.IsNullOrWhiteSpace(id))
            {
                await _api.PostAsync<SessionWriteResponse>("sessions", payload);
            }
            else
            {
                await _api.PatchAsync<SessionWriteResponse>($"sessions/{id}", payload);
            }
            await LoadCalendarAsync();
            return true;
        }
        catch (Exception error)
        {
            Message = error.Message;
            return false;
        }
    }

    public async Task<bool> DeleteSessionAsync(string id)
    {
        if (_api is null)
        {
            return false;
        }
        if (Offline || _offlineState.Pending)
        {
            Message = "Reconnect to edit the day.";
            return false;
        }
        try
        {
            await _api.DeleteAsync<SimpleOk>($"sessions/{id}");
            await LoadCalendarAsync();
            return true;
        }
        catch (Exception error)
        {
            Message = error.Message;
            return false;
        }
    }

    public async Task ResizeSessionAsync(SessionDto session, DateTimeOffset newEnd)
    {
        await SaveSessionAsync(
            session.Id,
            session.ItemId,
            session.StartTime,
            newEnd,
            session.Description ?? "");
    }

    [RelayCommand]
    private async Task SignInAsync()
    {
        Loading = true;
        Message = null;
        try
        {
            var token = await _auth.ConnectAsync();
            _tokens.Save(token);
            _api = new ApiClient(token);
            SignedIn = true;
            await BootstrapAsync();
        }
        catch (AuthException error)
        {
            Message = error.Message;
        }
        catch (Exception error)
        {
            Message = error.Message;
        }
        finally
        {
            Loading = false;
        }
    }

    [RelayCommand]
    private void SignOut()
    {
        if (_api is not null)
        {
            _ = _api.PostAsync<SimpleOk>("devices/revoke");
        }
        _tokens.Delete();
        CacheStore.Clear();
        _offlineState = new OfflineTimerState();
        _reconcilingOffline = false;
        _timerFetchedAt = DateTimeOffset.Now;
        _timerSyncFailures = 0;
        _api = null;
        Me = null;
        Items.Clear();
        ProjectOptions.Clear();
        Sessions.Clear();
        CalendarSessions.Clear();
        RecentSessions.Clear();
        Timer = null;
        SignedIn = false;
        Offline = false;
        LastSynced = null;
        Message = null;
        Pomodoro.Reset();
        SelectedProject = null;
        SelectedPomodoroProject = null;
        NotifyDerived();
    }

    [RelayCommand]
    private void ShowTimer() => Section = AppSection.Timer;

    [RelayCommand]
    private void ShowCalendar() => Section = AppSection.Calendar;

    [RelayCommand]
    private async Task MoveCalendarAsync(string days)
    {
        if (int.TryParse(days, out var amount))
        {
            SelectedDate = StartOfDay(SelectedDate.AddDays(amount));
            _followsToday = IsSelectedToday();
            await LoadCalendarAsync();
        }
    }

    [RelayCommand]
    private async Task GoTodayAsync()
    {
        SelectedDate = StartOfDay(DateTimeOffset.Now);
        _followsToday = true;
        await LoadCalendarAsync();
    }

    [RelayCommand]
    private async Task RefreshAsync()
    {
        await BootstrapAsync();
    }

    [RelayCommand]
    private void OpenWeb(string path)
    {
        var url = $"{ApiClient.BaseUri.ToString().TrimEnd('/')}/{path.TrimStart('/')}";
        Process.Start(new ProcessStartInfo(url) { UseShellExecute = true });
    }

    [RelayCommand]
    private void StartPomodoro()
    {
        if (!IsPro)
        {
            Message = "Pomodoro is a Pro feature. Upgrade on the web to use it.";
            return;
        }
        if (Timer is not null)
        {
            Message = "A regular timer is running. Stop it first so time isn’t counted twice.";
            return;
        }
        if (Pomodoro.IsActive)
        {
            Pomodoro.Resume();
        }
        else
        {
            Pomodoro.Start();
        }
        UpdateTrayStatus();
    }

    [RelayCommand]
    private void PomodoroPrimary()
    {
        if (Pomodoro.Running)
        {
            Pomodoro.Pause();
        }
        else
        {
            StartPomodoro();
        }
    }

    [RelayCommand]
    private void PausePomodoro() => Pomodoro.Pause();

    [RelayCommand]
    private void ResumePomodoro() => Pomodoro.Resume();

    [RelayCommand]
    private void SkipPomodoro() => Pomodoro.Skip();

    [RelayCommand]
    private void EndPomodoro() => Pomodoro.End();

    public void TogglePomodoro()
    {
        if (Pomodoro.Running)
        {
            Pomodoro.Pause();
        }
        else
        {
            StartPomodoro();
        }
    }

    private async Task MutateAsync(Func<Task> operation)
    {
        _timerMutationVersion++;
        Loading = true;
        try
        {
            await operation();
            Offline = false;
            LastSynced = DateTimeOffset.Now;
            Message = null;
            NotifyDerived();
            PersistCache();
        }
        catch (Exception error)
        {
            Message = error.Message;
            Offline = true;
            ScheduleRetry();
        }
        finally
        {
            Loading = false;
            _timerMutationVersion++;
        }
    }

    private void UiTick()
    {
        Clock = Timer is not null ? FormatClock(ElapsedSeconds()) : "00:00:00";
        ElapsedNow = ElapsedSeconds();
        OnPropertyChanged(nameof(PrimaryActionLabel));
        OnPropertyChanged(nameof(CycleProgress));
        OnPropertyChanged(nameof(CycleLabel));
        OnPropertyChanged(nameof(TodayTotalSeconds));
        OnPropertyChanged(nameof(TodayTotalLabel));
        UpdateTrayStatus();
        CheckDayChange();
        CheckTimerReminder();
    }

    private void CheckTimerReminder()
    {
        if (!TimerReminderEnabled || Timer is not { IsRunning: true } running)
        {
            return;
        }

        var thresholdSeconds = Math.Max(1, TimerReminderMinutes) * 60;
        var elapsed = ElapsedSeconds();
        if (elapsed < thresholdSeconds)
        {
            return;
        }

        var repeatSeconds = Math.Max(0, TimerReminderRepeatMinutes) * 60;
        var slot = repeatSeconds > 0
            ? thresholdSeconds + (elapsed - thresholdSeconds) / repeatSeconds * repeatSeconds
            : thresholdSeconds;

        // The server creates a new TimerState row for each session, so the timer
        // id is stable across pause/resume and unique per session.
        var sessionKey = running.Id;
        if (!string.Equals(_reminderSessionKey, sessionKey, StringComparison.Ordinal))
        {
            _reminderSessionKey = sessionKey;
            _reminderLastSlotSeconds = 0;
        }

        if (slot <= _reminderLastSlotSeconds)
        {
            return;
        }

        _reminderLastSlotSeconds = slot;
        TimerReminderStore.Save(new TimerReminderState
        {
            SessionKey = sessionKey,
            LastSlotSeconds = slot,
        });

        PlayReminderSound();

        var itemName = running.IsUnassigned || string.IsNullOrWhiteSpace(running.ItemName)
            ? "Your timer"
            : running.ItemName;
        Notifications.Show(
            "Timer still running",
            $"{itemName} has been running for {FormatDuration(elapsed)}. Stop it or keep going?",
            "⏱",
            "Stop timer",
            () => StopTimerCommand.Execute(null));
    }

    private static void PlayReminderSound()
    {
        try
        {
            if (OperatingSystem.IsWindows())
            {
                Console.Beep(880, 150);
                Console.Beep(660, 150);
            }
        }
        catch (Exception)
        {
            // Audio is a nice-to-have; never let it break the reminder.
        }
    }

    private static bool SameTimerState(TimerDto? a, TimerDto? b)
    {
        if (a is null || b is null)
        {
            return a is null && b is null;
        }

        return a.Id == b.Id
            && a.ItemId == b.ItemId
            && a.ItemName == b.ItemName
            && a.ItemColor == b.ItemColor
            && a.IsUnassigned == b.IsUnassigned
            && a.Status == b.Status
            && a.StartedAt == b.StartedAt
            && a.AccumulatedSeconds == b.AccumulatedSeconds
            && a.Description == b.Description
            && a.Source == b.Source
            && a.Billable == b.Billable;
    }

    public async Task RefreshOnOpenAsync()
    {
        if (_api is null || !SignedIn || _syncInFlight)
        {
            return;
        }
        await SyncTickAsync();
    }

    private async Task RetryOfflineTickAsync()
    {
        if (_api is null || !SignedIn || _syncInFlight)
        {
            return;
        }
        if (!(Offline || _offlineState.Pending))
        {
            return;
        }
        if (_retryAt is not null && DateTimeOffset.Now < _retryAt)
        {
            return;
        }
        await BootstrapAsync();
    }

    private async Task SyncTickAsync()
    {
        if (_api is null || !SignedIn || _syncInFlight)
        {
            return;
        }

        _syncInFlight = true;
        try
        {
            if (Offline || _offlineState.Pending)
            {
                if (_retryAt is null || DateTimeOffset.Now >= _retryAt)
                {
                    await BootstrapAsync();
                }
                return;
            }

            var version = _timerMutationVersion;
            try
            {
                var response = await _api.GetAsync<TimerResponse>("timer");
                if (version != _timerMutationVersion)
                {
                    return;
                }

                var previous = Timer;
                var next = response.Timer;
                Offline = false;
                _timerSyncFailures = 0;
                LastSynced = DateTimeOffset.Now;
                if (!SameTimerState(previous, next))
                {
                    SetTimer(next);
                    PersistCache();
                    if (previous is not null && next?.Id != previous.Id)
                    {
                        await LoadCalendarAsync();
                    }
                }
            }
            catch (ApiException error) when (error.Status == 401)
            {
                SignOut();
            }
            catch (Exception)
            {
                if (version == _timerMutationVersion)
                {
                    _timerSyncFailures++;
                    if (_timerSyncFailures >= 2)
                    {
                        Offline = true;
                        ScheduleRetry();
                    }
                }
            }
        }
        finally
        {
            _syncInFlight = false;
        }
    }

    /// <summary>
    /// Reconciles timer work done while offline with the server.
    /// - Standalone offline sessions are uploaded first.
    /// - A baseline timer stopped offline is slid to its local elapsed time and stopped.
    /// - A timer started offline becomes the active timer.
    /// - If another device replaced or stopped the baseline timer, the server state wins and
    ///   the conflict is reported to the user.
    /// </summary>
    private async Task<bool> ReconcileOfflineTimerAsync(ApiClient api)
    {
        var conflict = false;

        while (_offlineState.Completed.Count > 0)
        {
            var draft = _offlineState.Completed[0];
            try
            {
                if (draft.FromBaselineTimer)
                {
                    var current = (await api.GetAsync<TimerResponse>("timer")).Timer;
                    if (current is not null
                        && !string.IsNullOrWhiteSpace(draft.BaselineTimerId)
                        && string.Equals(current.Id, draft.BaselineTimerId, StringComparison.Ordinal))
                    {
                        var payload = new Dictionary<string, object?>
                        {
                            ["itemId"] = string.IsNullOrWhiteSpace(draft.ItemId) ? null : draft.ItemId,
                            ["description"] = draft.Description,
                            ["elapsedSeconds"] = Math.Clamp(draft.DurationSeconds, 0, 86_400),
                            ["billable"] = draft.Billable ?? false,
                        };
                        await api.PatchAsync<TimerResponse>("timer", payload);
                        await api.PostAsync<StopResponse>("timer/stop");
                    }
                    else
                    {
                        // Another device already finalized the baseline timer.
                        conflict = true;
                    }
                }
                else
                {
                    var payload = new Dictionary<string, object?>
                    {
                        ["itemId"] = string.IsNullOrWhiteSpace(draft.ItemId) ? null : draft.ItemId,
                        ["startTime"] = draft.StartTime.ToUniversalTime().ToString("O"),
                        ["endTime"] = draft.EndTime.ToUniversalTime().ToString("O"),
                        ["description"] = draft.Description,
                        ["billable"] = draft.Billable ?? false,
                    };
                    await api.PostAsync<SessionWriteResponse>("sessions", payload);
                }
            }
            catch (Exception error) when (IsNonAuthApiError(error))
            {
                // Invalid or stale offline draft: drop it rather than blocking sync forever.
                conflict = true;
            }
            catch (ApiException error) when (error.Status == 401)
            {
                throw;
            }
            _offlineState.Completed.RemoveAt(0);
            PersistCache();
        }

        var serverNow = (await api.GetAsync<TimerResponse>("timer")).Timer;
        var local = Timer;
        if (local is not null)
        {
            if (IsLocalTimerId(local.Id))
            {
                if (serverNow is not null)
                {
                    conflict = true;
                }
                var elapsed = local.IsRunning ? ElapsedSeconds() : local.ElapsedSeconds;
                var payload = new Dictionary<string, object?>
                {
                    ["itemId"] = local.IsUnassigned || string.IsNullOrWhiteSpace(local.ItemId) ? null : local.ItemId,
                    ["description"] = local.Description ?? "",
                    ["elapsedSeconds"] = Math.Clamp(elapsed, 0, 86_400),
                    ["billable"] = local.Billable,
                };
                TimerResponse response;
                try
                {
                    response = await api.PostAsync<TimerResponse>("timer/start", payload);
                }
                catch (Exception error) when (IsNonAuthApiError(error))
                {
                    // The chosen project may have been archived while offline.
                    conflict = true;
                    payload["itemId"] = null;
                    response = await api.PostAsync<TimerResponse>("timer/start", payload);
                }
                if (!local.IsRunning)
                {
                    response = await api.PostAsync<TimerResponse>("timer/pause");
                }
                SetTimer(response.Timer);
                _timerFetchedAt = DateTimeOffset.Now;
            }
            else if (serverNow is not null && string.Equals(serverNow.Id, local.Id, StringComparison.Ordinal))
            {
                var elapsed = local.IsRunning ? ElapsedSeconds() : local.ElapsedSeconds;
                var payload = new Dictionary<string, object?>
                {
                    ["itemId"] = local.IsUnassigned || string.IsNullOrWhiteSpace(local.ItemId) ? null : local.ItemId,
                    ["description"] = local.Description ?? "",
                    ["elapsedSeconds"] = Math.Clamp(elapsed, 0, 86_400),
                    ["billable"] = local.Billable,
                };
                try
                {
                    var response = await api.PatchAsync<TimerResponse>("timer", payload);
                    if (response.Timer is not null && response.Timer.IsRunning != local.IsRunning)
                    {
                        response = local.IsRunning
                            ? await api.PostAsync<TimerResponse>("timer/resume")
                            : await api.PostAsync<TimerResponse>("timer/pause");
                    }
                    SetTimer(response.Timer);
                    _timerFetchedAt = DateTimeOffset.Now;
                }
                catch (Exception error) when (IsNonAuthApiError(error))
                {
                    conflict = true;
                    var restored = await api.GetAsync<TimerResponse>("timer");
                    SetTimer(restored.Timer);
                    _timerFetchedAt = DateTimeOffset.Now;
                }
            }
            else
            {
                // Baseline timer was stopped or replaced on another device.
                conflict = true;
                SetTimer(serverNow);
                _timerFetchedAt = DateTimeOffset.Now;
            }
        }
        else
        {
            SetTimer(serverNow);
            _timerFetchedAt = DateTimeOffset.Now;
        }

        _offlineState.Pending = false;
        _offlineState.Completed.Clear();
        _offlineState.BaselineTimer = CloneTimer(Timer);
        _offlineState.BaselineKnown = true;
        foreach (var localSession in Sessions.Where(session => IsLocalTimerId(session.Id)).ToList())
        {
            Sessions.Remove(localSession);
        }
        foreach (var localSession in CalendarSessions.Where(session => IsLocalTimerId(session.Id)).ToList())
        {
            CalendarSessions.Remove(localSession);
        }
        PersistCache();
        return conflict;
    }

    private static bool IsNonAuthApiError(Exception error) =>
        error is ApiException { Status: int status } && status != 401 && status < 500;

    private int ElapsedSeconds()
    {
        if (Timer is null)
        {
            return 0;
        }
        if (Timer.IsRunning)
        {
            return Timer.ElapsedSeconds + Math.Max(0, (int)(DateTimeOffset.Now - _timerFetchedAt).TotalSeconds);
        }
        return Timer.ElapsedSeconds;
    }

    private void SetTimer(TimerDto? timer)
    {
        _pendingBillable = null;
        Timer = timer;
        _timerFetchedAt = DateTimeOffset.Now;
        if (timer is null)
        {
            _suppressProjectChange = true;
            SelectedProject = null;
            _suppressProjectChange = false;
            Description = "";
        }
        else
        {
            _suppressProjectChange = true;
            SelectedProject = ProjectOptions.FirstOrDefault(option =>
                    timer.IsUnassigned ? option.Item.Id == "" : option.Item.Id == timer.ItemId)
                ?? ProjectOptions.FirstOrDefault();
            _suppressProjectChange = false;
            Description = timer.Description ?? "";
        }
        NotifyDerived();
        UpdateTrayStatus();
    }

    private void SetItems(List<ItemDto> items)
    {
        Items.Clear();
        foreach (var item in items)
        {
            Items.Add(item);
        }

        ProjectOptions.Clear();
        ProjectOptions.Add(new ProjectOption(new ItemDto { Id = "", Name = "No project" }, 0, "No project"));
        var visible = items
            .Where(item => !item.IsSystem)
            .Where(item => item.ArchivedAt is null || item.ArchivedAt > DateTimeOffset.Now)
            .ToList();
        var byParent = visible
            .GroupBy(item => item.ParentId ?? "")
            .ToDictionary(group => group.Key, group => group.ToList());
        void Walk(string? parent, int depth)
        {
            if (!byParent.TryGetValue(parent ?? "", out var children))
            {
                return;
            }
            foreach (var item in children.OrderBy(item => item.SortOrder).ThenBy(item => item.Name))
            {
                ProjectOptions.Add(new ProjectOption(item, depth, item.Name));
                Walk(item.Id, depth + 1);
            }
        }
        Walk(null, 0);

        _suppressPomodoroProjectChange = true;
        SelectedPomodoroProject = ProjectOptions.FirstOrDefault(option => option.Item.Id == (Pomodoro.ItemId ?? ""))
            ?? ProjectOptions.FirstOrDefault();
        _suppressPomodoroProjectChange = false;
    }

    private void RefreshCalendarDays()
    {
        CalendarDays.Clear();
        var center = StartOfDay(SelectedDate);
        var count = Math.Min(7, Math.Max(3, VisibleDayCount));
        var half = count / 2;
        for (var offset = -half; offset <= half; offset++)
        {
            var date = center.AddDays(offset);
            var end = date.AddDays(1);
            var daySessions = CalendarSessions
                .Where(session => session.StartTime < end && session.EndTime > date)
                .OrderBy(session => session.StartTime)
                .ToList();
            var local = TimeZoneInfo.ConvertTime(date, Timezone);
            var isToday = DayKey(date) == DayKey(DateTimeOffset.Now);
            var totalSeconds = daySessions.Sum(session => session.DurationSeconds);
            var sessionCount = daySessions.Count;
            if (isToday)
            {
                if (Timer is not null)
                {
                    var start = Timer.StartedAt < date ? date : Timer.StartedAt;
                    totalSeconds += Math.Max(0, (int)(DateTimeOffset.Now - start).TotalSeconds);
                    sessionCount++;
                }
                if (Pomodoro.IsActive && Pomodoro.FocusElapsedSeconds > 0)
                {
                    totalSeconds += Pomodoro.FocusElapsedSeconds;
                    sessionCount++;
                }
            }
            CalendarDays.Add(new CalendarDayVm
            {
                Date = date,
                Weekday = local.ToString("ddd").ToUpperInvariant(),
                DayNumber = local.Day.ToString(),
                Month = local.ToString("MMM"),
                IsToday = isToday,
                TotalSeconds = totalSeconds,
                SessionCount = sessionCount,
                Sessions = new ObservableCollection<SessionDto>(daySessions),
            });
        }
        OnPropertyChanged(nameof(CalendarTitle));
        OnPropertyChanged(nameof(CalendarTotalLabel));
        OnPropertyChanged(nameof(CalendarSessionLabel));
    }

    private string CalendarTitleValue()
    {
        if (CalendarDays.Count == 0)
        {
            return "";
        }
        var first = TimeZoneInfo.ConvertTime(CalendarDays[0].Date, Timezone);
        var last = TimeZoneInfo.ConvertTime(CalendarDays[^1].Date, Timezone);
        return first.Month == last.Month
            ? $"{first:MMMM d}–{last.Day}, {last:yyyy}"
            : $"{first:MMM d} – {last:MMM d}, {last:yyyy}";
    }

    public void SetCalendarWidth(double width)
    {
        var available = Math.Max(0, width - 48 - 56);
        var count = Math.Min(7, Math.Max(3, (int)(available / 190)));
        if (count % 2 == 0)
        {
            count--;
        }
        if (count == VisibleDayCount)
        {
            return;
        }
        VisibleDayCount = count;
        RefreshCalendarDays();
    }

    private void NotifyDerived()
    {
        TimerItemName = Timer?.ItemName ?? "No project";
        TimerItemColor = Timer?.ItemColor;
        TimerStatus = Offline ? "Offline" : Timer is null ? "Ready" : Timer.IsRunning ? "Live" : "Paused";
        TimerStatusKind = Offline ? "offline" : Timer is null ? "idle" : Timer.IsRunning ? "live" : "paused";
        Clock = FormatClock(ElapsedSeconds());
        IsToday = IsSelectedToday();
        TodayDateLabel = FormatDate(SelectedDate);
        WindowTitle = FormatWindowTitle();
        TodayTitleValue();
        RecentSessions.Clear();
        foreach (var session in Sessions.OrderByDescending(session => session.EndTime).Take(3))
        {
            RecentSessions.Add(session);
        }
        TodayTotalSeconds = Sessions.Sum(session => session.DurationSeconds);
        if (IsToday && Timer is not null)
        {
            TodayTotalSeconds += ElapsedSeconds();
        }
        if (IsToday && Pomodoro.IsActive)
        {
            TodayTotalSeconds += Pomodoro.FocusElapsedSeconds;
        }
        TodaySessionCount = Sessions.Count + (Timer is not null && IsToday ? 1 : 0) + (Pomodoro.IsActive && IsToday ? 1 : 0);
        OnPropertyChanged(nameof(IsPro));
        OnPropertyChanged(nameof(IsFree));
        OnPropertyChanged(nameof(CanUsePomodoro));
        OnPropertyChanged(nameof(ShowPomodoroCard));
        OnPropertyChanged(nameof(PomodoroColor));
        OnPropertyChanged(nameof(TodayTitle));
        OnPropertyChanged(nameof(TodayTotalSeconds));
        OnPropertyChanged(nameof(TodayTotalLabel));
        OnPropertyChanged(nameof(TodaySessionCount));
        OnPropertyChanged(nameof(TodaySessionLabel));
        OnPropertyChanged(nameof(TodayTitle));
        OnPropertyChanged(nameof(CycleProgress));
        OnPropertyChanged(nameof(CycleLabel));
        OnPropertyChanged(nameof(SyncLabel));
        OnPropertyChanged(nameof(AccountInitials));
        OnPropertyChanged(nameof(PlanLabel));
        OnPropertyChanged(nameof(PrimaryActionLabel));
        OnPropertyChanged(nameof(PomodoroActionLabel));
        OnPropertyChanged(nameof(PomodoroSeconds));
        OnPropertyChanged(nameof(PomodoroStart));
        OnPropertyChanged(nameof(ShowStop));
        OnPropertyChanged(nameof(SelectedDayStart));
        OnPropertyChanged(nameof(AppTimezone));
        OnPropertyChanged(nameof(HasTimer));
        OnPropertyChanged(nameof(CurrentBillable));
        OnPropertyChanged(nameof(TimerBillable));
        OnPropertyChanged(nameof(BillableButtonLabel));
        UpdateTrayStatus();
    }

    private void TodayTitleValue()
    {
        OnPropertyChanged(nameof(TodayTitle));
    }

    private void UpdateTrayStatus()
    {
        TrayStatus = !SignedIn
            ? "Kairos · signed out"
            : Offline
                ? "Kairos · offline"
                : Pomodoro.IsActive
                    ? $"Kairos · {Pomodoro.PhaseLabel} {FormatMinutes(Pomodoro.Remaining)}"
                    : Timer is null
                        ? "Kairos · ready"
                        : Timer.IsRunning
                            ? $"Kairos · {Clock}"
                            : $"Kairos · paused {Clock}";
        OnPropertyChanged(nameof(TrayStatus));
    }

    private void CheckDayChange()
    {
        var key = DayKey(DateTimeOffset.Now);
        if (key == _lastDayKey)
        {
            return;
        }

        _lastDayKey = key;
        if (_followsToday)
        {
            SelectedDate = StartOfDay(DateTimeOffset.Now);
            _ = LoadCalendarAsync();
        }
        RefreshCalendarDays();
        NotifyDerived();
    }

    private bool IsSelectedToday() => DayKey(SelectedDate) == DayKey(DateTimeOffset.Now);

    private void ScheduleRetry()
    {
        _retryAt = DateTimeOffset.Now.AddSeconds(_retrySeconds);
        _retrySeconds = Math.Min(300, _retrySeconds * 2);
    }

    private void ApplyCache(CacheSnapshot cache)
    {
        Me = cache.Me;
        SetItems(cache.Items);
        SetTimer(cache.Timer);
        _timerFetchedAt = cache.TimerFetchedAt ?? cache.SavedAt;
        _offlineState = cache.OfflineTimer ?? new OfflineTimerState
        {
            BaselineTimer = CloneTimer(cache.Timer),
            BaselineKnown = true,
        };
        if (_offlineState.Pending)
        {
            _offlineState.BaselineKnown = true;
        }
        Sessions.Clear();
        foreach (var session in cache.Sessions)
        {
            Sessions.Add(session);
        }
        CalendarSessions.Clear();
        foreach (var session in cache.CalendarSessions)
        {
            CalendarSessions.Add(session);
        }
        if (DateTimeOffset.TryParse(cache.DayKey, out var date))
        {
            SelectedDate = StartOfDay(date);
        }
        LastSynced = cache.SavedAt;
        Offline = true;
        SignedIn = _api is not null || SignedIn;
        RefreshCalendarDays();
        NotifyDerived();
    }

    private void PersistCache()
    {
        CacheStore.Save(new CacheSnapshot
        {
            Me = Me,
            Items = Items.ToList(),
            Timer = Timer,
            TimerFetchedAt = _timerFetchedAt,
            OfflineTimer = _offlineState,
            DayKey = DayKey(SelectedDate),
            Sessions = Sessions.ToList(),
            CalendarSessions = CalendarSessions.ToList(),
            SavedAt = DateTimeOffset.Now,
        });
    }

    partial void OnSignedInChanged(bool value) => OnPropertyChanged(nameof(IsSignedOut));

    partial void OnSectionChanged(AppSection value)
    {
        OnPropertyChanged(nameof(IsTimerSection));
        OnPropertyChanged(nameof(IsCalendarSection));
    }

    partial void OnOfflineChanged(bool value)
    {
        OnPropertyChanged(nameof(SyncLabel));
        OnPropertyChanged(nameof(SyncDotBrush));
    }

    partial void OnTimerStatusKindChanged(string value) => OnPropertyChanged(nameof(StatusDotBrush));

    partial void OnMessageChanged(string? value)
    {
        if (_messageTimer is null)
        {
            return;
        }

        _messageTimer.Stop();
        if (!string.IsNullOrWhiteSpace(value) && !value.StartsWith("Offline", StringComparison.Ordinal))
        {
            _messageTimer.Start();
        }
    }

    partial void OnMeChanged(MeResponse? value) => ApplyReminderSettings(value?.User);

    partial void OnTimerReminderEnabledChanged(bool oldValue, bool newValue)
    {
        if (_suppressReminderSettings)
        {
            return;
        }

        _ = SaveReminderPreferenceAsync(
            new { timerReminderEnabled = newValue },
            () => TimerReminderEnabled = oldValue);
    }

    partial void OnTimerReminderMinutesChanged(int oldValue, int newValue)
    {
        if (_suppressReminderSettings)
        {
            return;
        }

        var normalized = NormalizeReminderMinutes(newValue);
        if (normalized != newValue)
        {
            SetReminderSetting(() => TimerReminderMinutes = normalized);
            return;
        }

        _ = SaveReminderPreferenceAsync(
            new { timerReminderMinutes = normalized },
            () => TimerReminderMinutes = oldValue);
    }

    partial void OnTimerReminderRepeatMinutesChanged(int oldValue, int newValue)
    {
        if (_suppressReminderSettings)
        {
            return;
        }

        var normalized = NormalizeReminderRepeatMinutes(newValue);
        if (normalized != newValue)
        {
            SetReminderSetting(() => TimerReminderRepeatMinutes = normalized);
            return;
        }

        _ = SaveReminderPreferenceAsync(
            new { timerReminderRepeatMinutes = normalized },
            () => TimerReminderRepeatMinutes = oldValue);
    }

    private void ApplyReminderSettings(UserDto? user)
    {
        _suppressReminderSettings = true;
        try
        {
            TimerReminderEnabled = user?.TimerReminderEnabled ?? true;
            TimerReminderMinutes = NormalizeReminderMinutes(
                user?.TimerReminderMinutes ?? DefaultTimerReminderMinutes);
            TimerReminderRepeatMinutes = NormalizeReminderRepeatMinutes(
                user?.TimerReminderRepeatMinutes ?? DefaultTimerReminderRepeatMinutes);
        }
        finally
        {
            _suppressReminderSettings = false;
        }
    }

    private async Task SaveReminderPreferenceAsync(object payload, Action revert)
    {
        if (_api is null)
        {
            return;
        }

        try
        {
            await _api.PatchAsync<SimpleOk>("preferences", payload);
            if (Me?.User is { } user)
            {
                user.TimerReminderEnabled = TimerReminderEnabled;
                user.TimerReminderMinutes = TimerReminderMinutes;
                user.TimerReminderRepeatMinutes = TimerReminderRepeatMinutes;
            }
            _reminderSessionKey = null;
            _reminderLastSlotSeconds = 0;
            TimerReminderStore.Save(new TimerReminderState());
            Offline = false;
            PersistCache();
        }
        catch (Exception)
        {
            SetReminderSetting(revert);
            Message = "Could not save the timer reminder setting.";
        }
    }

    private void SetReminderSetting(Action update)
    {
        _suppressReminderSettings = true;
        try
        {
            update();
        }
        finally
        {
            _suppressReminderSettings = false;
        }
    }

    private static int NormalizeReminderMinutes(int value) =>
        value is 60 or 90 or 120 or 180 or 240 or 480 ? value : DefaultTimerReminderMinutes;

    private static int NormalizeReminderRepeatMinutes(int value) =>
        value is 0 or 15 or 30 or 60 or 120 ? value : DefaultTimerReminderRepeatMinutes;

    partial void OnLaunchAtLoginChanged(bool value) => StartupService.Set(value);

    private static string Initials(string? name)
    {
        if (string.IsNullOrWhiteSpace(name))
        {
            return "K";
        }

        var parts = name.Split(' ', StringSplitOptions.RemoveEmptyEntries).Take(2);
        return string.Concat(parts.Select(part => char.ToUpperInvariant(part[0])));
    }

    private TimeZoneInfo Timezone
    {
        get
        {
            var id = Me?.User.Timezone;
            if (string.IsNullOrWhiteSpace(id))
            {
                return TimeZoneInfo.Local;
            }
            try
            {
                return TimeZoneInfo.FindSystemTimeZoneById(id);
            }
            catch (TimeZoneNotFoundException)
            {
                return TimeZoneInfo.Local;
            }
            catch (InvalidTimeZoneException)
            {
                return TimeZoneInfo.Local;
            }
        }
    }

    private DateTimeOffset StartOfDay(DateTimeOffset date)
    {
        var local = TimeZoneInfo.ConvertTime(date, Timezone);
        var start = new DateTime(local.Year, local.Month, local.Day, 0, 0, 0, DateTimeKind.Unspecified);
        return new DateTimeOffset(start, Timezone.GetUtcOffset(start));
    }

    private string DayKey(DateTimeOffset date)
    {
        var local = TimeZoneInfo.ConvertTime(date, Timezone);
        return local.ToString("yyyy-MM-dd");
    }

    private string FormatDate(DateTimeOffset date)
    {
        return TimeZoneInfo.ConvertTime(date, Timezone).ToString("MMM d");
    }

    private string FormatWindowTitle()
    {
        var center = StartOfDay(SelectedDate);
        var first = center.AddDays(-3);
        var last = center.AddDays(3);
        var firstLocal = TimeZoneInfo.ConvertTime(first, Timezone);
        var lastLocal = TimeZoneInfo.ConvertTime(last, Timezone);
        return firstLocal.Month == lastLocal.Month
            ? $"{firstLocal:MMMM d}–{lastLocal:d}, {lastLocal:yyyy}"
            : $"{firstLocal:MMM d} – {lastLocal:MMM d}, {lastLocal:yyyy}";
    }

    private static string FormatClock(int seconds)
    {
        var total = Math.Max(0, seconds);
        return $"{total / 3600:00}:{total % 3600 / 60:00}:{total % 60:00}";
    }

    public static string FormatMinutes(int seconds)
    {
        var total = Math.Max(0, seconds);
        return $"{total / 60:00}:{total % 60:00}";
    }

    public static string FormatDuration(int seconds)
    {
        var total = Math.Max(0, seconds);
        if (total < 60)
        {
            return $"{total}s";
        }
        var hours = total / 3600;
        var minutes = total % 3600 / 60;
        return hours > 0 ? (minutes > 0 ? $"{hours}h {minutes}m" : $"{hours}h") : $"{minutes}m";
    }
}

/// <summary>
/// Thin wrapper so token storage can be swapped or mocked without changing the view model.
/// </summary>
public sealed class TokenStoreService
{
    public string? Load() => TokenStore.Load();
    public void Save(string token) => TokenStore.Save(token);
    public void Delete() => TokenStore.Delete();
}


public sealed class CalendarDayVm
{
    public DateTimeOffset Date { get; init; }
    public string Weekday { get; init; } = "";
    public string DayNumber { get; init; } = "";
    public string Month { get; init; } = "";
    public bool IsToday { get; init; }
    public int TotalSeconds { get; init; }
    public int SessionCount { get; init; }
    public ObservableCollection<SessionDto> Sessions { get; init; } = [];
    public string TotalLabel => MainViewModel.FormatDuration(TotalSeconds);
    public string CountLabel => SessionCount == 1 ? "1 session" : $"{SessionCount} sessions";
}
