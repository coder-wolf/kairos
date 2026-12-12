package live.kairos.android.data

import java.time.Instant
import java.time.LocalDate
import java.time.LocalTime
import java.time.ZoneId
import java.time.ZonedDateTime
import java.time.format.DateTimeFormatter
import java.util.Locale

private val timeFormatter = DateTimeFormatter.ofPattern("h:mm a", Locale.US)
private val dateFormatter = DateTimeFormatter.ofPattern("EEE, MMM d", Locale.US)
private val shortDateFormatter = DateTimeFormatter.ofPattern("MMM d", Locale.US)
private val weekdayFormatter = DateTimeFormatter.ofPattern("EEE", Locale.US)
private val monthFormatter = DateTimeFormatter.ofPattern("MMMM yyyy", Locale.US)

fun zoneOf(user: UserDto?): ZoneId =
    runCatching { ZoneId.of(user?.timezone ?: "UTC") }.getOrDefault(ZoneId.systemDefault())

fun instantOf(value: String): Instant = runCatching { Instant.parse(value) }.getOrElse { Instant.now() }

fun formatClock(seconds: Long): String {
    val total = seconds.coerceAtLeast(0)
    val h = total / 3600
    val m = (total % 3600) / 60
    val s = total % 60
    return "%02d:%02d:%02d".format(h, m, s)
}

fun formatMinutes(seconds: Long): String {
    val total = seconds.coerceAtLeast(0)
    return "%02d:%02d".format(total / 60, total % 60)
}

fun formatDialClock(seconds: Long): String {
    val total = seconds.coerceAtLeast(0)
    val h = total / 3600
    val m = (total % 3600) / 60
    val s = total % 60
    return if (h > 0) "%d:%02d:%02d".format(h, m, s) else "%02d:%02d".format(m, s)
}

fun formatDuration(seconds: Long): String {
    val total = seconds.coerceAtLeast(0)
    if (total < 60) return "${total}s"
    val h = total / 3600
    val m = (total % 3600) / 60
    return when {
        h > 0 && m > 0 -> "${h}h ${m}m"
        h > 0 -> "${h}h"
        else -> "${m}m"
    }
}

fun formatTime(value: String, zone: ZoneId): String =
    timeFormatter.format(instantOf(value).atZone(zone))

fun formatTime(value: Instant, zone: ZoneId): String = timeFormatter.format(value.atZone(zone))

fun formatDate(value: String, zone: ZoneId): String =
    dateFormatter.format(instantOf(value).atZone(zone))

fun formatShortDate(value: LocalDate): String = shortDateFormatter.format(value)

fun formatWeekday(value: LocalDate): String = weekdayFormatter.format(value)

fun formatMonth(value: LocalDate): String = monthFormatter.format(value)

fun todayIn(zone: ZoneId): LocalDate = LocalDate.now(zone)

fun dateKey(value: LocalDate): String = value.toString()

fun instantAt(date: LocalDate, time: LocalTime, zone: ZoneId): Instant =
    ZonedDateTime.of(date, time, zone).toInstant()

fun localDateOf(value: String, zone: ZoneId): LocalDate = instantOf(value).atZone(zone).toLocalDate()

fun localTimeOf(value: String, zone: ZoneId): LocalTime = instantOf(value).atZone(zone).toLocalTime()

fun weekStart(date: LocalDate, weekStartsOn: Int): LocalDate {
    val start = weekStartsOn.mod(7)
    val diff = (date.dayOfWeek.value - if (start == 0) 7 else start).mod(7)
    return date.minusDays(diff.toLong())
}

fun minutesFromMidnight(value: String, zone: ZoneId): Long {
    val time = localTimeOf(value, zone)
    return time.hour * 60L + time.minute
}

fun initials(name: String): String {
    val parts = name.trim().split(Regex("\\s+")).filter { it.isNotEmpty() }
    if (parts.isEmpty()) return "K"
    if (parts.size == 1) return parts.first().take(1).uppercase()
    return (parts.first().take(1) + parts.last().take(1)).uppercase()
}

fun periodNoun(periodType: String): String = when (periodType) {
    "DAILY" -> "day"
    "WEEKLY" -> "week"
    "MONTHLY" -> "month"
    else -> "period"
}

fun statusLabel(status: String): String = when (status) {
    "on_track" -> "On track"
    "at_risk" -> "At risk"
    "completed" -> "Completed"
    "exceeded" -> "Exceeded"
    "missed" -> "Missed"
    "not_started" -> "Not started"
    "paused" -> "Paused"
    else -> "In progress"
}
