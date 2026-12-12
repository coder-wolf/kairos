package live.kairos.android.ui.screens

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.ArrowDownward
import androidx.compose.material.icons.outlined.ArrowUpward
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.nativeCanvas
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import live.kairos.android.data.*
import live.kairos.android.ui.components.colorFromHex
import live.kairos.android.ui.theme.KairosColors
import java.time.LocalDate
import kotlin.math.roundToInt

internal data class ProjectSlice(
    val id: String,
    val name: String,
    val color: Color,
    val seconds: Long,
)

internal data class DayBar(
    val day: LocalDate,
    val total: Long,
    val slices: List<ProjectSlice>,
)

internal data class HeatRow(
    val label: String,
    val color: Color,
    val values: List<Long>,
)

internal data class SplitPart(
    val label: String,
    val color: Color,
    val seconds: Long,
)

@Composable
internal fun StatTile(
    label: String,
    value: String,
    sub: String,
    modifier: Modifier = Modifier,
    subColor: Color = KairosColors.TextFaint,
) {
    Column(
        modifier = modifier
            .clip(RoundedCornerShape(18.dp))
            .background(KairosColors.Surface)
            .border(1.dp, KairosColors.Line, RoundedCornerShape(18.dp))
            .padding(horizontal = 14.dp, vertical = 12.dp),
    ) {
        Text(
            label.uppercase(),
            fontSize = 8.5.sp,
            fontWeight = FontWeight.Bold,
            letterSpacing = 0.8.sp,
            color = KairosColors.TextFaint,
        )
        Spacer(Modifier.height(5.dp))
        Text(
            value,
            fontSize = 19.sp,
            fontWeight = FontWeight.ExtraBold,
            letterSpacing = (-0.5).sp,
            maxLines = 1,
            overflow = TextOverflow.Ellipsis,
        )
        Spacer(Modifier.height(3.dp))
        Text(sub, fontSize = 9.5.sp, color = subColor, maxLines = 1, overflow = TextOverflow.Ellipsis)
    }
}

@Composable
internal fun StackedBars(
    bars: List<DayBar>,
    today: LocalDate,
    showSegmentLabels: Boolean,
    modifier: Modifier = Modifier,
) {
    val max = bars.maxOfOrNull { it.total }?.coerceAtLeast(1L) ?: 1L
    val density = LocalDensity.current
    val labelPaint = remember(density) {
        android.graphics.Paint(android.graphics.Paint.ANTI_ALIAS_FLAG).apply {
            color = android.graphics.Color.WHITE
            textSize = with(density) { 8.sp.toPx() }
            typeface = android.graphics.Typeface.create(android.graphics.Typeface.DEFAULT, android.graphics.Typeface.BOLD)
            textAlign = android.graphics.Paint.Align.CENTER
            setShadowLayer(
                with(density) { 2.dp.toPx() },
                0f,
                with(density) { 0.5.dp.toPx() },
                android.graphics.Color.argb(150, 0, 0, 0),
            )
        }
    }
    Column(modifier) {
        Canvas(Modifier.fillMaxWidth().height(150.dp)) {
            val slot = size.width / bars.size.coerceAtLeast(1)
            val barWidth = (slot * 0.56f).coerceAtLeast(2.dp.toPx())
            val baseline = size.height - 2.dp.toPx()
            val usable = size.height - 10.dp.toPx()
            val canvas = drawContext.canvas.nativeCanvas

            drawLine(
                color = KairosColors.Line,
                start = Offset(0f, baseline - usable / 2f),
                end = Offset(size.width, baseline - usable / 2f),
                strokeWidth = 1f,
            )
            drawLine(
                color = KairosColors.LineStrong,
                start = Offset(0f, baseline),
                end = Offset(size.width, baseline),
                strokeWidth = 1f,
            )

            bars.forEachIndexed { index, bar ->
                val left = slot * index + (slot - barWidth) / 2f
                if (bar.total <= 0L) {
                    drawRoundRect(
                        color = KairosColors.SurfaceAlt,
                        topLeft = Offset(left, baseline - 2.dp.toPx()),
                        size = Size(barWidth, 2.dp.toPx()),
                        cornerRadius = CornerRadius(2.dp.toPx()),
                    )
                    return@forEachIndexed
                }
                var top = baseline
                bar.slices.forEach { slice ->
                    val height = (slice.seconds.toFloat() / max.toFloat() * usable).coerceAtLeast(1.5f)
                    top -= height
                    drawRoundRect(
                        color = slice.color,
                        topLeft = Offset(left, top),
                        size = Size(barWidth, height),
                        cornerRadius = CornerRadius(2.dp.toPx()),
                    )
                    if (showSegmentLabels && height >= 16.dp.toPx()) {
                        val cx = left + barWidth / 2f
                        val cy = top + height / 2f
                        val textWidth = labelPaint.measureText(slice.name)
                        val maxWidth = barWidth - 6.dp.toPx()
                        val textY = cy - (labelPaint.ascent() + labelPaint.descent()) / 2f
                        if (textWidth <= maxWidth) {
                            canvas.drawText(slice.name, cx, textY, labelPaint)
                        } else if (height >= textWidth + 8.dp.toPx() && barWidth >= 12.dp.toPx()) {
                            canvas.save()
                            canvas.rotate(-90f, cx, cy)
                            canvas.drawText(slice.name, cx, textY, labelPaint)
                            canvas.restore()
                        }
                    }
                }
            }
        }
        Spacer(Modifier.height(8.dp))
        Row(Modifier.fillMaxWidth()) {
            bars.forEachIndexed { index, bar ->
                Column(Modifier.weight(1f), horizontalAlignment = Alignment.CenterHorizontally) {
                    val show = bars.size <= 10 || index % 5 == 0 || index == bars.lastIndex
                    if (show) {
                        Text(
                            if (bars.size <= 10) formatWeekday(bar.day).take(2) else "${bar.day.dayOfMonth}",
                            fontSize = 8.sp,
                            fontWeight = if (bar.day == today) FontWeight.Bold else FontWeight.Medium,
                            color = if (bar.day == today) KairosColors.Accent else KairosColors.TextFaint,
                            maxLines = 1,
                        )
                        if (bars.size <= 10) {
                            Spacer(Modifier.height(2.dp))
                            Text(
                                formatDuration(bar.total),
                                fontSize = 7.5.sp,
                                color = if (bar.day == today) KairosColors.TextMuted else KairosColors.TextFaint,
                                maxLines = 1,
                            )
                        }
                    }
                }
            }
        }
    }
}

@Composable
internal fun MiniBars(
    values: List<Long>,
    labels: List<String>,
    color: Color,
    modifier: Modifier = Modifier,
    highlightIndex: Int = -1,
    height: Dp = 84.dp,
    showValues: Boolean = false,
) {
    val max = values.maxOrNull()?.coerceAtLeast(1L) ?: 1L
    Column(modifier) {
        Canvas(Modifier.fillMaxWidth().height(height)) {
            val slot = size.width / values.size.coerceAtLeast(1)
            val barWidth = (slot * 0.55f).coerceAtLeast(2.dp.toPx())
            val baseline = size.height
            val usable = size.height - 2.dp.toPx()
            drawLine(
                color = KairosColors.Line,
                start = Offset(0f, baseline - usable / 2f),
                end = Offset(size.width, baseline - usable / 2f),
                strokeWidth = 1f,
            )
            values.forEachIndexed { index, value ->
                val h = if (value <= 0L) 1.dp.toPx()
                else (value.toFloat() / max.toFloat() * usable).coerceAtLeast(2.dp.toPx())
                drawRoundRect(
                    color = if (index == highlightIndex) color else color.copy(alpha = 0.55f),
                    topLeft = Offset(slot * index + (slot - barWidth) / 2f, baseline - h),
                    size = Size(barWidth, h),
                    cornerRadius = CornerRadius(2.dp.toPx()),
                )
            }
        }
        if (labels.isNotEmpty()) {
            Spacer(Modifier.height(6.dp))
            Row(Modifier.fillMaxWidth()) {
                labels.forEach { label ->
                    Text(
                        label,
                        modifier = Modifier.weight(1f),
                        textAlign = androidx.compose.ui.text.style.TextAlign.Center,
                        fontSize = 7.5.sp,
                        color = KairosColors.TextFaint,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis,
                    )
                }
            }
        }
        if (showValues && values.isNotEmpty()) {
            Spacer(Modifier.height(3.dp))
            Row(Modifier.fillMaxWidth()) {
                values.forEach { value ->
                    Text(
                        formatDuration(value),
                        modifier = Modifier.weight(1f),
                        textAlign = androidx.compose.ui.text.style.TextAlign.Center,
                        fontSize = 7.5.sp,
                        color = KairosColors.TextMuted,
                        maxLines = 1,
                    )
                }
            }
        }
    }
}

@Composable
internal fun GroupedBars(
    current: List<Long>,
    previous: List<Long>,
    labels: List<String>,
    modifier: Modifier = Modifier,
) {
    val max = (current + previous).maxOrNull()?.coerceAtLeast(1L) ?: 1L
    Column(modifier) {
        Canvas(Modifier.fillMaxWidth().height(96.dp)) {
            val slot = size.width / current.size.coerceAtLeast(1)
            val barWidth = (slot * 0.28f).coerceAtLeast(1.5.dp.toPx())
            val baseline = size.height
            val usable = size.height - 2.dp.toPx()
            drawLine(
                color = KairosColors.Line,
                start = Offset(0f, baseline),
                end = Offset(size.width, baseline),
                strokeWidth = 1f,
            )
            current.forEachIndexed { index, value ->
                val prev = previous.getOrElse(index) { 0L }
                val h = (value.toFloat() / max.toFloat() * usable).coerceAtLeast(if (value > 0) 2.dp.toPx() else 1.dp.toPx())
                val ph = (prev.toFloat() / max.toFloat() * usable).coerceAtLeast(if (prev > 0) 2.dp.toPx() else 1.dp.toPx())
                val center = slot * index + slot / 2f
                drawRoundRect(
                    color = KairosColors.TextFaint.copy(alpha = 0.45f),
                    topLeft = Offset(center - barWidth - 1.dp.toPx(), baseline - ph),
                    size = Size(barWidth, ph),
                    cornerRadius = CornerRadius(1.5.dp.toPx()),
                )
                drawRoundRect(
                    color = KairosColors.Accent,
                    topLeft = Offset(center + 1.dp.toPx(), baseline - h),
                    size = Size(barWidth, h),
                    cornerRadius = CornerRadius(1.5.dp.toPx()),
                )
            }
        }
        Spacer(Modifier.height(6.dp))
        Row(Modifier.fillMaxWidth()) {
            labels.forEach { label ->
                Text(
                    label,
                    modifier = Modifier.weight(1f),
                    textAlign = androidx.compose.ui.text.style.TextAlign.Center,
                    fontSize = 7.5.sp,
                    color = KairosColors.TextFaint,
                )
            }
        }
        Spacer(Modifier.height(6.dp))
        Row(horizontalArrangement = Arrangement.spacedBy(12.dp), verticalAlignment = Alignment.CenterVertically) {
            LegendDot(KairosColors.Accent, "This week")
            LegendDot(KairosColors.TextFaint.copy(alpha = 0.45f), "Last week")
        }
    }
}

@Composable
internal fun SplitBar(parts: List<SplitPart>, modifier: Modifier = Modifier) {
    val total = parts.sumOf { it.seconds }
    Row(
        modifier = modifier
            .fillMaxWidth()
            .height(12.dp)
            .clip(RoundedCornerShape(6.dp))
            .background(KairosColors.SurfaceAlt),
    ) {
        if (total <= 0L) {
            Spacer(Modifier.fillMaxWidth())
        } else {
            parts.filter { it.seconds > 0 }.forEach { part ->
                Box(
                    Modifier
                        .weight(part.seconds.toFloat())
                        .fillMaxHeight()
                        .background(part.color),
                )
            }
        }
    }
}

@Composable
internal fun LegendDot(color: Color, label: String) {
    Row(verticalAlignment = Alignment.CenterVertically) {
        Box(Modifier.size(7.dp).clip(CircleShape).background(color))
        Spacer(Modifier.width(5.dp))
        Text(label, fontSize = 8.5.sp, color = KairosColors.TextMuted)
    }
}

@Composable
internal fun ChartLegend(items: List<ProjectSlice>) {
    val visible = items.take(4)
    Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
        visible.chunked(2).forEach { row ->
            Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                row.forEach { slice ->
                    Row(modifier = Modifier.weight(1f), verticalAlignment = Alignment.CenterVertically) {
                        Box(Modifier.size(7.dp).clip(CircleShape).background(slice.color))
                        Spacer(Modifier.width(5.dp))
                        Text(
                            slice.name,
                            modifier = Modifier.weight(1f),
                            fontSize = 9.sp,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis,
                        )
                        Spacer(Modifier.width(4.dp))
                        Text(formatDuration(slice.seconds), fontSize = 8.5.sp, color = KairosColors.TextFaint)
                    }
                }
                if (row.size == 1) Spacer(Modifier.weight(1f))
            }
        }
        if (items.size > visible.size) {
            Text("+${items.size - visible.size} more projects", fontSize = 8.5.sp, color = KairosColors.TextFaint)
        }
    }
}

@Composable
internal fun StatsDistributionRow(name: String, color: Color, seconds: Long, total: Long) {
    val fraction = if (total > 0) (seconds.toFloat() / total).coerceIn(0f, 1f) else 0f
    val percent = (fraction * 100).roundToInt()
    Column {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Box(Modifier.size(7.dp).clip(CircleShape).background(color))
            Spacer(Modifier.width(7.dp))
            Text(
                name,
                modifier = Modifier.weight(1f),
                fontSize = 11.sp,
                fontWeight = FontWeight.SemiBold,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
            )
            Text(formatDuration(seconds), fontSize = 9.5.sp, color = KairosColors.TextMuted)
            Spacer(Modifier.width(5.dp))
            Text("$percent%", fontSize = 8.5.sp, color = KairosColors.TextFaint)
        }
        Spacer(Modifier.height(5.dp))
        Box(
            Modifier
                .fillMaxWidth()
                .height(5.dp)
                .clip(RoundedCornerShape(3.dp))
                .background(KairosColors.SurfaceAlt),
        ) {
            Box(
                Modifier
                    .fillMaxWidth(fraction)
                    .fillMaxHeight()
                    .clip(RoundedCornerShape(3.dp))
                    .background(color),
            )
        }
    }
}

@Composable
internal fun ConsistencyGrid(
    days: List<LocalDate>,
    values: List<Long>,
    weekStartsOn: Int,
    today: LocalDate,
    modifier: Modifier = Modifier,
) {
    val max = values.maxOrNull()?.coerceAtLeast(1L) ?: 1L
    val leading = if (days.isEmpty()) 0 else {
        val startIndex = if (weekStartsOn % 7 == 0) 7 else weekStartsOn % 7
        (days.first().dayOfWeek.value - startIndex + 7) % 7
    }
    val cells: List<Pair<LocalDate, Long>?> = List(leading) { null } + days.mapIndexed { index, day ->
        day to values.getOrElse(index) { 0L }
    }
    val weeks = cells.chunked(7)
    val dayLabels = if (weekStartsOn % 7 == 0) listOf("S", "M", "T", "W", "T", "F", "S")
    else listOf("M", "T", "W", "T", "F", "S", "S")
    Column(modifier) {
        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
            dayLabels.forEach {
                Text(it, fontSize = 7.5.sp, fontWeight = FontWeight.Bold, color = KairosColors.TextFaint)
            }
        }
        Spacer(Modifier.height(4.dp))
        weeks.forEach { week ->
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                week.forEach { cell ->
                    val day = cell?.first
                    val value = cell?.second ?: 0L
                    val intensity = if (value <= 0L) 0f else (value.toFloat() / max.toFloat()).coerceIn(0.18f, 1f)
                    Box(
                        modifier = Modifier
                            .weight(1f)
                            .aspectRatio(1f)
                            .clip(RoundedCornerShape(3.dp))
                            .background(
                                if (value <= 0L) KairosColors.SurfaceAlt
                                else KairosColors.Success.copy(alpha = intensity),
                            )
                            .border(
                                width = if (day == today) 1.dp else 0.dp,
                                color = if (day == today) KairosColors.Accent else Color.Transparent,
                                shape = RoundedCornerShape(3.dp),
                            ),
                    )
                }
                repeat(7 - week.size) {
                    Spacer(Modifier.weight(1f))
                }
            }
            Spacer(Modifier.height(4.dp))
        }
    }
}

@Composable
internal fun HeatMatrix(
    rows: List<HeatRow>,
    columnLabels: List<String>,
    modifier: Modifier = Modifier,
) {
    val max = rows.flatMap { it.values }.maxOrNull()?.coerceAtLeast(1L) ?: 1L
    Column(modifier) {
        Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
            Spacer(Modifier.width(76.dp))
            columnLabels.forEach { label ->
                Text(
                    label,
                    modifier = Modifier.weight(1f),
                    textAlign = androidx.compose.ui.text.style.TextAlign.Center,
                    fontSize = 7.5.sp,
                    color = KairosColors.TextFaint,
                )
            }
        }
        Spacer(Modifier.height(5.dp))
        rows.forEach { row ->
            Row(Modifier.fillMaxWidth().padding(vertical = 2.dp), verticalAlignment = Alignment.CenterVertically) {
                Row(Modifier.width(76.dp), verticalAlignment = Alignment.CenterVertically) {
                    Box(Modifier.size(6.dp).clip(CircleShape).background(row.color))
                    Spacer(Modifier.width(5.dp))
                    Text(
                        row.label,
                        fontSize = 8.5.sp,
                        color = KairosColors.TextMuted,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis,
                    )
                }
                row.values.forEach { value ->
                    val intensity = if (value <= 0L) 0f else (value.toFloat() / max.toFloat()).coerceIn(0.16f, 1f)
                    Box(
                        Modifier
                            .weight(1f)
                            .height(16.dp)
                            .padding(horizontal = 1.5.dp)
                            .clip(RoundedCornerShape(3.dp))
                            .background(
                                if (value <= 0L) KairosColors.SurfaceAlt
                                else row.color.copy(alpha = intensity),
                            ),
                    )
                }
            }
        }
    }
}

@Composable
internal fun MoverRow(name: String, color: Color, delta: Long) {
    Row(
        modifier = Modifier.fillMaxWidth().padding(vertical = 4.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Box(Modifier.size(7.dp).clip(CircleShape).background(color))
        Spacer(Modifier.width(7.dp))
        Text(
            name,
            modifier = Modifier.weight(1f),
            fontSize = 10.5.sp,
            fontWeight = FontWeight.SemiBold,
            maxLines = 1,
            overflow = TextOverflow.Ellipsis,
        )
        Icon(
            if (delta >= 0) Icons.Outlined.ArrowUpward else Icons.Outlined.ArrowDownward,
            contentDescription = null,
            tint = if (delta >= 0) KairosColors.Success else KairosColors.Danger,
            modifier = Modifier.size(12.dp),
        )
        Spacer(Modifier.width(3.dp))
        Text(
            formatDuration(kotlin.math.abs(delta)),
            fontSize = 9.5.sp,
            fontWeight = FontWeight.SemiBold,
            color = if (delta >= 0) KairosColors.Success else KairosColors.Danger,
        )
    }
}

@Composable
internal fun HabitStreakRow(name: String, current: Int, longest: Int, consistency: Double) {
    Row(
        modifier = Modifier.fillMaxWidth().padding(vertical = 5.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Text(
            name,
            modifier = Modifier.weight(1f),
            fontSize = 10.5.sp,
            fontWeight = FontWeight.SemiBold,
            maxLines = 1,
            overflow = TextOverflow.Ellipsis,
        )
        Text("$current", fontSize = 12.sp, fontWeight = FontWeight.ExtraBold, color = KairosColors.Warning)
        Text(" current · $longest best · ${(consistency * 100).toInt()}%", fontSize = 8.sp, color = KairosColors.TextFaint)
    }
}

@Composable
internal fun SessionRow(session: SessionDto, zone: java.time.ZoneId) {
    Row(
        modifier = Modifier.fillMaxWidth().padding(vertical = 4.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Box(
            Modifier
                .width(3.dp)
                .height(28.dp)
                .clip(RoundedCornerShape(2.dp))
                .background(colorFromHex(session.itemColor, KairosColors.Accent)),
        )
        Spacer(Modifier.width(9.dp))
        Column(Modifier.weight(1f)) {
            Text(
                session.itemName.ifBlank { "No project" },
                fontSize = 10.5.sp,
                fontWeight = FontWeight.SemiBold,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
            )
            val detail = session.description?.takeIf { it.isNotBlank() }
            Text(
                detail ?: "${formatTime(session.startTime, zone)} – ${formatTime(session.endTime, zone)}",
                fontSize = 8.5.sp,
                color = KairosColors.TextFaint,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
            )
        }
        Spacer(Modifier.width(8.dp))
        Text(formatDuration(session.durationSeconds), fontSize = 9.5.sp, fontWeight = FontWeight.SemiBold)
    }
}

@Composable
internal fun FilterChip(label: String, selected: Boolean, onClick: () -> Unit) {
    Text(
        label,
        modifier = Modifier
            .clip(RoundedCornerShape(20.dp))
            .background(if (selected) KairosColors.AccentSoft else KairosColors.SurfaceAlt)
            .border(
                1.dp,
                if (selected) KairosColors.Accent.copy(alpha = 0.4f) else KairosColors.Line,
                RoundedCornerShape(20.dp),
            )
            .clickable(onClick = onClick)
            .padding(horizontal = 10.dp, vertical = 5.dp),
        fontSize = 9.5.sp,
        fontWeight = if (selected) FontWeight.Bold else FontWeight.SemiBold,
        color = if (selected) KairosColors.Accent else KairosColors.TextMuted,
    )
}
