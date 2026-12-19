package live.kairos.android.ui.screens

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.CutCornerShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.Shadow
import androidx.compose.ui.graphics.Shape
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.rotate
import androidx.compose.ui.graphics.luminance
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.TextUnit
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import live.kairos.android.data.FocusMode
import live.kairos.android.data.PomodoroPhase
import live.kairos.android.data.ProjectOption
import live.kairos.android.ui.UiState
import kotlin.math.cos
import kotlin.math.roundToInt
import kotlin.math.sin

internal data class CategoryTimerActions(
    val onOpenSettings: () -> Unit,
    val onEnterFullScreen: (FocusMode) -> Unit,
    val onSelectMode: (FocusMode) -> Unit,
    val onPrimary: () -> Unit,
    val onStop: () -> Unit,
    val onSkip: () -> Unit,
    val onProject: (String) -> Unit,
    val onEdit: () -> Unit,
    val onExitFullScreen: () -> Unit,
)

internal fun categoryPrimaryLabel(
    style: RetroStyle,
    state: UiState,
    isPomodoro: Boolean,
    running: Boolean,
): String {
    val pomodoro = state.pomodoro
    return if (isPomodoro) {
        when {
            pomodoro.running -> style.pauseLabel
            pomodoro.engaged -> style.resumeLabel
            else -> style.startLabel.replace("TIMER", "FOCUS").replace("Timer", "Focus")
        }
    } else {
        when {
            state.timer == null -> style.startLabel
            running -> style.pauseLabel
            else -> style.resumeLabel
        }
    }
}

@Composable
internal fun CategoryTimerLayout(
    style: RetroStyle,
    state: UiState,
    isPomodoro: Boolean,
    mode: FocusMode,
    running: Boolean,
    displaySeconds: Long,
    progress: Float,
    statusLine: String,
    footerLeft: String,
    headerLeft: String,
    headerMid: String,
    headerRight: String,
    selectedProject: ProjectOption?,
    fullScreen: Boolean,
    actions: CategoryTimerActions,
) {
    when (style.categoryId) {
        "glass" -> LiquidGlassTimerLayout(
            style, state, isPomodoro, mode, running, displaySeconds, progress,
            statusLine, footerLeft, headerLeft, headerMid, headerRight,
            selectedProject, fullScreen, actions,
        )
        "tactile" -> TactileHardwareTimerLayout(
            style, state, isPomodoro, mode, running, displaySeconds, progress,
            statusLine, footerLeft, headerLeft, headerMid, headerRight,
            selectedProject, fullScreen, actions,
        )
        "minimal", "contrast" -> MinimalTypoTimerLayout(
            style, state, isPomodoro, mode, running, displaySeconds, progress,
            statusLine, footerLeft, selectedProject, fullScreen, actions,
        )
        "nature", "seasonal" -> OrganicTimerLayout(
            style, state, isPomodoro, mode, running, displaySeconds, progress,
            statusLine, footerLeft, headerLeft, headerMid, headerRight,
            selectedProject, fullScreen, actions,
        )
        "print" -> EditorialTimerLayout(
            style, state, isPomodoro, mode, running, displaySeconds, progress,
            statusLine, footerLeft, headerLeft, headerMid, headerRight,
            selectedProject, fullScreen, actions,
        )
        "terminal" -> TerminalTimerLayout(
            style, state, isPomodoro, mode, running, displaySeconds, progress,
            statusLine, footerLeft, selectedProject, fullScreen, actions,
        )
        "neon" -> NeonArcadeTimerLayout(
            style, state, isPomodoro, mode, running, displaySeconds, progress,
            statusLine, footerLeft, selectedProject, fullScreen, actions,
        )
        else -> LiquidGlassTimerLayout(
            style, state, isPomodoro, mode, running, displaySeconds, progress,
            statusLine, footerLeft, headerLeft, headerMid, headerRight,
            selectedProject, fullScreen, actions,
        )
    }
}

@Composable
internal fun CategoryProjectPicker(
    style: RetroStyle,
    state: UiState,
    selectedProject: ProjectOption?,
    onProject: (String) -> Unit,
    modifier: Modifier = Modifier,
    backgroundColor: Color = style.inset,
    borderColor: Color = style.border,
    contentColor: Color = style.ink,
    borderWidth: Dp = style.borderWidth.coerceAtMost(2.dp),
    cornerRadius: Dp = minOf(style.cornerRadius, 12.dp),
    uppercase: Boolean = style.uppercaseProject,
    textFont: FontFamily = style.labelFont,
    textSize: TextUnit = 12.5.sp,
) {
    var open by remember { mutableStateOf(false) }
    val shape = RoundedCornerShape(cornerRadius)
    Box(modifier) {
        Row(
            Modifier
                .fillMaxWidth()
                .clip(shape)
                .background(backgroundColor)
                .border(borderWidth, borderColor, shape)
                .clickable { open = true }
                .padding(horizontal = 10.dp, vertical = 9.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            val projectName = selectedProject?.display ?: "No project"
            Text(
                if (uppercase) projectName.uppercase() else projectName,
                modifier = Modifier.weight(1f),
                fontFamily = textFont,
                fontSize = textSize,
                fontWeight = FontWeight.Bold,
                letterSpacing = 0.4.sp,
                color = contentColor,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
            )
            Spacer(Modifier.width(6.dp))
            Canvas(Modifier.size(9.dp)) {
                drawPath(
                    Path().apply {
                        moveTo(0f, 0f)
                        lineTo(size.width, 0f)
                        lineTo(size.width / 2f, size.height)
                        close()
                    },
                    color = contentColor,
                )
            }
        }
        DropdownMenu(
            expanded = open,
            onDismissRequest = { open = false },
            modifier = Modifier
                .background(style.panelTop)
                .border(1.5.dp, style.border, RoundedCornerShape(6.dp)),
        ) {
            state.projects.forEach { project ->
                val selected = project.item.id == selectedProject?.item?.id
                DropdownMenuItem(
                    text = {
                        Text(
                            if (uppercase) project.display.uppercase() else project.display,
                            fontFamily = textFont,
                            fontSize = 12.sp,
                            fontWeight = if (selected) FontWeight.Black else FontWeight.Bold,
                            color = if (selected) style.accent else style.ink,
                        )
                    },
                    onClick = {
                        open = false
                        onProject(project.item.id)
                    },
                )
            }
        }
    }
}

@Composable
internal fun PlayPauseGlyph(
    running: Boolean,
    color: Color,
    size: Dp = 20.dp,
    modifier: Modifier = Modifier,
) {
    Box(modifier.size(size), contentAlignment = Alignment.Center) {
        if (running) {
            Row(horizontalArrangement = Arrangement.spacedBy(size * 0.15f)) {
                Box(Modifier.width(size * 0.22f).height(size * 0.78f).background(color))
                Box(Modifier.width(size * 0.22f).height(size * 0.78f).background(color))
            }
        } else {
            Canvas(Modifier.size(size * 0.82f)) {
                val cw = this.size.width
                val ch = this.size.height
                drawPath(
                    Path().apply {
                        moveTo(0f, 0f)
                        lineTo(cw, ch / 2f)
                        lineTo(0f, ch)
                        close()
                    },
                    color = color,
                )
            }
        }
    }
}

@Composable
internal fun StopGlyph(color: Color, size: Dp = 18.dp, filled: Boolean = true) {
    Box(
        Modifier
            .size(size)
            .then(if (filled) Modifier else Modifier.border(2.dp, color, RoundedCornerShape(2.dp)))
            .padding(if (filled) 0.dp else size * 0.22f)
            .background(if (filled) color else color),
    )
}

@Composable
internal fun SkipGlyph(color: Color, size: Dp = 18.dp) {
    Canvas(Modifier.size(size)) {
        val w = this.size.width
        val h = this.size.height
        val barW = w * 0.17f
        drawRect(color, topLeft = Offset(w - barW, 0f), size = Size(barW, h))
        drawPath(
            Path().apply {
                moveTo(0f, 0f)
                lineTo(w - barW - w * 0.12f, h / 2f)
                lineTo(0f, h)
                close()
            },
            color = color,
        )
    }
}

@Composable
internal fun SquareActionButton(
    style: RetroStyle,
    onClick: () -> Unit,
    shape: Shape = RoundedCornerShape(minOf(style.cornerRadius, 14.dp)),
    backgroundColor: Color = style.inset,
    borderColor: Color = style.border,
    borderWidth: Dp = style.borderWidth.coerceAtMost(2.5.dp),
    size: Dp = 54.dp,
    content: @Composable BoxScope.() -> Unit,
) {
    Box(
        Modifier
            .size(size)
            .clip(shape)
            .background(backgroundColor)
            .border(borderWidth, borderColor, shape)
            .clickable(onClick = onClick),
        contentAlignment = Alignment.Center,
        content = content,
    )
}

@Composable
private fun FullscreenCorners(color: Color) {
    Canvas(Modifier.size(15.dp)) {
        val s = 2.dp.toPx()
        val c = 4.5.dp.toPx()
        val w = size.width
        val h = size.height
        drawLine(color, Offset(0f, c), Offset(0f, 0f), s, StrokeCap.Round)
        drawLine(color, Offset(0f, 0f), Offset(c, 0f), s, StrokeCap.Round)
        drawLine(color, Offset(w - c, 0f), Offset(w, 0f), s, StrokeCap.Round)
        drawLine(color, Offset(w, 0f), Offset(w, c), s, StrokeCap.Round)
        drawLine(color, Offset(w, h - c), Offset(w, h), s, StrokeCap.Round)
        drawLine(color, Offset(w, h), Offset(w - c, h), s, StrokeCap.Round)
        drawLine(color, Offset(c, h), Offset(0f, h), s, StrokeCap.Round)
        drawLine(color, Offset(0f, h), Offset(0f, h - c), s, StrokeCap.Round)
    }
}

// ---------------------------------------------------------------------------
// Minimal / High contrast: typographic, no analog dial, linear progress.
// ---------------------------------------------------------------------------
@Composable
private fun MinimalTypoTimerLayout(
    style: RetroStyle,
    state: UiState,
    isPomodoro: Boolean,
    mode: FocusMode,
    running: Boolean,
    displaySeconds: Long,
    progress: Float,
    statusLine: String,
    footerLeft: String,
    selectedProject: ProjectOption?,
    fullScreen: Boolean,
    actions: CategoryTimerActions,
) {
    val label = categoryPrimaryLabel(style, state, isPomodoro, running)
    val isContrast = style.categoryId == "contrast"
    Box(Modifier.fillMaxSize().background(Brush.verticalGradient(listOf(style.bgTop, style.bgBottom)))) {
        Canvas(Modifier.matchParentSize()) { drawRetroBackground(style) }
        Column(
            Modifier
                .fillMaxSize()
                .then(if (fullScreen) Modifier.windowInsetsPadding(WindowInsets.safeDrawing) else Modifier)
                .padding(horizontal = 22.dp, vertical = 12.dp),
        ) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                if (fullScreen) {
                    Text(
                        "EXIT",
                        modifier = Modifier
                            .clip(RoundedCornerShape(6.dp))
                            .border(style.borderWidth.coerceAtMost(2.5.dp), style.border, RoundedCornerShape(6.dp))
                            .clickable(onClick = actions.onExitFullScreen)
                            .padding(horizontal = 10.dp, vertical = 6.dp),
                        fontFamily = style.labelFont,
                        fontSize = 10.sp,
                        fontWeight = FontWeight.Bold,
                        letterSpacing = style.labelSpacing.sp,
                        color = style.ink,
                    )
                    Spacer(Modifier.width(10.dp))
                    Text(
                        style.brandTitle,
                        fontFamily = style.titleFont,
                        fontSize = 14.sp,
                        fontWeight = FontWeight.Black,
                        letterSpacing = style.brandSpacing.sp,
                        color = style.bgInk,
                    )
                    Spacer(Modifier.weight(1f))
                    Text(
                        if (running) "REC" else "READY",
                        fontFamily = style.labelFont,
                        fontSize = 8.5.sp,
                        fontWeight = FontWeight.Bold,
                        letterSpacing = style.labelSpacing.sp,
                        color = style.bgInkSoft,
                    )
                } else {
                    Text(
                        style.brandTitle,
                        fontFamily = style.titleFont,
                        fontSize = 15.sp,
                        fontWeight = FontWeight.Black,
                        letterSpacing = style.brandSpacing.sp,
                        color = style.bgInk,
                    )
                    Spacer(Modifier.weight(1f))
                    Text(
                        if (state.offline) "OFFLINE" else "SYNC",
                        fontFamily = style.labelFont,
                        fontSize = 8.sp,
                        fontWeight = FontWeight.Bold,
                        letterSpacing = style.labelSpacing.sp,
                        color = style.bgInkSoft,
                    )
                    Spacer(Modifier.width(10.dp))
                    Box(
                        Modifier
                            .size(32.dp)
                            .clip(CircleShape)
                            .background(style.panelTop.copy(alpha = if (isContrast) 1f else 0.35f))
                            .border(style.borderWidth.coerceAtMost(2.dp), style.border.copy(alpha = if (isContrast) 1f else 0.45f), CircleShape)
                            .clickable(onClick = actions.onOpenSettings),
                        contentAlignment = Alignment.Center,
                    ) {
                        Text(
                            state.initials.ifEmpty { "AC" },
                            fontFamily = style.labelFont,
                            fontSize = 9.5.sp,
                            fontWeight = FontWeight.Black,
                            color = style.ink,
                        )
                    }
                }
            }
            Spacer(Modifier.height(18.dp))
            Row(verticalAlignment = Alignment.CenterVertically) {
                Column(Modifier.weight(1f)) {
                    Text(
                        "Focus",
                        fontFamily = style.titleFont,
                        fontSize = 32.sp,
                        fontWeight = if (isContrast) FontWeight.Black else FontWeight.Bold,
                        letterSpacing = (-0.8).sp,
                        color = style.bgInk,
                    )
                    Spacer(Modifier.height(3.dp))
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Box(Modifier.size(6.dp).clip(CircleShape).background(style.bgInk))
                        Spacer(Modifier.width(6.dp))
                        Text(
                            statusLine,
                            fontFamily = style.labelFont,
                            fontSize = 9.sp,
                            fontWeight = FontWeight.Bold,
                            letterSpacing = style.labelSpacing.sp,
                            color = style.bgInkSoft,
                        )
                    }
                }
                Row(verticalAlignment = Alignment.CenterVertically) {
                    listOf(FocusMode.STOPWATCH to style.modeTimer, FocusMode.POMODORO to style.modePomo).forEach { (itemMode, itemLabel) ->
                        val selected = itemMode == mode
                        Column(
                            horizontalAlignment = Alignment.CenterHorizontally,
                            modifier = Modifier
                                .clip(RoundedCornerShape(5.dp))
                                .clickable { actions.onSelectMode(itemMode) }
                                .padding(horizontal = 8.dp, vertical = 4.dp),
                        ) {
                            Text(
                                itemLabel,
                                fontFamily = style.labelFont,
                                fontSize = 9.5.sp,
                                fontWeight = if (selected) FontWeight.Black else FontWeight.Bold,
                                letterSpacing = style.labelSpacing.sp,
                                color = if (selected) style.bgInk else style.bgInkSoft.copy(alpha = 0.6f),
                            )
                            Spacer(Modifier.height(4.dp))
                            Box(
                                Modifier
                                    .width(22.dp)
                                    .height(2.dp)
                                    .background(if (selected) style.accent else Color.Transparent),
                            )
                        }
                    }
                }
                if (!fullScreen) {
                    Spacer(Modifier.width(6.dp))
                    Box(
                        Modifier
                            .size(34.dp)
                            .clip(CircleShape)
                            .border(style.borderWidth.coerceAtMost(1.5.dp), style.bgInk.copy(alpha = 0.45f), CircleShape)
                            .clickable { actions.onEnterFullScreen(mode) },
                        contentAlignment = Alignment.Center,
                    ) {
                        FullscreenCorners(style.bgInk)
                    }
                }
            }
            Box(Modifier.weight(1f).fillMaxWidth(), contentAlignment = Alignment.Center) {
                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                    Text(
                        if (isPomodoro) style.modePomo else "ELAPSED",
                        fontFamily = style.labelFont,
                        fontSize = 8.5.sp,
                        fontWeight = FontWeight.Bold,
                        letterSpacing = 1.8.sp,
                        color = style.bgInkSoft,
                    )
                    Spacer(Modifier.height(10.dp))
                    Text(
                        retroTimeText(displaySeconds),
                        fontFamily = style.timerFont,
                        fontSize = if (isContrast) 76.sp else 70.sp,
                        fontWeight = style.timerWeight,
                        fontStyle = if (style.timerItalic) FontStyle.Italic else FontStyle.Normal,
                        letterSpacing = style.timerSpacing.sp,
                        color = style.bgInk,
                        style = TextStyle(fontFeatureSettings = "tnum"),
                        maxLines = 1,
                    )
                    Spacer(Modifier.height(14.dp))
                    val trackShape = RoundedCornerShape(50)
                    Box(
                        Modifier
                            .fillMaxWidth()
                            .height(if (isContrast) 14.dp else 3.dp)
                            .clip(trackShape)
                            .background(style.ink.copy(alpha = if (isContrast) 0.22f else 0.12f))
                            .then(if (isContrast) Modifier.border(2.dp, style.border, trackShape) else Modifier),
                    ) {
                        if (progress > 0f) {
                            Box(
                                Modifier
                                    .fillMaxWidth(progress.coerceIn(0f, 1f))
                                    .fillMaxHeight()
                                    .clip(trackShape)
                                    .background(if (isContrast) style.accent else style.bgInk),
                            )
                        }
                    }
                    Spacer(Modifier.height(10.dp))
                    Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
                        Text(
                            footerLeft,
                            fontFamily = style.labelFont,
                            fontSize = 8.5.sp,
                            fontWeight = FontWeight.Bold,
                            letterSpacing = 1.1.sp,
                            color = style.bgInkSoft,
                        )
                        Spacer(Modifier.weight(1f))
                        Text(
                            if (running) "REC" else "READY",
                            fontFamily = style.labelFont,
                            fontSize = 8.5.sp,
                            fontWeight = FontWeight.Bold,
                            letterSpacing = 1.1.sp,
                            color = style.bgInkSoft,
                        )
                    }
                }
            }
            Text(
                style.editLabel,
                modifier = Modifier
                    .align(Alignment.CenterHorizontally)
                    .clip(RoundedCornerShape(6.dp))
                    .clickable(onClick = actions.onEdit)
                    .padding(horizontal = 10.dp, vertical = 5.dp),
                fontFamily = style.labelFont,
                fontSize = 9.sp,
                fontWeight = FontWeight.Bold,
                letterSpacing = style.labelSpacing.sp,
                color = style.ink.copy(alpha = 0.78f),
            )
            Spacer(Modifier.height(4.dp))
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text(
                    style.projectLabel,
                    modifier = Modifier.width(64.dp),
                    fontFamily = style.labelFont,
                    fontSize = 8.sp,
                    fontWeight = FontWeight.Bold,
                    letterSpacing = style.labelSpacing.sp,
                    color = style.bgInkSoft,
                )
                CategoryProjectPicker(
                    style = style,
                    state = state,
                    selectedProject = selectedProject,
                    onProject = actions.onProject,
                    modifier = Modifier.weight(1f),
                    backgroundColor = if (isContrast) style.panelTop else style.panelTop.copy(alpha = 0.5f),
                    borderColor = style.border,
                    contentColor = style.ink,
                    borderWidth = style.borderWidth.coerceAtMost(4.dp),
                    cornerRadius = if (isContrast) 6.dp else 14.dp,
                )
            }
            Spacer(Modifier.height(10.dp))
            Row(horizontalArrangement = Arrangement.spacedBy(10.dp), verticalAlignment = Alignment.CenterVertically) {
                val btnShape = RoundedCornerShape(if (isContrast) 8.dp else 26.dp)
                Box(
                    Modifier
                        .weight(1f)
                        .height(if (isContrast) 62.dp else 54.dp)
                        .clip(btnShape)
                        .background(style.accent)
                        .then(if (isContrast) Modifier.border(3.dp, style.border, btnShape) else Modifier)
                        .clickable(onClick = actions.onPrimary),
                    contentAlignment = Alignment.Center,
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        PlayPauseGlyph(running, style.accentInk, size = 19.dp)
                        Spacer(Modifier.width(9.dp))
                        Text(
                            label,
                            fontFamily = style.labelFont,
                            fontSize = 14.sp,
                            fontWeight = FontWeight.Black,
                            letterSpacing = style.labelSpacing.sp,
                            color = style.accentInk,
                        )
                    }
                }
                val showTimerStop = !isPomodoro && state.timer != null
                val showPomodoroActions = isPomodoro && state.pomodoro.engaged
                if (showPomodoroActions) {
                    SquareActionButton(
                        style = style,
                        onClick = actions.onSkip,
                        shape = btnShape,
                        backgroundColor = if (isContrast) style.panelTop else style.panelTop.copy(alpha = 0.5f),
                        borderWidth = style.borderWidth.coerceAtMost(if (isContrast) 4.dp else 1.5.dp),
                        size = if (isContrast) 62.dp else 54.dp,
                    ) { SkipGlyph(style.ink) }
                }
                if (showTimerStop || showPomodoroActions) {
                    SquareActionButton(
                        style = style,
                        onClick = actions.onStop,
                        shape = btnShape,
                        backgroundColor = if (isContrast) style.panelTop else style.panelTop.copy(alpha = 0.5f),
                        borderWidth = style.borderWidth.coerceAtMost(if (isContrast) 4.dp else 1.5.dp),
                        size = if (isContrast) 62.dp else 54.dp,
                    ) { StopGlyph(style.ink, size = 17.dp) }
                }
            }
            Spacer(Modifier.height(4.dp))
        }
    }
}

// ---------------------------------------------------------------------------
// Nature / Seasonal: organic asymmetric card, ring around the time, pattern inside.
// ---------------------------------------------------------------------------
@Composable
private fun OrganicTimerLayout(
    style: RetroStyle,
    state: UiState,
    isPomodoro: Boolean,
    mode: FocusMode,
    running: Boolean,
    displaySeconds: Long,
    progress: Float,
    statusLine: String,
    footerLeft: String,
    headerLeft: String,
    headerMid: String,
    headerRight: String,
    selectedProject: ProjectOption?,
    fullScreen: Boolean,
    actions: CategoryTimerActions,
) {
    val label = categoryPrimaryLabel(style, state, isPomodoro, running)
    val isSeasonal = style.categoryId == "seasonal"
    val natureTag = when (style.id) {
        "nature-botanical" -> "BOTANICAL"
        "nature-rain" -> "CANOPY"
        "nature-zen" -> "ZEN"
        else -> if (isSeasonal) "SEASON" else "NATURE"
    }
    val natureStatus = when (style.id) {
        "nature-botanical" -> if (running) "in bloom" else "pressed"
        "nature-rain" -> if (running) "raining" else "still"
        "nature-zen" -> if (running) "in balance" else "still"
        else -> if (running) "growing" else "resting"
    }
    val heroShape = if (isSeasonal) {
        RoundedCornerShape(topStart = 110.dp, topEnd = 110.dp, bottomEnd = 24.dp, bottomStart = 24.dp)
    } else {
        RoundedCornerShape(topStart = 46.dp, topEnd = 20.dp, bottomEnd = 46.dp, bottomStart = 20.dp)
    }
    val pill = RoundedCornerShape(50)
    Box(Modifier.fillMaxSize().background(Brush.verticalGradient(listOf(style.bgTop, style.bgBottom)))) {
        Canvas(Modifier.matchParentSize()) { drawRetroBackground(style) }
        Column(
            Modifier
                .fillMaxSize()
                .then(if (fullScreen) Modifier.windowInsetsPadding(WindowInsets.safeDrawing) else Modifier)
                .padding(horizontal = 16.dp, vertical = 10.dp),
        ) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                if (fullScreen) {
                    Row(
                        Modifier
                            .clip(pill)
                            .background(style.panelTop)
                            .border(1.5.dp, style.border, pill)
                            .clickable(onClick = actions.onExitFullScreen)
                            .padding(horizontal = 12.dp, vertical = 7.dp),
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Text(
                            "EXIT",
                            fontFamily = style.labelFont,
                            fontSize = 9.sp,
                            fontWeight = FontWeight.Black,
                            letterSpacing = style.labelSpacing.sp,
                            color = style.ink,
                        )
                    }
                    Spacer(Modifier.width(10.dp))
                }
                if (!fullScreen) {
                    Box(
                        Modifier
                            .size(32.dp)
                            .clip(CircleShape)
                            .background(style.accent.copy(alpha = 0.20f))
                            .border(1.5.dp, style.accent.copy(alpha = 0.55f), CircleShape),
                        contentAlignment = Alignment.Center,
                    ) {
                        Box(Modifier.size(10.dp).clip(CircleShape).background(style.accent))
                    }
                    Spacer(Modifier.width(8.dp))
                }
                Column {
                    Text(
                        style.brandTitle,
                        fontFamily = style.titleFont,
                        fontSize = 17.sp,
                        fontWeight = FontWeight.Black,
                        letterSpacing = style.brandSpacing.sp,
                        color = style.bgInk,
                    )
                    Text(
                        style.brandSubtitle,
                        fontFamily = style.labelFont,
                        fontSize = 7.sp,
                        fontWeight = FontWeight.Bold,
                        letterSpacing = 1.2.sp,
                        color = style.bgInkSoft,
                    )
                }
                Spacer(Modifier.weight(1f))
                if (!fullScreen) {
                    Box(
                        Modifier
                            .clip(pill)
                            .background(style.panelTop)
                            .border(1.5.dp, style.border, pill)
                            .padding(horizontal = 8.dp, vertical = 6.dp),
                    ) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Box(Modifier.size(5.dp).clip(CircleShape).background(style.ink))
                            Spacer(Modifier.width(4.dp))
                            Text(
                                if (state.offline) "OFFLINE" else "SYNC",
                                fontFamily = style.labelFont,
                                fontSize = 7.sp,
                                fontWeight = FontWeight.Bold,
                                letterSpacing = 0.8.sp,
                                color = style.ink,
                            )
                        }
                    }
                    Spacer(Modifier.width(6.dp))
                    Box(
                        Modifier
                            .size(32.dp)
                            .clip(CircleShape)
                            .background(style.inset)
                            .border(1.8.dp, style.border, CircleShape)
                            .clickable(onClick = actions.onOpenSettings),
                        contentAlignment = Alignment.Center,
                    ) {
                        Text(
                            state.initials.ifEmpty { "AC" },
                            fontFamily = style.labelFont,
                            fontSize = 9.sp,
                            fontWeight = FontWeight.Black,
                            color = style.ink,
                        )
                    }
                } else {
                    Text(
                        if (running) "REC" else "READY",
                        fontFamily = style.labelFont,
                        fontSize = 8.sp,
                        fontWeight = FontWeight.Bold,
                        letterSpacing = style.labelSpacing.sp,
                        color = style.bgInkSoft,
                    )
                }
            }
            Spacer(Modifier.height(8.dp))
            Row(verticalAlignment = Alignment.CenterVertically) {
                Column(Modifier.weight(1f)) {
                    Text(
                        "FOCUS",
                        fontFamily = style.titleFont,
                        fontSize = 26.sp,
                        fontWeight = FontWeight.Black,
                        letterSpacing = style.titleSpacing.sp,
                        color = style.bgInk,
                    )
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Box(Modifier.size(6.dp).clip(CircleShape).background(style.accent))
                        Spacer(Modifier.width(5.dp))
                        Text(
                            statusLine,
                            fontFamily = style.labelFont,
                            fontSize = 8.5.sp,
                            fontWeight = FontWeight.Bold,
                            letterSpacing = style.labelSpacing.sp,
                            color = style.bgInkSoft,
                        )
                    }
                }
                Row(
                    Modifier
                        .clip(pill)
                        .background(style.panelTop)
                        .border(1.5.dp, style.border, pill)
                        .padding(3.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    listOf(FocusMode.STOPWATCH to style.modeTimer, FocusMode.POMODORO to style.modePomo).forEach { (itemMode, itemLabel) ->
                        val selected = itemMode == mode
                        Box(
                            Modifier
                                .clip(pill)
                                .background(if (selected) style.accent else Color.Transparent)
                                .clickable { actions.onSelectMode(itemMode) }
                                .padding(horizontal = 10.dp, vertical = 6.dp),
                        ) {
                            Text(
                                itemLabel,
                                fontFamily = style.labelFont,
                                fontSize = 9.sp,
                                fontWeight = if (selected) FontWeight.Black else FontWeight.Bold,
                                letterSpacing = 0.6.sp,
                                color = if (selected) style.accentInk else style.ink.copy(alpha = 0.58f),
                            )
                        }
                    }
                }
                if (!fullScreen) {
                    Spacer(Modifier.width(6.dp))
                    Box(
                        Modifier
                            .size(34.dp)
                            .clip(CircleShape)
                            .background(style.panelTop)
                            .border(1.5.dp, style.border, CircleShape)
                            .clickable { actions.onEnterFullScreen(mode) },
                        contentAlignment = Alignment.Center,
                    ) { FullscreenCorners(style.ink) }
                }
            }
            Spacer(Modifier.height(8.dp))
            Box(Modifier.weight(1f).fillMaxWidth(), contentAlignment = Alignment.Center) {
                val shape = heroShape
                Box(
                    Modifier
                        .fillMaxWidth()
                        .heightIn(min = 200.dp)
                        .clip(shape)
                        .background(Brush.verticalGradient(listOf(style.panelTop, style.panelBottom)))
                        .border(1.8.dp, style.border, shape),
                ) {
                    Canvas(Modifier.matchParentSize()) { drawRetroBackground(style) }
                    Column(
                        Modifier.fillMaxSize().padding(horizontal = 16.dp, vertical = 12.dp),
                        horizontalAlignment = Alignment.CenterHorizontally,
                    ) {
                        Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
                            Text(
                                headerLeft,
                                fontFamily = style.labelFont,
                                fontSize = 8.sp,
                                fontWeight = FontWeight.Bold,
                                letterSpacing = 1.4.sp,
                                color = style.ink.copy(alpha = 0.62f),
                            )
                            Spacer(Modifier.weight(1f))
                            Text(
                                headerMid,
                                fontFamily = style.labelFont,
                                fontSize = 7.sp,
                                fontWeight = FontWeight.Bold,
                                letterSpacing = 1.2.sp,
                                color = style.ink.copy(alpha = 0.38f),
                            )
                            Spacer(Modifier.weight(1f))
                            Text(
                                headerRight,
                                fontFamily = style.labelFont,
                                fontSize = 8.sp,
                                fontWeight = FontWeight.Bold,
                                letterSpacing = 1.4.sp,
                                color = style.ink.copy(alpha = 0.62f),
                            )
                        }
                        Box(
                            Modifier.weight(1f).fillMaxWidth(),
                            contentAlignment = Alignment.Center,
                        ) {
                            BoxWithConstraints(contentAlignment = Alignment.Center) {
                                val ring = minOf(maxWidth - 12.dp, maxHeight - 6.dp).coerceIn(130.dp, 280.dp)
                                Box(Modifier.size(ring), contentAlignment = Alignment.Center) {
                                    Canvas(Modifier.matchParentSize()) {
                                        val c = center
                                        val radius = size.minDimension * 0.42f
                                        val stroke = 11.dp.toPx()
                                        drawCircle(
                                            color = style.accent.copy(alpha = 0.16f),
                                            radius = radius,
                                            center = c,
                                            style = Stroke(stroke),
                                        )
                                        drawCircle(
                                            color = style.ink.copy(alpha = 0.10f),
                                            radius = radius - 16.dp.toPx(),
                                            center = c,
                                            style = Stroke(1.dp.toPx()),
                                        )
                                        val sweep = 360f * progress.coerceIn(0f, 1f)
                                        if (sweep > 0f) {
                                            drawArc(
                                                brush = Brush.linearGradient(
                                                    listOf(style.accent, style.accentAlt),
                                                    start = Offset(c.x - radius, c.y - radius),
                                                    end = Offset(c.x + radius, c.y + radius),
                                                ),
                                                startAngle = -90f,
                                                sweepAngle = sweep,
                                                useCenter = false,
                                                style = Stroke(stroke, cap = StrokeCap.Round),
                                                topLeft = Offset(c.x - radius, c.y - radius),
                                                size = Size(radius * 2f, radius * 2f),
                                            )
                                            val angle = Math.toRadians((-90f + sweep).toDouble())
                                            val knob = Offset(
                                                c.x + cos(angle).toFloat() * radius,
                                                c.y + sin(angle).toFloat() * radius,
                                            )
                                            drawCircle(style.accent.copy(alpha = 0.22f), 12.dp.toPx(), knob)
                                            drawCircle(style.accent, 6.dp.toPx(), knob)
                                            drawCircle(style.inset, 2.4.dp.toPx(), knob)
                                        }
                                        // Small organic buds around the ring.
                                        for (index in 0 until 4) {
                                            val a = Math.toRadians((index * 90.0 + 45.0))
                                            val p = Offset(
                                                c.x + cos(a).toFloat() * (radius + 16.dp.toPx()),
                                                c.y + sin(a).toFloat() * (radius + 16.dp.toPx()),
                                            )
                                            drawCircle(style.accentAlt.copy(alpha = 0.35f), 3.2.dp.toPx(), p)
                                        }
                                    }
                                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                                        Text(
                                            if (isPomodoro) style.modePomo else natureTag,
                                            fontFamily = style.labelFont,
                                            fontSize = 7.5.sp,
                                            fontWeight = FontWeight.Bold,
                                            letterSpacing = 1.6.sp,
                                            color = style.ink.copy(alpha = 0.55f),
                                        )
                                        Spacer(Modifier.height(4.dp))
                                        Text(
                                            retroTimeText(displaySeconds),
                                            fontFamily = style.timerFont,
                                            fontSize = (ring.value * 0.20f).coerceAtMost(60f).sp,
                                            fontWeight = style.timerWeight,
                                            fontStyle = if (style.timerItalic) FontStyle.Italic else FontStyle.Normal,
                                            letterSpacing = style.timerSpacing.sp,
                                            color = style.ink,
                                            style = TextStyle(fontFeatureSettings = "tnum"),
                                            maxLines = 1,
                                        )
                                        Spacer(Modifier.height(4.dp))
                                        Text(
                                            natureStatus,
                                            fontFamily = style.labelFont,
                                            fontSize = 8.sp,
                                            fontWeight = FontWeight.Bold,
                                            letterSpacing = 1.sp,
                                            color = style.inkSoft,
                                        )
                                    }
                                }
                            }
                        }
                        Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
                            Text(
                                footerLeft,
                                fontFamily = style.labelFont,
                                fontSize = 8.sp,
                                fontWeight = FontWeight.Bold,
                                letterSpacing = 1.1.sp,
                                color = style.ink.copy(alpha = 0.72f),
                            )
                            Spacer(Modifier.weight(1f))
                            Box(Modifier.size(6.dp).clip(CircleShape).background(if (running) style.ink else style.ink.copy(alpha = 0.3f)))
                            Spacer(Modifier.width(5.dp))
                            Text(
                                if (running) "REC" else "READY",
                                fontFamily = style.labelFont,
                                fontSize = 8.sp,
                                fontWeight = FontWeight.Bold,
                                letterSpacing = 1.1.sp,
                                color = style.ink.copy(alpha = 0.72f),
                            )
                        }
                    }
                }
            }
            Spacer(Modifier.height(8.dp))
            Text(
                style.editLabel,
                modifier = Modifier
                    .align(Alignment.CenterHorizontally)
                    .clip(pill)
                    .clickable(onClick = actions.onEdit)
                    .padding(horizontal = 12.dp, vertical = 5.dp),
                fontFamily = style.labelFont,
                fontSize = 9.sp,
                fontWeight = FontWeight.Bold,
                letterSpacing = style.labelSpacing.sp,
                color = style.ink.copy(alpha = 0.8f),
            )
            Spacer(Modifier.height(4.dp))
            Column(
                Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(22.dp))
                    .background(style.panelTop.copy(alpha = 0.92f))
                    .border(1.5.dp, style.border, RoundedCornerShape(22.dp))
                    .padding(10.dp),
            ) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Text(
                        style.workingLabel,
                        fontFamily = style.labelFont,
                        fontSize = 8.sp,
                        fontWeight = FontWeight.Bold,
                        letterSpacing = style.labelSpacing.sp,
                        color = style.ink.copy(alpha = 0.64f),
                    )
                    Spacer(Modifier.weight(1f))
                    Text(
                        style.projectLabel,
                        fontFamily = style.labelFont,
                        fontSize = 7.sp,
                        fontWeight = FontWeight.Bold,
                        letterSpacing = 1.sp,
                        color = style.ink.copy(alpha = 0.36f),
                    )
                }
                Spacer(Modifier.height(5.dp))
                CategoryProjectPicker(
                    style = style,
                    state = state,
                    selectedProject = selectedProject,
                    onProject = actions.onProject,
                    backgroundColor = style.inset,
                    borderColor = style.border,
                    contentColor = style.ink,
                    borderWidth = 1.4.dp,
                    cornerRadius = 15.dp,
                )
                Spacer(Modifier.height(8.dp))
                Row(horizontalArrangement = Arrangement.spacedBy(9.dp), verticalAlignment = Alignment.CenterVertically) {
                    Box(
                        Modifier
                            .weight(1f)
                            .height(52.dp)
                            .clip(pill)
                            .background(style.accent)
                            .clickable(onClick = actions.onPrimary),
                        contentAlignment = Alignment.Center,
                    ) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            PlayPauseGlyph(running, style.accentInk, size = 18.dp)
                            Spacer(Modifier.width(8.dp))
                            Text(
                                label,
                                fontFamily = style.labelFont,
                                fontSize = 13.5.sp,
                                fontWeight = FontWeight.Black,
                                letterSpacing = style.labelSpacing.sp,
                                color = style.accentInk,
                            )
                        }
                    }
                    val showTimerStop = !isPomodoro && state.timer != null
                    val showPomodoroActions = isPomodoro && state.pomodoro.engaged
                    if (showPomodoroActions) {
                        SquareActionButton(
                            style = style, onClick = actions.onSkip, shape = CircleShape,
                            backgroundColor = style.inset, borderWidth = 1.5.dp, size = 52.dp,
                        ) { SkipGlyph(style.ink) }
                    }
                    if (showTimerStop || showPomodoroActions) {
                        SquareActionButton(
                            style = style, onClick = actions.onStop, shape = CircleShape,
                            backgroundColor = style.inset, borderWidth = 1.5.dp, size = 52.dp,
                        ) { StopGlyph(style.ink, size = 17.dp) }
                    }
                }
            }
            Spacer(Modifier.height(2.dp))
        }
    }
}


// ---------------------------------------------------------------------------
// Glass / Aurora: hyper-realistic Apple-style liquid glass.
// ---------------------------------------------------------------------------
@Composable
private fun LiquidGlassSurface(
    modifier: Modifier = Modifier,
    shape: Shape = RoundedCornerShape(26.dp),
    light: Boolean = false,
    accent: Color = Color.White,
    content: @Composable BoxScope.() -> Unit,
) {
    val topFill = if (light) Color.White.copy(alpha = 0.72f) else Color.White.copy(alpha = 0.20f)
    val midFill = if (light) Color.White.copy(alpha = 0.46f) else Color.White.copy(alpha = 0.10f)
    val bottomFill = if (light) Color.White.copy(alpha = 0.31f) else Color.White.copy(alpha = 0.055f)
    val rimBright = Color.White.copy(alpha = if (light) 0.98f else 0.86f)
    val rimMid = Color.White.copy(alpha = if (light) 0.52f else 0.30f)
    val rimEdge = if (light) Color(0xFF6886A8).copy(alpha = 0.34f) else Color.White.copy(alpha = 0.42f)
    val innerDark = Color.Black.copy(alpha = if (light) 0.12f else 0.28f)
    Box(
        modifier
            .shadow(18.dp, shape, clip = false)
            .clip(shape)
            .background(Brush.verticalGradient(listOf(topFill, midFill, bottomFill)))
            .border(1.25.dp, Brush.linearGradient(listOf(rimBright, rimMid, rimEdge, rimBright)), shape),
    ) {
        Canvas(Modifier.matchParentSize()) {
            drawRect(
                brush = Brush.radialGradient(
                    colors = listOf(Color.White.copy(alpha = if (light) 0.62f else 0.30f), Color.Transparent),
                    center = Offset(size.width * 0.16f, -size.height * 0.12f),
                    radius = size.width * 0.82f,
                ),
            )
            drawRect(
                brush = Brush.radialGradient(
                    colors = listOf(accent.copy(alpha = if (light) 0.20f else 0.19f), Color.Transparent),
                    center = Offset(size.width * 0.94f, size.height * 1.06f),
                    radius = size.width * 0.80f,
                ),
            )
            val sheen = Path().apply {
                moveTo(size.width * 0.04f, 0f)
                lineTo(size.width * 0.28f, 0f)
                lineTo(size.width * 0.15f, size.height)
                lineTo(-size.width * 0.08f, size.height)
                close()
            }
            drawPath(sheen, Color.White.copy(alpha = if (light) 0.20f else 0.085f))
            val lowerSheen = Path().apply {
                moveTo(size.width * 0.76f, 0f)
                lineTo(size.width * 0.86f, 0f)
                lineTo(size.width * 0.72f, size.height)
                lineTo(size.width * 0.62f, size.height)
                close()
            }
            drawPath(lowerSheen, accent.copy(alpha = if (light) 0.08f else 0.06f))
        }
        Box(
            Modifier
                .matchParentSize()
                .padding(1.4.dp)
                .clip(shape)
                .border(
                    0.9.dp,
                    Brush.verticalGradient(
                        listOf(innerDark, Color.Transparent, Color.White.copy(alpha = if (light) 0.34f else 0.20f)),
                    ),
                    shape,
                ),
        )
        content()
    }
}

@Composable
private fun LiquidGlassTimerLayout(
    style: RetroStyle,
    state: UiState,
    isPomodoro: Boolean,
    mode: FocusMode,
    running: Boolean,
    displaySeconds: Long,
    progress: Float,
    statusLine: String,
    footerLeft: String,
    headerLeft: String,
    headerMid: String,
    headerRight: String,
    selectedProject: ProjectOption?,
    fullScreen: Boolean,
    actions: CategoryTimerActions,
) {
    val label = categoryPrimaryLabel(style, state, isPomodoro, running)
    val light = style.bgTop.luminance() > 0.45f
    val ink = style.ink
    val pill = RoundedCornerShape(50)
    val rimBright = Color.White.copy(alpha = if (light) 0.98f else 0.88f)
    val rimSoft = Color.White.copy(alpha = if (light) 0.50f else 0.28f)
    val rimEdge = if (light) Color(0xFF6886A8).copy(alpha = 0.34f) else Color.White.copy(alpha = 0.40f)

    Box(Modifier.fillMaxSize().background(Brush.verticalGradient(listOf(style.bgTop, style.bgBottom)))) {
        Canvas(Modifier.matchParentSize()) {
            drawRetroBackground(style)
            // Soft luminous light-field behind the glass.
            val orbs = listOf(
                Triple(Offset(size.width * 0.02f, size.height * 0.10f), size.width * 1.02f, style.accent),
                Triple(Offset(size.width * 1.00f, size.height * 0.30f), size.width * 0.94f, style.accentAlt),
                Triple(Offset(size.width * 0.16f, size.height * 0.64f), size.width * 0.98f, style.accent),
                Triple(Offset(size.width * 0.88f, size.height * 0.94f), size.width * 1.05f, style.accentAlt),
            )
            orbs.forEach { (centerPoint, radius, color) ->
                drawCircle(
                    brush = Brush.radialGradient(
                        colors = listOf(
                            color.copy(alpha = if (light) 0.46f else 0.56f),
                            color.copy(alpha = if (light) 0.15f else 0.18f),
                            Color.Transparent,
                        ),
                        center = centerPoint,
                        radius = radius,
                    ),
                    radius = radius,
                    center = centerPoint,
                )
            }
            drawRect(
                brush = Brush.radialGradient(
                    colors = listOf(Color.White.copy(alpha = if (light) 0.55f else 0.18f), Color.Transparent),
                    center = Offset(size.width * 0.18f, size.height * 0.06f),
                    radius = size.width * 0.85f,
                ),
            )
        }
        Column(
            Modifier
                .fillMaxSize()
                .then(if (fullScreen) Modifier.windowInsetsPadding(WindowInsets.safeDrawing) else Modifier)
                .padding(horizontal = 15.dp, vertical = 10.dp),
        ) {
            // Floating glass brand island + separate circular controls.
            Row(verticalAlignment = Alignment.CenterVertically) {
                if (fullScreen) {
                    LiquidGlassSurface(
                        modifier = Modifier.height(46.dp),
                        shape = pill,
                        light = light,
                        accent = style.accent,
                    ) {
                        Box(
                            Modifier.clickable(onClick = actions.onExitFullScreen).padding(horizontal = 15.dp, vertical = 11.dp),
                        ) {
                            Text(
                                "EXIT",
                                fontFamily = style.labelFont,
                                fontSize = 8.5.sp,
                                fontWeight = FontWeight.Bold,
                                letterSpacing = 1.1.sp,
                                color = ink,
                            )
                        }
                    }
                    Spacer(Modifier.width(9.dp))
                }
                LiquidGlassSurface(
                    modifier = Modifier.height(48.dp),
                    shape = pill,
                    light = light,
                    accent = style.accent,
                ) {
                    Row(
                        Modifier.padding(horizontal = 8.dp, vertical = 7.dp),
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Box(
                            Modifier
                                .size(34.dp)
                                .clip(CircleShape)
                                .background(
                                    Brush.radialGradient(
                                        listOf(
                                            Color.White.copy(alpha = if (light) 0.82f else 0.34f),
                                            Color.White.copy(alpha = if (light) 0.24f else 0.08f),
                                        ),
                                        center = Offset(10.dp.value, 8.dp.value),
                                        radius = 26f,
                                    ),
                                )
                                .border(1.dp, Color.White.copy(alpha = if (light) 0.95f else 0.58f), CircleShape),
                            contentAlignment = Alignment.Center,
                        ) {
                            Text(
                                "K",
                                fontFamily = style.titleFont,
                                fontSize = 13.sp,
                                fontWeight = FontWeight.Bold,
                                color = ink,
                            )
                        }
                        Spacer(Modifier.width(8.dp))
                        Column {
                            Text(
                                style.brandTitle,
                                fontFamily = style.titleFont,
                                fontSize = 14.sp,
                                fontWeight = FontWeight.Bold,
                                letterSpacing = style.brandSpacing.sp,
                                color = ink,
                            )
                            Text(
                                style.brandSubtitle,
                                fontFamily = style.labelFont,
                                fontSize = 6.4.sp,
                                fontWeight = FontWeight.Bold,
                                letterSpacing = 1.1.sp,
                                color = ink.copy(alpha = 0.68f),
                            )
                        }
                    }
                }
                Spacer(Modifier.weight(1f))
                if (fullScreen) {
                    LiquidGlassSurface(
                        modifier = Modifier.height(46.dp),
                        shape = pill,
                        light = light,
                        accent = style.accent,
                    ) {
                        Row(
                            Modifier.padding(horizontal = 12.dp, vertical = 11.dp),
                            verticalAlignment = Alignment.CenterVertically,
                        ) {
                            Box(Modifier.size(5.dp).clip(CircleShape).background(if (running) style.accent else ink.copy(alpha = 0.4f)))
                            Spacer(Modifier.width(5.dp))
                            Text(
                                if (running) "REC" else "READY",
                                fontFamily = style.labelFont,
                                fontSize = 7.5.sp,
                                fontWeight = FontWeight.Bold,
                                letterSpacing = 0.9.sp,
                                color = ink.copy(alpha = 0.82f),
                            )
                        }
                    }
                } else {
                    LiquidGlassSurface(
                        modifier = Modifier.height(44.dp),
                        shape = pill,
                        light = light,
                        accent = style.accent,
                    ) {
                        Row(
                            Modifier.padding(horizontal = 10.dp, vertical = 10.dp),
                            verticalAlignment = Alignment.CenterVertically,
                        ) {
                            Box(Modifier.size(5.dp).clip(CircleShape).background(ink))
                            Spacer(Modifier.width(4.dp))
                            Text(
                                if (state.offline) "OFFLINE" else "SYNC",
                                fontFamily = style.labelFont,
                                fontSize = 7.sp,
                                fontWeight = FontWeight.Bold,
                                letterSpacing = 0.7.sp,
                                color = ink,
                            )
                        }
                    }
                    Spacer(Modifier.width(7.dp))
                    LiquidGlassSurface(
                        modifier = Modifier.size(44.dp),
                        shape = CircleShape,
                        light = light,
                        accent = style.accent,
                    ) {
                        Box(
                            Modifier.fillMaxSize().clickable(onClick = actions.onOpenSettings),
                            contentAlignment = Alignment.Center,
                        ) {
                            Text(
                                state.initials.ifEmpty { "AC" },
                                fontFamily = style.labelFont,
                                fontSize = 8.5.sp,
                                fontWeight = FontWeight.Bold,
                                color = ink,
                            )
                        }
                    }
                }
            }
            Spacer(Modifier.height(10.dp))
            Row(verticalAlignment = Alignment.CenterVertically) {
                Column(Modifier.weight(1f)) {
                    Text(
                        "Focus",
                        fontFamily = style.titleFont,
                        fontSize = 28.sp,
                        fontWeight = FontWeight.SemiBold,
                        letterSpacing = (-0.7).sp,
                        color = ink,
                    )
                    Spacer(Modifier.height(1.dp))
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Box(Modifier.size(6.dp).clip(CircleShape).background(style.accent))
                        Spacer(Modifier.width(5.dp))
                        Text(
                            statusLine,
                            fontFamily = style.labelFont,
                            fontSize = 8.5.sp,
                            fontWeight = FontWeight.Bold,
                            letterSpacing = 0.9.sp,
                            color = ink.copy(alpha = 0.74f),
                        )
                    }
                }
                LiquidGlassSurface(
                    modifier = Modifier.height(40.dp),
                    shape = RoundedCornerShape(20.dp),
                    light = light,
                    accent = style.accent,
                ) {
                    Row(
                        Modifier.padding(3.dp),
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        listOf(FocusMode.STOPWATCH to style.modeTimer, FocusMode.POMODORO to style.modePomo).forEach { (itemMode, itemLabel) ->
                            val selected = itemMode == mode
                            Box(
                                Modifier
                                    .height(34.dp)
                                    .clip(RoundedCornerShape(17.dp))
                                    .then(
                                        if (selected) {
                                            Modifier
                                                .background(Brush.verticalGradient(listOf(style.accent, style.accentAlt)))
                                                .border(0.8.dp, Color.White.copy(alpha = 0.62f), RoundedCornerShape(17.dp))
                                        } else {
                                            Modifier
                                        },
                                    )
                                    .clickable { actions.onSelectMode(itemMode) }
                                    .padding(horizontal = 11.dp),
                                contentAlignment = Alignment.Center,
                            ) {
                                Text(
                                    itemLabel,
                                    fontFamily = style.labelFont,
                                    fontSize = 9.sp,
                                    fontWeight = FontWeight.Bold,
                                    letterSpacing = 0.5.sp,
                                    color = if (selected) style.accentInk else ink.copy(alpha = 0.72f),
                                )
                            }
                        }
                    }
                }
                if (!fullScreen) {
                    Spacer(Modifier.width(7.dp))
                    LiquidGlassSurface(
                        modifier = Modifier.size(40.dp),
                        shape = CircleShape,
                        light = light,
                        accent = style.accent,
                    ) {
                        Box(
                            Modifier.fillMaxSize().clickable { actions.onEnterFullScreen(mode) },
                            contentAlignment = Alignment.Center,
                        ) { FullscreenCorners(ink) }
                    }
                }
            }
            // Hyper-real refractive glass orb.
            Box(Modifier.weight(1f).fillMaxWidth(), contentAlignment = Alignment.Center) {
                BoxWithConstraints(contentAlignment = Alignment.Center) {
                    val orb = minOf(maxWidth - 2.dp, maxHeight - 10.dp).coerceIn(200.dp, 356.dp)
                    Box(Modifier.size(orb), contentAlignment = Alignment.Center) {
                        Canvas(Modifier.matchParentSize()) {
                            val c = center
                            val haloR = size.minDimension * 0.62f
                            drawCircle(
                                brush = Brush.radialGradient(
                                    colors = listOf(
                                        style.accent.copy(alpha = if (light) 0.32f else 0.46f),
                                        style.accentAlt.copy(alpha = if (light) 0.12f else 0.18f),
                                        Color.Transparent,
                                    ),
                                    center = c,
                                    radius = haloR,
                                ),
                                radius = haloR,
                                center = c,
                            )
                            drawCircle(
                                brush = Brush.radialGradient(
                                    colors = listOf(style.accentAlt.copy(alpha = 0.24f), Color.Transparent),
                                    center = Offset(c.x + size.minDimension * 0.16f, c.y + size.minDimension * 0.18f),
                                    radius = haloR * 0.65f,
                                ),
                                radius = haloR * 0.65f,
                                center = Offset(c.x + size.minDimension * 0.16f, c.y + size.minDimension * 0.18f),
                            )
                        }
                        Box(
                            modifier = Modifier
                                .fillMaxSize()
                                .shadow(26.dp, CircleShape, clip = false)
                                .clip(CircleShape)
                                .background(
                                    Brush.verticalGradient(
                                        listOf(
                                            if (light) Color.White.copy(alpha = 0.52f) else Color.White.copy(alpha = 0.17f),
                                            style.panelTop.copy(alpha = if (light) 0.28f else 0.26f),
                                            style.panelBottom.copy(alpha = if (light) 0.42f else 0.62f),
                                        ),
                                    ),
                                )
                                .border(
                                    1.4.dp,
                                    Brush.linearGradient(
                                        listOf(rimBright, rimSoft, rimEdge, rimBright),
                                    ),
                                    CircleShape,
                                ),
                            contentAlignment = Alignment.Center,
                        ) {
                            Canvas(Modifier.matchParentSize()) {
                                val c = center
                                val R = size.minDimension / 2f
                                // Interior refraction field.
                                drawRect(
                                    brush = Brush.radialGradient(
                                        colors = listOf(
                                            style.accent.copy(alpha = if (light) 0.36f else 0.46f),
                                            Color.Transparent,
                                        ),
                                        center = Offset(c.x + R * 0.34f, c.y + R * 0.48f),
                                        radius = R * 1.12f,
                                    ),
                                )
                                drawRect(
                                    brush = Brush.radialGradient(
                                        colors = listOf(
                                            style.accentAlt.copy(alpha = if (light) 0.30f else 0.40f),
                                            Color.Transparent,
                                        ),
                                        center = Offset(c.x - R * 0.34f, c.y - R * 0.42f),
                                        radius = R * 1.18f,
                                    ),
                                )
                                drawRect(
                                    brush = Brush.radialGradient(
                                        colors = listOf(
                                            Color.White.copy(alpha = if (light) 0.72f else 0.34f),
                                            Color.Transparent,
                                        ),
                                        center = Offset(c.x - R * 0.34f, c.y - R * 0.56f),
                                        radius = R * 0.86f,
                                    ),
                                )
                                drawRect(
                                    brush = Brush.radialGradient(
                                        colors = listOf(
                                            Color.Transparent,
                                            Color.Transparent,
                                            Color.Black.copy(alpha = if (light) 0.10f else 0.26f),
                                        ),
                                        center = c,
                                        radius = R * 1.18f,
                                    ),
                                )
                                // Lens ring / glass thickness around the edge.
                                drawCircle(
                                    brush = Brush.sweepGradient(
                                        listOf(
                                            style.accentAlt.copy(alpha = 0.38f),
                                            Color.White.copy(alpha = 0.20f),
                                            style.accent.copy(alpha = 0.36f),
                                            Color.White.copy(alpha = 0.24f),
                                            style.accentAlt.copy(alpha = 0.38f),
                                        ),
                                        center = c,
                                    ),
                                    radius = R - 11.dp.toPx(),
                                    center = c,
                                    style = Stroke(16.dp.toPx()),
                                )
                                drawCircle(
                                    color = Color.Black.copy(alpha = if (light) 0.11f else 0.24f),
                                    radius = R - 22.dp.toPx(),
                                    center = c,
                                    style = Stroke(1.6.dp.toPx()),
                                )
                                drawCircle(
                                    color = Color.White.copy(alpha = if (light) 0.54f else 0.30f),
                                    radius = R - 25.dp.toPx(),
                                    center = c,
                                    style = Stroke(1.dp.toPx()),
                                )
                                // Glass progress track with inset shadow.
                                val trackR = R - 44.dp.toPx()
                                val trackStroke = 20.dp.toPx()
                                drawCircle(
                                    color = Color.Black.copy(alpha = if (light) 0.11f else 0.24f),
                                    radius = trackR,
                                    center = c,
                                    style = Stroke(trackStroke + 5.dp.toPx()),
                                )
                                drawCircle(
                                    brush = Brush.sweepGradient(
                                        listOf(
                                            Color.White.copy(alpha = if (light) 0.76f else 0.36f),
                                            Color.White.copy(alpha = if (light) 0.28f else 0.08f),
                                            Color.White.copy(alpha = if (light) 0.62f else 0.26f),
                                            Color.White.copy(alpha = if (light) 0.28f else 0.08f),
                                            Color.White.copy(alpha = if (light) 0.76f else 0.36f),
                                        ),
                                        center = c,
                                    ),
                                    radius = trackR,
                                    center = c,
                                    style = Stroke(trackStroke),
                                )
                                drawCircle(
                                    color = Color.White.copy(alpha = if (light) 0.50f else 0.24f),
                                    radius = trackR - trackStroke * 0.32f,
                                    center = c,
                                    style = Stroke(1.1.dp.toPx()),
                                )
                                val sweep = 360f * progress.coerceIn(0f, 1f)
                                if (sweep > 0f) {
                                    drawArc(
                                        color = style.accent.copy(alpha = 0.20f),
                                        startAngle = -90f,
                                        sweepAngle = sweep,
                                        useCenter = false,
                                        topLeft = Offset(c.x - trackR, c.y - trackR),
                                        size = Size(trackR * 2f, trackR * 2f),
                                        style = Stroke(trackStroke + 22.dp.toPx(), cap = StrokeCap.Round),
                                    )
                                    drawArc(
                                        color = style.accent.copy(alpha = 0.36f),
                                        startAngle = -90f,
                                        sweepAngle = sweep,
                                        useCenter = false,
                                        topLeft = Offset(c.x - trackR, c.y - trackR),
                                        size = Size(trackR * 2f, trackR * 2f),
                                        style = Stroke(trackStroke + 10.dp.toPx(), cap = StrokeCap.Round),
                                    )
                                    drawArc(
                                        brush = Brush.linearGradient(
                                            colors = listOf(style.accent, style.accentAlt, Color.White.copy(alpha = 0.95f)),
                                            start = Offset(c.x - trackR, c.y - trackR),
                                            end = Offset(c.x + trackR, c.y + trackR),
                                        ),
                                        startAngle = -90f,
                                        sweepAngle = sweep,
                                        useCenter = false,
                                        topLeft = Offset(c.x - trackR, c.y - trackR),
                                        size = Size(trackR * 2f, trackR * 2f),
                                        style = Stroke(trackStroke, cap = StrokeCap.Round),
                                    )
                                    drawArc(
                                        color = Color.White.copy(alpha = 0.78f),
                                        startAngle = -90f,
                                        sweepAngle = minOf(sweep, 96f),
                                        useCenter = false,
                                        topLeft = Offset(c.x - trackR + 4.6.dp.toPx(), c.y - trackR + 4.6.dp.toPx()),
                                        size = Size((trackR - 4.6.dp.toPx()) * 2f, (trackR - 4.6.dp.toPx()) * 2f),
                                        style = Stroke(3.2.dp.toPx(), cap = StrokeCap.Round),
                                    )
                                    val angle = Math.toRadians((-90f + sweep).toDouble())
                                    val knob = Offset(
                                        c.x + cos(angle).toFloat() * trackR,
                                        c.y + sin(angle).toFloat() * trackR,
                                    )
                                    drawCircle(style.accent.copy(alpha = 0.46f), 21.dp.toPx(), knob)
                                    drawCircle(style.accentAlt.copy(alpha = 0.24f), 15.dp.toPx(), knob)
                                    drawCircle(Color.White.copy(alpha = 0.96f), 10.dp.toPx(), knob)
                                    drawCircle(style.accent, 5.2.dp.toPx(), knob)
                                    drawCircle(Color.White.copy(alpha = 0.78f), 1.9.dp.toPx(), knob - Offset(1.6.dp.toPx(), 1.6.dp.toPx()))
                                }
                                // Broad specular crescents over the glass dome.
                                drawArc(
                                    color = Color.White.copy(alpha = if (light) 0.82f else 0.52f),
                                    startAngle = 204f,
                                    sweepAngle = 82f,
                                    useCenter = false,
                                    topLeft = Offset(c.x - R * 0.84f, c.y - R * 0.84f),
                                    size = Size(R * 1.68f, R * 1.68f),
                                    style = Stroke(9.dp.toPx(), cap = StrokeCap.Round),
                                )
                                drawArc(
                                    color = Color.White.copy(alpha = if (light) 0.34f else 0.18f),
                                    startAngle = 197f,
                                    sweepAngle = 102f,
                                    useCenter = false,
                                    topLeft = Offset(c.x - R * 0.88f, c.y - R * 0.88f),
                                    size = Size(R * 1.76f, R * 1.76f),
                                    style = Stroke(4.dp.toPx(), cap = StrokeCap.Round),
                                )
                                drawArc(
                                    brush = Brush.linearGradient(
                                        listOf(style.accentAlt.copy(alpha = 0.42f), Color.White.copy(alpha = 0.28f)),
                                    ),
                                    startAngle = 22f,
                                    sweepAngle = 62f,
                                    useCenter = false,
                                    topLeft = Offset(c.x - R * 0.79f, c.y - R * 0.79f),
                                    size = Size(R * 1.58f, R * 1.58f),
                                    style = Stroke(4.4.dp.toPx(), cap = StrokeCap.Round),
                                )
                                drawCircle(
                                    color = Color.White.copy(alpha = if (light) 0.92f else 0.72f),
                                    radius = 3.8.dp.toPx(),
                                    center = Offset(c.x - R * 0.43f, c.y - R * 0.60f),
                                )
                                drawCircle(
                                    color = Color.White.copy(alpha = 0.46f),
                                    radius = 2.dp.toPx(),
                                    center = Offset(c.x - R * 0.30f, c.y - R * 0.66f),
                                )
                            }
                            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                                LiquidGlassSurface(
                                    modifier = Modifier.height(24.dp),
                                    shape = pill,
                                    light = light,
                                    accent = style.accent,
                                ) {
                                    Box(
                                        Modifier.padding(horizontal = 10.dp, vertical = 5.dp),
                                    ) {
                                        Text(
                                            if (isPomodoro) style.modePomo else headerLeft,
                                            fontFamily = style.labelFont,
                                            fontSize = 7.sp,
                                            fontWeight = FontWeight.Bold,
                                            letterSpacing = 1.5.sp,
                                            color = ink.copy(alpha = 0.78f),
                                        )
                                    }
                                }
                                Spacer(Modifier.height(6.dp))
                                Text(
                                    retroTimeText(displaySeconds),
                                    fontFamily = style.timerFont,
                                    fontSize = (orb.value * 0.205f).coerceAtMost(66f).sp,
                                    fontWeight = style.timerWeight,
                                    fontStyle = if (style.timerItalic) FontStyle.Italic else FontStyle.Normal,
                                    letterSpacing = style.timerSpacing.sp,
                                    color = ink,
                                    style = TextStyle(
                                        fontFeatureSettings = "tnum",
                                        shadow = Shadow(
                                            color = style.accent.copy(alpha = if (light) 0.22f else 0.48f),
                                            blurRadius = 16f,
                                        ),
                                    ),
                                    maxLines = 1,
                                )
                                Spacer(Modifier.height(5.dp))
                                Text(
                                    footerLeft,
                                    fontFamily = style.labelFont,
                                    fontSize = 8.sp,
                                    fontWeight = FontWeight.Bold,
                                    letterSpacing = 1.1.sp,
                                    color = ink.copy(alpha = 0.74f),
                                )
                            }
                            Box(
                                Modifier.matchParentSize().border(
                                    1.6.dp,
                                    Brush.linearGradient(listOf(rimBright, rimSoft, rimEdge, rimBright)),
                                    CircleShape,
                                ),
                            )
                        }
                    }
                }
            }
            Row(
                Modifier.fillMaxWidth().padding(horizontal = 4.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                LiquidGlassSurface(
                    modifier = Modifier.height(26.dp),
                    shape = pill,
                    light = light,
                    accent = style.accent,
                ) {
                    Row(
                        Modifier.padding(horizontal = 10.dp, vertical = 5.dp),
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Box(Modifier.size(5.dp).clip(CircleShape).background(if (running) style.accent else ink.copy(alpha = 0.4f)))
                        Spacer(Modifier.width(5.dp))
                        Text(
                            if (running) "LIVE" else "READY",
                            fontFamily = style.labelFont,
                            fontSize = 7.5.sp,
                            fontWeight = FontWeight.Bold,
                            letterSpacing = 1.sp,
                            color = ink.copy(alpha = 0.82f),
                        )
                    }
                }
                Spacer(Modifier.weight(1f))
                LiquidGlassSurface(
                    modifier = Modifier.height(26.dp),
                    shape = pill,
                    light = light,
                    accent = style.accent,
                ) {
                    Box(Modifier.padding(horizontal = 10.dp, vertical = 5.dp)) {
                        Text(
                            "LIQUID GLASS",
                            fontFamily = style.labelFont,
                            fontSize = 7.sp,
                            fontWeight = FontWeight.Bold,
                            letterSpacing = 1.3.sp,
                            color = ink.copy(alpha = 0.64f),
                        )
                    }
                }
            }
            Spacer(Modifier.height(6.dp))
            LiquidGlassSurface(
                modifier = Modifier.align(Alignment.CenterHorizontally),
                shape = pill,
                light = light,
                accent = style.accent,
            ) {
                Box(
                    Modifier.clickable(onClick = actions.onEdit).padding(horizontal = 14.dp, vertical = 7.dp),
                    contentAlignment = Alignment.Center,
                ) {
                    Text(
                        style.editLabel,
                        fontFamily = style.labelFont,
                        fontSize = 8.5.sp,
                        fontWeight = FontWeight.Bold,
                        letterSpacing = 1.sp,
                        color = ink,
                    )
                }
            }
            Spacer(Modifier.height(6.dp))
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text(
                    style.projectLabel,
                    modifier = Modifier.width(62.dp),
                    fontFamily = style.labelFont,
                    fontSize = 7.5.sp,
                    fontWeight = FontWeight.Bold,
                    letterSpacing = 1.1.sp,
                    color = ink.copy(alpha = 0.68f),
                )
                LiquidGlassSurface(
                    modifier = Modifier.weight(1f).height(46.dp),
                    shape = RoundedCornerShape(23.dp),
                    light = light,
                    accent = style.accent,
                ) {
                    Box(Modifier.fillMaxSize(), contentAlignment = Alignment.CenterStart) {
                        CategoryProjectPicker(
                            style = style,
                            state = state,
                            selectedProject = selectedProject,
                            onProject = actions.onProject,
                            modifier = Modifier.fillMaxWidth(),
                            backgroundColor = Color.Transparent,
                            borderColor = Color.Transparent,
                            contentColor = ink,
                            borderWidth = 0.dp,
                            cornerRadius = 23.dp,
                            textSize = 12.5.sp,
                        )
                    }
                }
            }
            Spacer(Modifier.height(9.dp))
            Row(horizontalArrangement = Arrangement.spacedBy(9.dp), verticalAlignment = Alignment.CenterVertically) {
                Box(
                    Modifier
                        .weight(1f)
                        .height(56.dp)
                        .shadow(16.dp, pill, clip = false)
                        .clip(pill)
                        .background(Brush.verticalGradient(listOf(style.accent, style.accentAlt)))
                        .border(
                            1.2.dp,
                            Brush.verticalGradient(
                                listOf(Color.White.copy(alpha = 0.86f), Color.White.copy(alpha = 0.14f)),
                            ),
                            pill,
                        )
                        .clickable(onClick = actions.onPrimary),
                    contentAlignment = Alignment.Center,
                ) {
                    Canvas(Modifier.matchParentSize()) {
                        drawRect(
                            brush = Brush.radialGradient(
                                colors = listOf(Color.White.copy(alpha = 0.36f), Color.Transparent),
                                center = Offset(size.width * 0.16f, 0f),
                                radius = size.width * 0.7f,
                            ),
                        )
                        val gloss = Path().apply {
                            moveTo(size.width * 0.12f, 0f)
                            lineTo(size.width * 0.36f, 0f)
                            lineTo(size.width * 0.28f, size.height)
                            lineTo(size.width * 0.04f, size.height)
                            close()
                        }
                        drawPath(gloss, Color.White.copy(alpha = 0.16f))
                    }
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        PlayPauseGlyph(running, style.accentInk, size = 19.dp)
                        Spacer(Modifier.width(8.dp))
                        Text(
                            label,
                            fontFamily = style.labelFont,
                            fontSize = 14.sp,
                            fontWeight = FontWeight.Bold,
                            letterSpacing = 0.8.sp,
                            color = style.accentInk,
                        )
                    }
                }
                val showTimerStop = !isPomodoro && state.timer != null
                val showPomodoroActions = isPomodoro && state.pomodoro.engaged
                if (showPomodoroActions) {
                    LiquidGlassSurface(
                        modifier = Modifier.size(56.dp),
                        shape = CircleShape,
                        light = light,
                        accent = style.accent,
                    ) {
                        Box(
                            Modifier.fillMaxSize().clickable(onClick = actions.onSkip),
                            contentAlignment = Alignment.Center,
                        ) { SkipGlyph(ink, size = 18.dp) }
                    }
                }
                if (showTimerStop || showPomodoroActions) {
                    LiquidGlassSurface(
                        modifier = Modifier.size(56.dp),
                        shape = CircleShape,
                        light = light,
                        accent = style.accent,
                    ) {
                        Box(
                            Modifier.fillMaxSize().clickable(onClick = actions.onStop),
                            contentAlignment = Alignment.Center,
                        ) { StopGlyph(ink, size = 17.dp) }
                    }
                }
            }
            Spacer(Modifier.height(2.dp))
        }
    }
}

// ---------------------------------------------------------------------------
// Tactile / Skeuomorphic: physical housing, bevels, recessed screen & screws.
// ---------------------------------------------------------------------------
@Composable
private fun TactileHardwareTimerLayout(
    style: RetroStyle,
    state: UiState,
    isPomodoro: Boolean,
    mode: FocusMode,
    running: Boolean,
    displaySeconds: Long,
    progress: Float,
    statusLine: String,
    footerLeft: String,
    headerLeft: String,
    headerMid: String,
    headerRight: String,
    selectedProject: ProjectOption?,
    fullScreen: Boolean,
    actions: CategoryTimerActions,
) {
    val label = categoryPrimaryLabel(style, state, isPomodoro, running)
    val housingShape = RoundedCornerShape(30.dp)
    val screenShape = RoundedCornerShape(18.dp)
    Box(Modifier.fillMaxSize().background(Brush.verticalGradient(listOf(style.bgTop, style.bgBottom)))) {
        Canvas(Modifier.matchParentSize()) { drawRetroBackground(style) }
        Box(
            Modifier
                .fillMaxSize()
                .then(if (fullScreen) Modifier.windowInsetsPadding(WindowInsets.safeDrawing) else Modifier)
                .padding(10.dp)
                .clip(housingShape)
                .background(Brush.verticalGradient(listOf(style.panelTop, style.panelBottom)))
                .border(3.5.dp, style.border, housingShape),
        ) {
            Canvas(Modifier.matchParentSize()) {
                val inset = 4.dp.toPx()
                drawRoundRect(
                    color = Color.White.copy(alpha = 0.13f),
                    topLeft = Offset(inset, inset),
                    size = Size(size.width - inset * 2f, size.height - inset * 2f),
                    cornerRadius = CornerRadius(25.dp.toPx(), 25.dp.toPx()),
                    style = Stroke(2.dp.toPx()),
                )
                drawRoundRect(
                    color = Color.Black.copy(alpha = 0.26f),
                    topLeft = Offset(2.dp.toPx(), 2.dp.toPx()),
                    size = Size(size.width - 4.dp.toPx(), size.height - 4.dp.toPx()),
                    cornerRadius = CornerRadius(27.dp.toPx(), 27.dp.toPx()),
                    style = Stroke(2.dp.toPx()),
                )
                val sInset = 15.dp.toPx()
                val screws = listOf(
                    Offset(sInset, sInset),
                    Offset(size.width - sInset, sInset),
                    Offset(sInset, size.height - sInset),
                    Offset(size.width - sInset, size.height - sInset),
                )
                screws.forEach { point ->
                    drawCircle(style.border.copy(alpha = 0.55f), 4.6.dp.toPx(), point)
                    drawCircle(Color.White.copy(alpha = 0.16f), 3.4.dp.toPx(), point - Offset(0.8.dp.toPx(), 0.8.dp.toPx()))
                    drawLine(
                        style.ink.copy(alpha = 0.42f),
                        point - Offset(2.6.dp.toPx(), 0f),
                        point + Offset(2.6.dp.toPx(), 0f),
                        1.2.dp.toPx(),
                    )
                }
            }
            Column(Modifier.fillMaxSize().padding(start = 18.dp, end = 18.dp, top = 15.dp, bottom = 12.dp)) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    if (fullScreen) {
                        Box(
                            Modifier
                                .clip(RoundedCornerShape(9.dp))
                                .background(Brush.verticalGradient(listOf(style.inset, style.panelBottom)))
                                .border(2.dp, style.border, RoundedCornerShape(9.dp))
                                .clickable(onClick = actions.onExitFullScreen)
                                .padding(horizontal = 10.dp, vertical = 6.dp),
                        ) {
                            Text(
                                "EXIT",
                                fontFamily = style.labelFont,
                                fontSize = 8.5.sp,
                                fontWeight = FontWeight.Black,
                                letterSpacing = 1.sp,
                                color = style.ink,
                            )
                        }
                        Spacer(Modifier.width(9.dp))
                    }
                    if (!fullScreen) {
                        Box(
                            Modifier
                                .size(30.dp)
                                .clip(CircleShape)
                                .background(Brush.verticalGradient(listOf(style.accent, style.accentAlt)))
                                .border(2.2.dp, style.border, CircleShape),
                            contentAlignment = Alignment.Center,
                        ) {
                            Text(
                                "K",
                                fontFamily = style.titleFont,
                                fontSize = 12.sp,
                                fontWeight = FontWeight.Black,
                                color = style.accentInk,
                            )
                        }
                        Spacer(Modifier.width(8.dp))
                    }
                    Column {
                        Text(
                            style.brandTitle,
                            fontFamily = style.titleFont,
                            fontSize = 16.sp,
                            fontWeight = FontWeight.Black,
                            letterSpacing = style.brandSpacing.sp,
                            color = style.bgInk,
                        )
                        Text(
                            style.brandSubtitle,
                            fontFamily = style.labelFont,
                            fontSize = 6.5.sp,
                            fontWeight = FontWeight.Bold,
                            letterSpacing = 1.2.sp,
                            color = style.bgInkSoft,
                        )
                    }
                    Spacer(Modifier.weight(1f))
                    if (!fullScreen) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Box(Modifier.size(6.dp).clip(CircleShape).background(style.accent))
                            Spacer(Modifier.width(4.dp))
                            Text(
                                if (state.offline) "OFFLINE" else "SYNC",
                                fontFamily = style.labelFont,
                                fontSize = 7.sp,
                                fontWeight = FontWeight.Bold,
                                letterSpacing = 0.8.sp,
                                color = style.bgInkSoft,
                            )
                            Spacer(Modifier.width(8.dp))
                            Box(
                                Modifier
                                    .size(32.dp)
                                    .clip(CircleShape)
                                    .background(Brush.verticalGradient(listOf(style.inset, style.panelBottom)))
                                    .border(2.2.dp, style.border, CircleShape)
                                    .clickable(onClick = actions.onOpenSettings),
                                contentAlignment = Alignment.Center,
                            ) {
                                Text(
                                    state.initials.ifEmpty { "AC" },
                                    fontFamily = style.labelFont,
                                    fontSize = 8.5.sp,
                                    fontWeight = FontWeight.Black,
                                    color = style.ink,
                                )
                            }
                        }
                    } else {
                        Text(
                            if (running) "REC" else "READY",
                            fontFamily = style.labelFont,
                            fontSize = 8.sp,
                            fontWeight = FontWeight.Bold,
                            letterSpacing = style.labelSpacing.sp,
                            color = style.bgInkSoft,
                        )
                    }
                }
                Spacer(Modifier.height(8.dp))
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Column(Modifier.weight(1f)) {
                        Text(
                            "FOCUS",
                            fontFamily = style.titleFont,
                            fontSize = 23.sp,
                            fontWeight = FontWeight.Black,
                            letterSpacing = style.titleSpacing.sp,
                            color = style.bgInk,
                        )
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Box(Modifier.size(6.dp).clip(CircleShape).background(style.accent))
                            Spacer(Modifier.width(5.dp))
                            Text(
                                statusLine,
                                fontFamily = style.labelFont,
                                fontSize = 8.sp,
                                fontWeight = FontWeight.Bold,
                                letterSpacing = style.labelSpacing.sp,
                                color = style.bgInkSoft,
                            )
                        }
                    }
                    Row(
                        Modifier
                            .clip(RoundedCornerShape(10.dp))
                            .background(style.inset.copy(alpha = 0.75f))
                            .border(2.dp, style.border, RoundedCornerShape(10.dp))
                            .padding(3.dp),
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        listOf(FocusMode.STOPWATCH to style.modeTimer, FocusMode.POMODORO to style.modePomo).forEach { (itemMode, itemLabel) ->
                            val selected = itemMode == mode
                            Box(
                                Modifier
                                    .clip(RoundedCornerShape(7.dp))
                                    .background(if (selected) style.accent else Color.Transparent)
                                    .clickable { actions.onSelectMode(itemMode) }
                                    .padding(horizontal = 9.dp, vertical = 6.dp),
                            ) {
                                Text(
                                    itemLabel,
                                    fontFamily = style.labelFont,
                                    fontSize = 9.sp,
                                    fontWeight = if (selected) FontWeight.Black else FontWeight.Bold,
                                    letterSpacing = 0.5.sp,
                                    color = if (selected) style.accentInk else style.ink.copy(alpha = 0.60f),
                                )
                            }
                        }
                    }
                    if (!fullScreen) {
                        Spacer(Modifier.width(6.dp))
                        SquareActionButton(
                            style = style,
                            onClick = { actions.onEnterFullScreen(mode) },
                            shape = RoundedCornerShape(9.dp),
                            backgroundColor = style.inset,
                            borderWidth = 2.dp,
                            size = 34.dp,
                        ) { FullscreenCorners(style.ink) }
                    }
                }
                Spacer(Modifier.height(8.dp))
                Box(
                    Modifier
                        .weight(1f)
                        .fillMaxWidth()
                        .clip(screenShape)
                        .background(Brush.verticalGradient(listOf(style.inset, style.bgBottom)))
                        .border(3.dp, style.border, screenShape),
                ) {
                    Column(
                        Modifier.fillMaxSize().padding(horizontal = 12.dp, vertical = 10.dp),
                        horizontalAlignment = Alignment.CenterHorizontally,
                    ) {
                        Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
                            Text(
                                headerLeft,
                                fontFamily = style.labelFont,
                                fontSize = 7.5.sp,
                                fontWeight = FontWeight.Bold,
                                letterSpacing = 1.4.sp,
                                color = style.ink.copy(alpha = 0.62f),
                            )
                            Spacer(Modifier.weight(1f))
                            Text(
                                headerMid,
                                fontFamily = style.labelFont,
                                fontSize = 6.5.sp,
                                fontWeight = FontWeight.Bold,
                                letterSpacing = 1.2.sp,
                                color = style.ink.copy(alpha = 0.36f),
                            )
                            Spacer(Modifier.weight(1f))
                            Text(
                                headerRight,
                                fontFamily = style.labelFont,
                                fontSize = 7.5.sp,
                                fontWeight = FontWeight.Bold,
                                letterSpacing = 1.4.sp,
                                color = style.ink.copy(alpha = 0.62f),
                            )
                        }
                        Canvas(Modifier.weight(1f).fillMaxWidth()) {
                            drawStyledDial(style, displaySeconds, progress)
                        }
                        Spacer(Modifier.height(2.dp))
                        Box(
                            Modifier
                                .fillMaxWidth()
                                .height(66.dp)
                                .clip(RoundedCornerShape(9.dp))
                                .background(style.inset)
                                .border(2.dp, style.border, RoundedCornerShape(9.dp))
                                .padding(horizontal = 12.dp, vertical = 5.dp),
                            contentAlignment = Alignment.Center,
                        ) {
                            when (style.digitStyle) {
                                RetroDigitStyle.FLIP -> {
                                    Row(
                                        horizontalArrangement = Arrangement.spacedBy(3.dp),
                                        verticalAlignment = Alignment.CenterVertically,
                                    ) {
                                        retroTimeText(displaySeconds).forEach { char ->
                                            if (char == ':') {
                                                Column(
                                                    verticalArrangement = Arrangement.spacedBy(5.dp),
                                                    horizontalAlignment = Alignment.CenterHorizontally,
                                                    modifier = Modifier.width(6.dp),
                                                ) {
                                                    Box(Modifier.size(3.5.dp).background(style.accent))
                                                    Box(Modifier.size(3.5.dp).background(style.accent))
                                                }
                                            } else {
                                                Box(
                                                    Modifier
                                                        .width(27.dp)
                                                        .height(44.dp)
                                                        .clip(RoundedCornerShape(3.dp))
                                                        .background(style.ink),
                                                    contentAlignment = Alignment.Center,
                                                ) {
                                                    Text(
                                                        char.toString(),
                                                        fontFamily = style.timerFont,
                                                        fontSize = 25.sp,
                                                        fontWeight = style.timerWeight,
                                                        fontStyle = if (style.timerItalic) FontStyle.Italic else FontStyle.Normal,
                                                        color = style.inset,
                                                    )
                                                    Box(Modifier.fillMaxWidth().height(1.2.dp).background(style.inset.copy(alpha = 0.42f)))
                                                }
                                            }
                                        }
                                    }
                                }
                                RetroDigitStyle.SEGMENTED, RetroDigitStyle.GLOW -> {
                                    Canvas(Modifier.fillMaxSize()) {
                                        drawSevenSegmentTime(
                                            text = retroTimeText(displaySeconds),
                                            ink = style.ink,
                                            ghost = style.ink.copy(alpha = 0.075f),
                                            glow = if (style.digitStyle == RetroDigitStyle.GLOW) style.glowColor else null,
                                        )
                                    }
                                }
                                RetroDigitStyle.TEXT -> {
                                    Text(
                                        retroTimeText(displaySeconds),
                                        fontFamily = style.timerFont,
                                        fontSize = 36.sp,
                                        fontWeight = style.timerWeight,
                                        fontStyle = if (style.timerItalic) FontStyle.Italic else FontStyle.Normal,
                                        letterSpacing = style.timerSpacing.sp,
                                        color = style.ink,
                                        style = TextStyle(fontFeatureSettings = "tnum"),
                                        maxLines = 1,
                                    )
                                }
                            }
                        }
                        Spacer(Modifier.height(6.dp))
                        Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
                            Text(
                                footerLeft,
                                fontFamily = style.labelFont,
                                fontSize = 7.5.sp,
                                fontWeight = FontWeight.Bold,
                                letterSpacing = 1.1.sp,
                                color = style.ink.copy(alpha = 0.72f),
                            )
                            Spacer(Modifier.weight(1f))
                            Box(Modifier.size(6.dp).clip(CircleShape).background(if (running) style.ink else style.ink.copy(alpha = 0.3f)))
                            Spacer(Modifier.width(5.dp))
                            Text(
                                if (running) "REC" else "READY",
                                fontFamily = style.labelFont,
                                fontSize = 7.5.sp,
                                fontWeight = FontWeight.Bold,
                                letterSpacing = 1.1.sp,
                                color = style.ink.copy(alpha = 0.72f),
                            )
                        }
                    }
                }
                Spacer(Modifier.height(6.dp))
                Text(
                    style.editLabel,
                    modifier = Modifier
                        .align(Alignment.CenterHorizontally)
                        .clip(RoundedCornerShape(8.dp))
                        .background(style.inset.copy(alpha = 0.6f))
                        .border(1.8.dp, style.border, RoundedCornerShape(8.dp))
                        .clickable(onClick = actions.onEdit)
                        .padding(horizontal = 12.dp, vertical = 5.dp),
                    fontFamily = style.labelFont,
                    fontSize = 8.5.sp,
                    fontWeight = FontWeight.Bold,
                    letterSpacing = style.labelSpacing.sp,
                    color = style.ink,
                )
                Spacer(Modifier.height(6.dp))
                Column(
                    Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(16.dp))
                        .background(style.inset.copy(alpha = 0.45f))
                        .border(2.dp, style.border, RoundedCornerShape(16.dp))
                        .padding(10.dp),
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Text(
                            style.workingLabel,
                            fontFamily = style.labelFont,
                            fontSize = 8.sp,
                            fontWeight = FontWeight.Bold,
                            letterSpacing = style.labelSpacing.sp,
                            color = style.ink.copy(alpha = 0.64f),
                        )
                        Spacer(Modifier.weight(1f))
                        Text(
                            style.projectLabel,
                            fontFamily = style.labelFont,
                            fontSize = 6.5.sp,
                            fontWeight = FontWeight.Bold,
                            letterSpacing = 1.sp,
                            color = style.ink.copy(alpha = 0.36f),
                        )
                    }
                    Spacer(Modifier.height(5.dp))
                    CategoryProjectPicker(
                        style = style,
                        state = state,
                        selectedProject = selectedProject,
                        onProject = actions.onProject,
                        backgroundColor = style.inset,
                        borderColor = style.border,
                        contentColor = style.ink,
                        borderWidth = 1.8.dp,
                        cornerRadius = 10.dp,
                    )
                    Spacer(Modifier.height(8.dp))
                    Row(horizontalArrangement = Arrangement.spacedBy(9.dp), verticalAlignment = Alignment.CenterVertically) {
                        Box(Modifier.weight(1f).height(54.dp)) {
                            Box(
                                Modifier
                                    .matchParentSize()
                                    .offset(y = 3.dp)
                                    .clip(RoundedCornerShape(13.dp))
                                    .background(Color.Black.copy(alpha = 0.38f)),
                            )
                            Row(
                                Modifier
                                    .fillMaxSize()
                                    .clip(RoundedCornerShape(13.dp))
                                    .background(Brush.verticalGradient(listOf(style.accent, style.accentAlt)))
                                    .border(2.5.dp, style.border, RoundedCornerShape(13.dp))
                                    .clickable(onClick = actions.onPrimary),
                                horizontalArrangement = Arrangement.Center,
                                verticalAlignment = Alignment.CenterVertically,
                            ) {
                                PlayPauseGlyph(running, style.accentInk, size = 19.dp)
                                Spacer(Modifier.width(8.dp))
                                Text(
                                    label,
                                    fontFamily = style.labelFont,
                                    fontSize = 14.sp,
                                    fontWeight = FontWeight.Black,
                                    letterSpacing = style.labelSpacing.sp,
                                    color = style.accentInk,
                                )
                            }
                        }
                        val showTimerStop = !isPomodoro && state.timer != null
                        val showPomodoroActions = isPomodoro && state.pomodoro.engaged
                        if (showPomodoroActions) {
                            SquareActionButton(
                                style = style, onClick = actions.onSkip,
                                shape = RoundedCornerShape(13.dp), backgroundColor = style.inset,
                                borderWidth = 2.5.dp, size = 54.dp,
                            ) { SkipGlyph(style.ink) }
                        }
                        if (showTimerStop || showPomodoroActions) {
                            SquareActionButton(
                                style = style, onClick = actions.onStop,
                                shape = RoundedCornerShape(13.dp), backgroundColor = style.inset,
                                borderWidth = 2.5.dp, size = 54.dp,
                            ) { StopGlyph(style.ink, size = 17.dp) }
                        }
                    }
                }
            }
        }
    }
}


// ---------------------------------------------------------------------------
// Paper / Print: editorial masthead, rules, giant serif time, printed ruler.
// ---------------------------------------------------------------------------
@Composable
private fun EditorialTimerLayout(
    style: RetroStyle,
    state: UiState,
    isPomodoro: Boolean,
    mode: FocusMode,
    running: Boolean,
    displaySeconds: Long,
    progress: Float,
    statusLine: String,
    footerLeft: String,
    headerLeft: String,
    headerMid: String,
    headerRight: String,
    selectedProject: ProjectOption?,
    fullScreen: Boolean,
    actions: CategoryTimerActions,
) {
    val label = categoryPrimaryLabel(style, state, isPomodoro, running)
    Box(Modifier.fillMaxSize().background(Brush.verticalGradient(listOf(style.bgTop, style.bgBottom)))) {
        Canvas(Modifier.matchParentSize()) { drawRetroBackground(style) }
        Column(
            Modifier
                .fillMaxSize()
                .then(if (fullScreen) Modifier.windowInsetsPadding(WindowInsets.safeDrawing) else Modifier)
                .padding(horizontal = 16.dp, vertical = 10.dp),
        ) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                if (fullScreen) {
                    Text(
                        "← EXIT",
                        modifier = Modifier
                            .clip(RoundedCornerShape(4.dp))
                            .clickable(onClick = actions.onExitFullScreen)
                            .padding(horizontal = 6.dp, vertical = 4.dp),
                        fontFamily = style.labelFont,
                        fontSize = 8.5.sp,
                        fontWeight = FontWeight.Bold,
                        letterSpacing = 1.2.sp,
                        color = style.ink,
                    )
                    Spacer(Modifier.width(8.dp))
                }
                Column(Modifier.weight(1f)) {
                    Text(
                        style.brandTitle,
                        fontFamily = style.titleFont,
                        fontSize = 24.sp,
                        fontWeight = FontWeight.Black,
                        letterSpacing = style.brandSpacing.sp,
                        color = style.bgInk,
                    )
                    Text(
                        style.brandSubtitle,
                        fontFamily = style.labelFont,
                        fontSize = 6.5.sp,
                        fontWeight = FontWeight.Bold,
                        letterSpacing = 1.6.sp,
                        color = style.bgInkSoft,
                    )
                }
                if (fullScreen) {
                    Text(
                        if (running) "REC" else "READY",
                        fontFamily = style.labelFont,
                        fontSize = 8.sp,
                        fontWeight = FontWeight.Bold,
                        letterSpacing = 1.2.sp,
                        color = style.bgInkSoft,
                    )
                } else {
                    Column(horizontalAlignment = Alignment.End) {
                        Text(
                            if (state.offline) "OFFLINE" else "SYNC",
                            fontFamily = style.labelFont,
                            fontSize = 7.sp,
                            fontWeight = FontWeight.Bold,
                            letterSpacing = 0.9.sp,
                            color = style.bgInkSoft,
                        )
                        Spacer(Modifier.height(4.dp))
                        Box(
                            Modifier
                                .size(30.dp)
                                .clip(RoundedCornerShape(4.dp))
                                .background(style.panelTop)
                                .border(1.5.dp, style.border, RoundedCornerShape(4.dp))
                                .clickable(onClick = actions.onOpenSettings),
                            contentAlignment = Alignment.Center,
                        ) {
                            Text(
                                state.initials.ifEmpty { "AC" },
                                fontFamily = style.labelFont,
                                fontSize = 8.5.sp,
                                fontWeight = FontWeight.Black,
                                color = style.ink,
                            )
                        }
                    }
                }
            }
            Spacer(Modifier.height(4.dp))
            Box(Modifier.fillMaxWidth().height(2.dp).background(style.bgInk))
            Spacer(Modifier.height(2.dp))
            Box(Modifier.fillMaxWidth().height(0.8.dp).background(style.bgInk.copy(alpha = 0.45f)))
            Spacer(Modifier.height(9.dp))
            Row(verticalAlignment = Alignment.CenterVertically) {
                Column(Modifier.weight(1f)) {
                    Text(
                        "FOCUS",
                        fontFamily = style.titleFont,
                        fontSize = 30.sp,
                        fontWeight = FontWeight.Black,
                        letterSpacing = style.titleSpacing.sp,
                        color = style.bgInk,
                    )
                    Text(
                        statusLine,
                        fontFamily = style.labelFont,
                        fontSize = 8.5.sp,
                        fontWeight = FontWeight.Bold,
                        letterSpacing = 1.5.sp,
                        color = style.bgInkSoft,
                    )
                }
                Row(verticalAlignment = Alignment.CenterVertically) {
                    listOf(FocusMode.STOPWATCH to style.modeTimer, FocusMode.POMODORO to style.modePomo).forEach { (itemMode, itemLabel) ->
                        val selected = itemMode == mode
                        Column(
                            horizontalAlignment = Alignment.CenterHorizontally,
                            modifier = Modifier
                                .clip(RoundedCornerShape(4.dp))
                                .clickable { actions.onSelectMode(itemMode) }
                                .padding(horizontal = 8.dp, vertical = 4.dp),
                        ) {
                            Text(
                                itemLabel,
                                fontFamily = style.labelFont,
                                fontSize = 9.sp,
                                fontWeight = if (selected) FontWeight.Black else FontWeight.Bold,
                                letterSpacing = 1.sp,
                                color = if (selected) style.bgInk else style.bgInkSoft.copy(alpha = 0.6f),
                            )
                            Spacer(Modifier.height(4.dp))
                            Box(Modifier.width(22.dp).height(2.dp).background(if (selected) style.accent else Color.Transparent))
                        }
                    }
                }
                if (!fullScreen) {
                    Spacer(Modifier.width(6.dp))
                    Box(
                        Modifier
                            .size(34.dp)
                            .clip(RoundedCornerShape(4.dp))
                            .background(style.panelTop.copy(alpha = 0.4f))
                            .border(1.4.dp, style.border, RoundedCornerShape(4.dp))
                            .clickable { actions.onEnterFullScreen(mode) },
                        contentAlignment = Alignment.Center,
                    ) { FullscreenCorners(style.bgInk) }
                }
            }
            Spacer(Modifier.height(4.dp))
            Box(Modifier.fillMaxWidth().height(0.8.dp).background(style.bgInk.copy(alpha = 0.28f)))
            Column(
                Modifier.weight(1f).fillMaxWidth().padding(vertical = 6.dp),
                verticalArrangement = Arrangement.SpaceBetween,
            ) {
                Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
                    Text(
                        headerLeft,
                        fontFamily = style.labelFont,
                        fontSize = 7.5.sp,
                        fontWeight = FontWeight.Bold,
                        letterSpacing = 1.4.sp,
                        color = style.ink.copy(alpha = 0.68f),
                    )
                    Spacer(Modifier.weight(1f))
                    Text(
                        headerMid,
                        fontFamily = style.labelFont,
                        fontSize = 7.sp,
                        fontWeight = FontWeight.Bold,
                        letterSpacing = 1.2.sp,
                        color = style.ink.copy(alpha = 0.42f),
                    )
                    Spacer(Modifier.weight(1f))
                    Text(
                        headerRight,
                        fontFamily = style.labelFont,
                        fontSize = 7.5.sp,
                        fontWeight = FontWeight.Bold,
                        letterSpacing = 1.4.sp,
                        color = style.ink.copy(alpha = 0.68f),
                    )
                }
                Column(horizontalAlignment = Alignment.CenterHorizontally, modifier = Modifier.fillMaxWidth()) {
                    Text(
                        if (isPomodoro) style.modePomo else "TIME RECORD",
                        fontFamily = style.labelFont,
                        fontSize = 8.sp,
                        fontWeight = FontWeight.Bold,
                        letterSpacing = 2.sp,
                        color = style.ink.copy(alpha = 0.65f),
                    )
                    Spacer(Modifier.height(8.dp))
                    Box(Modifier.fillMaxWidth().height(2.dp).background(style.ink))
                    Spacer(Modifier.height(5.dp))
                    Text(
                        retroTimeText(displaySeconds),
                        fontFamily = style.timerFont,
                        fontSize = 72.sp,
                        fontWeight = style.timerWeight,
                        fontStyle = if (style.timerItalic) FontStyle.Italic else FontStyle.Normal,
                        letterSpacing = style.timerSpacing.sp,
                        color = style.ink,
                        style = TextStyle(fontFeatureSettings = "tnum"),
                        maxLines = 1,
                    )
                    Spacer(Modifier.height(5.dp))
                    Box(Modifier.fillMaxWidth().height(0.8.dp).background(style.ink.copy(alpha = 0.65f)))
                    Spacer(Modifier.height(10.dp))
                    Canvas(Modifier.fillMaxWidth().height(14.dp)) {
                        val segs = 60
                        val gap = 2.dp.toPx()
                        val segW = (size.width - (segs - 1) * gap) / segs
                        val lit = (progress.coerceIn(0f, 1f) * segs).roundToInt()
                        for (i in 0 until segs) {
                            drawRoundRect(
                                color = if (i < lit) style.accent else style.ink.copy(alpha = 0.16f),
                                topLeft = Offset(i * (segW + gap), 2.dp.toPx()),
                                size = Size(segW, size.height - 4.dp.toPx()),
                                cornerRadius = androidx.compose.ui.geometry.CornerRadius(1.dp.toPx(), 1.dp.toPx()),
                            )
                        }
                    }
                    Spacer(Modifier.height(6.dp))
                    Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
                        Text(
                            footerLeft,
                            fontFamily = style.labelFont,
                            fontSize = 8.sp,
                            fontWeight = FontWeight.Bold,
                            letterSpacing = 1.1.sp,
                            color = style.ink.copy(alpha = 0.72f),
                        )
                        Spacer(Modifier.weight(1f))
                        Text(
                            if (running) "REC" else "READY",
                            fontFamily = style.labelFont,
                            fontSize = 8.sp,
                            fontWeight = FontWeight.Bold,
                            letterSpacing = 1.1.sp,
                            color = style.ink.copy(alpha = 0.72f),
                        )
                    }
                }
                Text(
                    "KAIROS · FOCUS DESK",
                    modifier = Modifier.fillMaxWidth(),
                    textAlign = TextAlign.Center,
                    fontFamily = style.labelFont,
                    fontSize = 7.sp,
                    fontWeight = FontWeight.Bold,
                    letterSpacing = 1.5.sp,
                    color = style.ink.copy(alpha = 0.38f),
                )
            }
            Box(Modifier.fillMaxWidth().height(0.8.dp).background(style.bgInk.copy(alpha = 0.28f)))
            Spacer(Modifier.height(3.dp))
            Text(
                style.editLabel,
                modifier = Modifier
                    .align(Alignment.CenterHorizontally)
                    .clip(RoundedCornerShape(4.dp))
                    .clickable(onClick = actions.onEdit)
                    .padding(horizontal = 9.dp, vertical = 4.dp),
                fontFamily = style.labelFont,
                fontSize = 8.5.sp,
                fontWeight = FontWeight.Bold,
                letterSpacing = 1.1.sp,
                color = style.ink,
            )
            Spacer(Modifier.height(3.dp))
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text(
                    style.projectLabel,
                    modifier = Modifier.width(62.dp),
                    fontFamily = style.labelFont,
                    fontSize = 7.5.sp,
                    fontWeight = FontWeight.Bold,
                    letterSpacing = 1.1.sp,
                    color = style.bgInkSoft,
                )
                CategoryProjectPicker(
                    style = style,
                    state = state,
                    selectedProject = selectedProject,
                    onProject = actions.onProject,
                    modifier = Modifier.weight(1f),
                    backgroundColor = style.inset,
                    borderColor = style.border,
                    contentColor = style.ink,
                    borderWidth = 1.4.dp,
                    cornerRadius = 0.dp,
                )
            }
            Spacer(Modifier.height(8.dp))
            Row(horizontalArrangement = Arrangement.spacedBy(9.dp), verticalAlignment = Alignment.CenterVertically) {
                Box(
                    Modifier
                        .weight(1f)
                        .height(52.dp)
                        .clip(RoundedCornerShape(2.dp))
                        .background(style.accent)
                        .border(1.5.dp, style.border, RoundedCornerShape(2.dp))
                        .clickable(onClick = actions.onPrimary),
                    contentAlignment = Alignment.Center,
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        PlayPauseGlyph(running, style.accentInk, size = 18.dp)
                        Spacer(Modifier.width(8.dp))
                        Text(
                            label.uppercase(),
                            fontFamily = style.labelFont,
                            fontSize = 13.5.sp,
                            fontWeight = FontWeight.Black,
                            letterSpacing = 1.4.sp,
                            color = style.accentInk,
                        )
                    }
                }
                val showTimerStop = !isPomodoro && state.timer != null
                val showPomodoroActions = isPomodoro && state.pomodoro.engaged
                if (showPomodoroActions) {
                    SquareActionButton(
                        style = style, onClick = actions.onSkip, shape = RoundedCornerShape(2.dp),
                        backgroundColor = style.inset, borderWidth = 1.5.dp, size = 52.dp,
                    ) { SkipGlyph(style.ink) }
                }
                if (showTimerStop || showPomodoroActions) {
                    SquareActionButton(
                        style = style, onClick = actions.onStop, shape = RoundedCornerShape(2.dp),
                        backgroundColor = style.inset, borderWidth = 1.5.dp, size = 52.dp,
                    ) { StopGlyph(style.ink, size = 17.dp) }
                }
            }
            Spacer(Modifier.height(2.dp))
        }
    }
}

// ---------------------------------------------------------------------------
// Terminal / Developer: terminal window, monospace text time, ASCII progress.
// ---------------------------------------------------------------------------
@Composable
private fun TerminalTimerLayout(
    style: RetroStyle,
    state: UiState,
    isPomodoro: Boolean,
    mode: FocusMode,
    running: Boolean,
    displaySeconds: Long,
    progress: Float,
    statusLine: String,
    footerLeft: String,
    selectedProject: ProjectOption?,
    fullScreen: Boolean,
    actions: CategoryTimerActions,
) {
    val label = categoryPrimaryLabel(style, state, isPomodoro, running)
    val windowShape = RoundedCornerShape(minOf(style.cornerRadius, 7.dp))
    Box(Modifier.fillMaxSize().background(Brush.verticalGradient(listOf(style.bgTop, style.bgBottom)))) {
        Canvas(Modifier.matchParentSize()) { drawRetroBackground(style) }
        Column(
            Modifier
                .fillMaxSize()
                .then(if (fullScreen) Modifier.windowInsetsPadding(WindowInsets.safeDrawing) else Modifier)
                .padding(horizontal = 13.dp, vertical = 9.dp),
        ) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                if (fullScreen) {
                    Text(
                        "[EXIT]",
                        modifier = Modifier
                            .clip(RoundedCornerShape(4.dp))
                            .clickable(onClick = actions.onExitFullScreen)
                            .padding(horizontal = 4.dp, vertical = 4.dp),
                        fontFamily = style.labelFont,
                        fontSize = 9.sp,
                        fontWeight = FontWeight.Bold,
                        letterSpacing = 0.6.sp,
                        color = style.ink,
                    )
                    Spacer(Modifier.width(6.dp))
                }
                Text(
                    "${style.brandTitle.lowercase()}-timer",
                    fontFamily = style.labelFont,
                    fontSize = 13.sp,
                    fontWeight = FontWeight.Black,
                    letterSpacing = 0.6.sp,
                    color = style.ink,
                )
                Spacer(Modifier.weight(1f))
                if (fullScreen) {
                    Text(
                        if (running) "● rec" else "○ ready",
                        fontFamily = style.labelFont,
                        fontSize = 8.5.sp,
                        fontWeight = FontWeight.Bold,
                        color = style.inkSoft,
                    )
                } else {
                    Text(
                        if (state.offline) "[offline]" else "[sync]",
                        fontFamily = style.labelFont,
                        fontSize = 8.5.sp,
                        fontWeight = FontWeight.Bold,
                        color = style.inkSoft,
                    )
                    Spacer(Modifier.width(8.dp))
                    Text(
                        "[${state.initials.ifEmpty { "AC" }}]",
                        modifier = Modifier
                            .clip(RoundedCornerShape(4.dp))
                            .clickable(onClick = actions.onOpenSettings)
                            .padding(horizontal = 4.dp, vertical = 3.dp),
                        fontFamily = style.labelFont,
                        fontSize = 8.5.sp,
                        fontWeight = FontWeight.Black,
                        color = style.accent,
                    )
                }
            }
            Spacer(Modifier.height(3.dp))
            Box(Modifier.fillMaxWidth().height(1.dp).background(style.border.copy(alpha = 0.45f)))
            Spacer(Modifier.height(7.dp))
            Row(verticalAlignment = Alignment.CenterVertically) {
                Column(Modifier.weight(1f)) {
                    Text(
                        "$ focus",
                        fontFamily = style.labelFont,
                        fontSize = 17.sp,
                        fontWeight = FontWeight.Black,
                        letterSpacing = 0.4.sp,
                        color = style.accent,
                    )
                    Text(
                        "# ${statusLine.lowercase()}",
                        fontFamily = style.labelFont,
                        fontSize = 8.5.sp,
                        fontWeight = FontWeight.Bold,
                        color = style.inkSoft,
                    )
                }
                Row(verticalAlignment = Alignment.CenterVertically) {
                    listOf(FocusMode.STOPWATCH to style.modeTimer, FocusMode.POMODORO to style.modePomo).forEach { (itemMode, itemLabel) ->
                        val selected = itemMode == mode
                        Text(
                            "[${itemLabel.lowercase()}]",
                            modifier = Modifier
                                .clip(RoundedCornerShape(4.dp))
                                .background(if (selected) style.accent.copy(alpha = 0.18f) else Color.Transparent)
                                .clickable { actions.onSelectMode(itemMode) }
                                .padding(horizontal = 5.dp, vertical = 5.dp),
                            fontFamily = style.labelFont,
                            fontSize = 9.sp,
                            fontWeight = if (selected) FontWeight.Black else FontWeight.Bold,
                            color = if (selected) style.accent else style.ink.copy(alpha = 0.58f),
                        )
                    }
                }
                if (!fullScreen) {
                    Spacer(Modifier.width(4.dp))
                    Text(
                        "[full]",
                        modifier = Modifier
                            .clip(RoundedCornerShape(4.dp))
                            .clickable { actions.onEnterFullScreen(mode) }
                            .padding(horizontal = 4.dp, vertical = 5.dp),
                        fontFamily = style.labelFont,
                        fontSize = 8.5.sp,
                        fontWeight = FontWeight.Bold,
                        color = style.inkSoft,
                    )
                }
            }
            Spacer(Modifier.height(7.dp))
            Box(
                Modifier
                    .weight(1f)
                    .fillMaxWidth()
                    .clip(windowShape)
                    .background(style.inset.copy(alpha = 0.92f))
                    .border(1.4.dp, style.border, windowShape),
            ) {
                Canvas(Modifier.matchParentSize()) { drawRetroBackground(style) }
                Column(Modifier.fillMaxSize()) {
                    Row(
                        Modifier
                            .fillMaxWidth()
                            .background(style.panelTop)
                            .padding(horizontal = 10.dp, vertical = 6.dp),
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Text(
                            "kairos — timer",
                            fontFamily = style.labelFont,
                            fontSize = 8.sp,
                            fontWeight = FontWeight.Bold,
                            color = style.inkSoft,
                        )
                        Spacer(Modifier.weight(1f))
                        Text(
                            "60 MIN",
                            fontFamily = style.labelFont,
                            fontSize = 8.sp,
                            fontWeight = FontWeight.Bold,
                            color = style.inkSoft,
                        )
                    }
                    Box(Modifier.fillMaxWidth().height(1.dp).background(style.border.copy(alpha = 0.5f)))
                    Column(
                        Modifier.weight(1f).fillMaxWidth().padding(horizontal = 14.dp, vertical = 10.dp),
                    ) {
                        Text(
                            "> ${if (isPomodoro) "pomodoro --phase" else "timer --active"}",
                            fontFamily = style.labelFont,
                            fontSize = 9.5.sp,
                            fontWeight = FontWeight.Bold,
                            color = style.accentAlt,
                        )
                        Spacer(Modifier.weight(1f))
                        Column(Modifier.fillMaxWidth(), horizontalAlignment = Alignment.CenterHorizontally) {
                            Text(
                                retroTimeText(displaySeconds),
                                fontFamily = style.timerFont,
                                fontSize = 60.sp,
                                fontWeight = style.timerWeight,
                                fontStyle = if (style.timerItalic) FontStyle.Italic else FontStyle.Normal,
                                letterSpacing = style.timerSpacing.sp,
                                color = style.ink,
                                style = TextStyle(
                                    fontFeatureSettings = "tnum",
                                    shadow = style.glowColor?.let { Shadow(it.copy(alpha = 0.65f), blurRadius = 22f) },
                                ),
                                maxLines = 1,
                            )
                            Spacer(Modifier.height(8.dp))
                            val bars = 24
                            val filled = (progress.coerceIn(0f, 1f) * bars).roundToInt().coerceIn(0, bars)
                            Text(
                                "[" + "█".repeat(filled) + "░".repeat(bars - filled) + "] ${(progress.coerceIn(0f, 1f) * 100).roundToInt()}%",
                                fontFamily = style.labelFont,
                                fontSize = 12.sp,
                                fontWeight = FontWeight.Bold,
                                letterSpacing = 0.4.sp,
                                color = style.accent,
                                maxLines = 1,
                            )
                            Spacer(Modifier.height(5.dp))
                            Text(
                                footerLeft,
                                fontFamily = style.labelFont,
                                fontSize = 8.5.sp,
                                fontWeight = FontWeight.Bold,
                                letterSpacing = 1.sp,
                                color = style.ink.copy(alpha = 0.68f),
                            )
                        }
                        Spacer(Modifier.weight(1f))
                        Column {
                            Text(
                                "> elapsed  ${retroTimeText(displaySeconds)}",
                                fontFamily = style.labelFont,
                                fontSize = 9.sp,
                                fontWeight = FontWeight.Bold,
                                color = style.inkSoft,
                            )
                            Text(
                                "> state    ${if (running) "running" else "ready"}",
                                fontFamily = style.labelFont,
                                fontSize = 9.sp,
                                fontWeight = FontWeight.Bold,
                                color = style.inkSoft,
                            )
                        }
                    }
                }
            }
            Spacer(Modifier.height(4.dp))
            Text(
                "> ${style.editLabel.lowercase().removePrefix("> ")}",
                modifier = Modifier
                    .align(Alignment.CenterHorizontally)
                    .clip(RoundedCornerShape(4.dp))
                    .clickable(onClick = actions.onEdit)
                    .padding(horizontal = 6.dp, vertical = 4.dp),
                fontFamily = style.labelFont,
                fontSize = 8.5.sp,
                fontWeight = FontWeight.Bold,
                color = style.inkSoft,
            )
            Spacer(Modifier.height(4.dp))
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text(
                    "> ${style.projectLabel.lowercase()}",
                    modifier = Modifier.width(72.dp),
                    fontFamily = style.labelFont,
                    fontSize = 8.sp,
                    fontWeight = FontWeight.Bold,
                    color = style.inkSoft,
                    maxLines = 1,
                )
                CategoryProjectPicker(
                    style = style,
                    state = state,
                    selectedProject = selectedProject,
                    onProject = actions.onProject,
                    modifier = Modifier.weight(1f),
                    backgroundColor = style.inset,
                    borderColor = style.border,
                    contentColor = style.ink,
                    borderWidth = 1.1.dp,
                    cornerRadius = 4.dp,
                )
            }
            Spacer(Modifier.height(8.dp))
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
                Box(
                    Modifier
                        .weight(1f)
                        .height(50.dp)
                        .clip(RoundedCornerShape(4.dp))
                        .background(style.accent)
                        .clickable(onClick = actions.onPrimary),
                    contentAlignment = Alignment.Center,
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        PlayPauseGlyph(running, style.accentInk, size = 18.dp)
                        Spacer(Modifier.width(7.dp))
                        Text(
                            "[ ${label.uppercase()} ]",
                            fontFamily = style.labelFont,
                            fontSize = 13.sp,
                            fontWeight = FontWeight.Black,
                            letterSpacing = 0.8.sp,
                            color = style.accentInk,
                        )
                    }
                }
                val showTimerStop = !isPomodoro && state.timer != null
                val showPomodoroActions = isPomodoro && state.pomodoro.engaged
                if (showPomodoroActions) {
                    SquareActionButton(
                        style = style, onClick = actions.onSkip, shape = RoundedCornerShape(4.dp),
                        backgroundColor = style.inset, borderWidth = 1.2.dp, size = 50.dp,
                    ) { SkipGlyph(style.ink) }
                }
                if (showTimerStop || showPomodoroActions) {
                    SquareActionButton(
                        style = style, onClick = actions.onStop, shape = RoundedCornerShape(4.dp),
                        backgroundColor = style.inset, borderWidth = 1.2.dp, size = 50.dp,
                    ) { StopGlyph(style.ink, size = 16.dp) }
                }
            }
            Spacer(Modifier.height(2.dp))
        }
    }
}

// ---------------------------------------------------------------------------
// Neon / Cyberpunk: angular cut panels, glitch-glow digits, neon segments.
// ---------------------------------------------------------------------------
@Composable
private fun NeonArcadeTimerLayout(
    style: RetroStyle,
    state: UiState,
    isPomodoro: Boolean,
    mode: FocusMode,
    running: Boolean,
    displaySeconds: Long,
    progress: Float,
    statusLine: String,
    footerLeft: String,
    selectedProject: ProjectOption?,
    fullScreen: Boolean,
    actions: CategoryTimerActions,
) {
    val label = categoryPrimaryLabel(style, state, isPomodoro, running)
    val chipShape = CutCornerShape(topStart = 8.dp, bottomEnd = 8.dp)
    val panelShape = CutCornerShape(topStart = 20.dp, bottomEnd = 20.dp)
    val buttonShape = CutCornerShape(topStart = 12.dp, bottomEnd = 12.dp)
    Box(Modifier.fillMaxSize().background(Brush.verticalGradient(listOf(style.bgTop, style.bgBottom)))) {
        Canvas(Modifier.matchParentSize()) {
            drawRetroBackground(style)
            drawRetroOverlay(style)
        }
        Column(
            Modifier
                .fillMaxSize()
                .then(if (fullScreen) Modifier.windowInsetsPadding(WindowInsets.safeDrawing) else Modifier)
                .padding(horizontal = 14.dp, vertical = 9.dp),
        ) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                if (fullScreen) {
                    Box(
                        Modifier
                            .clip(chipShape)
                            .background(style.panelTop)
                            .border(1.4.dp, style.accent, chipShape)
                            .clickable(onClick = actions.onExitFullScreen)
                            .padding(horizontal = 10.dp, vertical = 6.dp),
                    ) {
                        Text(
                            "EXIT",
                            fontFamily = style.labelFont,
                            fontSize = 8.5.sp,
                            fontWeight = FontWeight.Black,
                            letterSpacing = 1.sp,
                            color = style.accent,
                        )
                    }
                    Spacer(Modifier.width(9.dp))
                } else {
                    Box(
                        Modifier
                            .size(29.dp)
                            .clip(chipShape)
                            .background(style.panelTop)
                            .border(1.4.dp, style.accent, chipShape),
                        contentAlignment = Alignment.Center,
                    ) {
                        Text(
                            "K",
                            fontFamily = style.titleFont,
                            fontSize = 12.sp,
                            fontWeight = FontWeight.Black,
                            color = style.accent,
                            style = TextStyle(shadow = Shadow(style.accent.copy(alpha = 0.8f), blurRadius = 10f)),
                        )
                    }
                    Spacer(Modifier.width(8.dp))
                }
                Column(Modifier.weight(1f)) {
                    Text(
                        style.brandTitle,
                        fontFamily = style.titleFont,
                        fontSize = 15.sp,
                        fontWeight = FontWeight.Black,
                        letterSpacing = style.brandSpacing.sp,
                        color = style.bgInk,
                        style = TextStyle(shadow = Shadow(style.accent.copy(alpha = 0.75f), blurRadius = 14f)),
                    )
                    Text(
                        style.brandSubtitle,
                        fontFamily = style.labelFont,
                        fontSize = 6.5.sp,
                        fontWeight = FontWeight.Bold,
                        letterSpacing = 1.2.sp,
                        color = style.accentAlt,
                    )
                }
                if (fullScreen) {
                    Text(
                        if (running) "● REC" else "○ READY",
                        fontFamily = style.labelFont,
                        fontSize = 8.sp,
                        fontWeight = FontWeight.Bold,
                        letterSpacing = 1.sp,
                        color = style.accentAlt,
                    )
                } else {
                    Box(
                        Modifier
                            .clip(chipShape)
                            .background(style.panelTop)
                            .border(1.2.dp, style.accent.copy(alpha = 0.6f), chipShape)
                            .padding(horizontal = 7.dp, vertical = 5.dp),
                    ) {
                        Text(
                            if (state.offline) "OFFLINE" else "SYNC",
                            fontFamily = style.labelFont,
                            fontSize = 7.sp,
                            fontWeight = FontWeight.Bold,
                            letterSpacing = 0.7.sp,
                            color = style.accentAlt,
                        )
                    }
                    Spacer(Modifier.width(6.dp))
                    Box(
                        Modifier
                            .size(30.dp)
                            .clip(chipShape)
                            .background(style.panelTop)
                            .border(1.2.dp, style.accent, chipShape)
                            .clickable(onClick = actions.onOpenSettings),
                        contentAlignment = Alignment.Center,
                    ) {
                        Text(
                            state.initials.ifEmpty { "AC" },
                            fontFamily = style.labelFont,
                            fontSize = 8.5.sp,
                            fontWeight = FontWeight.Black,
                            color = style.ink,
                        )
                    }
                }
            }
            Spacer(Modifier.height(8.dp))
            Row(verticalAlignment = Alignment.CenterVertically) {
                Column(Modifier.weight(1f)) {
                    Text(
                        "FOCUS",
                        fontFamily = style.titleFont,
                        fontSize = 27.sp,
                        fontWeight = FontWeight.Black,
                        letterSpacing = style.titleSpacing.sp,
                        color = style.bgInk,
                        style = TextStyle(shadow = Shadow(style.accent.copy(alpha = 0.8f), blurRadius = 18f)),
                    )
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Box(Modifier.size(6.dp).clip(CircleShape).background(style.accentAlt))
                        Spacer(Modifier.width(5.dp))
                        Text(
                            statusLine,
                            fontFamily = style.labelFont,
                            fontSize = 8.5.sp,
                            fontWeight = FontWeight.Bold,
                            letterSpacing = style.labelSpacing.sp,
                            color = style.accentAlt,
                        )
                    }
                }
                Row(
                    Modifier
                        .clip(chipShape)
                        .background(style.panelTop)
                        .border(1.2.dp, style.accent.copy(alpha = 0.65f), chipShape)
                        .padding(2.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    listOf(FocusMode.STOPWATCH to style.modeTimer, FocusMode.POMODORO to style.modePomo).forEach { (itemMode, itemLabel) ->
                        val selected = itemMode == mode
                        Box(
                            Modifier
                                .clip(CutCornerShape(topStart = 6.dp, bottomEnd = 6.dp))
                                .background(if (selected) style.accent else Color.Transparent)
                                .clickable { actions.onSelectMode(itemMode) }
                                .padding(horizontal = 9.dp, vertical = 6.dp),
                        ) {
                            Text(
                                itemLabel,
                                fontFamily = style.labelFont,
                                fontSize = 9.sp,
                                fontWeight = if (selected) FontWeight.Black else FontWeight.Bold,
                                letterSpacing = 0.6.sp,
                                color = if (selected) style.accentInk else style.ink.copy(alpha = 0.62f),
                            )
                        }
                    }
                }
                if (!fullScreen) {
                    Spacer(Modifier.width(6.dp))
                    Box(
                        Modifier
                            .size(34.dp)
                            .clip(chipShape)
                            .background(style.panelTop)
                            .border(1.4.dp, style.accent, chipShape)
                            .clickable { actions.onEnterFullScreen(mode) },
                        contentAlignment = Alignment.Center,
                    ) { FullscreenCorners(style.ink) }
                }
            }
            Spacer(Modifier.height(8.dp))
            Box(
                Modifier
                    .weight(1f)
                    .fillMaxWidth()
                    .clip(panelShape)
                    .background(Brush.verticalGradient(listOf(style.panelTop, style.panelBottom)))
                    .border(1.8.dp, style.border, panelShape),
            ) {
                Canvas(Modifier.matchParentSize()) { drawRetroBackground(style) }
                Column(
                    Modifier.fillMaxSize().padding(horizontal = 14.dp, vertical = 12.dp),
                    horizontalAlignment = Alignment.CenterHorizontally,
                ) {
                    Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
                        Text(
                            "STOPWATCH",
                            fontFamily = style.labelFont,
                            fontSize = 8.sp,
                            fontWeight = FontWeight.Bold,
                            letterSpacing = 1.8.sp,
                            color = style.ink.copy(alpha = 0.64f),
                        )
                        Spacer(Modifier.weight(1f))
                        Text(
                            "NEON GRID",
                            fontFamily = style.labelFont,
                            fontSize = 7.sp,
                            fontWeight = FontWeight.Bold,
                            letterSpacing = 1.3.sp,
                            color = style.accentAlt.copy(alpha = 0.7f),
                        )
                        Spacer(Modifier.weight(1f))
                        Text(
                            "60 MIN",
                            fontFamily = style.labelFont,
                            fontSize = 8.sp,
                            fontWeight = FontWeight.Bold,
                            letterSpacing = 1.8.sp,
                            color = style.ink.copy(alpha = 0.64f),
                        )
                    }
                    Box(Modifier.weight(1f).fillMaxWidth(), contentAlignment = Alignment.Center) {
                        Column(horizontalAlignment = Alignment.CenterHorizontally) {
                            Text(
                                if (isPomodoro) style.modePomo else "ELAPSED",
                                fontFamily = style.labelFont,
                                fontSize = 8.5.sp,
                                fontWeight = FontWeight.Bold,
                                letterSpacing = 1.9.sp,
                                color = style.accentAlt,
                            )
                            Spacer(Modifier.height(5.dp))
                            Box(contentAlignment = Alignment.Center) {
                                Text(
                                    retroTimeText(displaySeconds),
                                    modifier = Modifier.offset(x = 3.dp, y = 2.dp),
                                    fontFamily = style.timerFont,
                                    fontSize = 64.sp,
                                    fontWeight = style.timerWeight,
                                    fontStyle = if (style.timerItalic) FontStyle.Italic else FontStyle.Normal,
                                    letterSpacing = style.timerSpacing.sp,
                                    color = style.accentAlt.copy(alpha = 0.62f),
                                    style = TextStyle(
                                        fontFeatureSettings = "tnum",
                                        shadow = Shadow(style.accentAlt.copy(alpha = 0.75f), blurRadius = 22f),
                                    ),
                                    maxLines = 1,
                                )
                                Text(
                                    retroTimeText(displaySeconds),
                                    fontFamily = style.timerFont,
                                    fontSize = 64.sp,
                                    fontWeight = style.timerWeight,
                                    fontStyle = if (style.timerItalic) FontStyle.Italic else FontStyle.Normal,
                                    letterSpacing = style.timerSpacing.sp,
                                    color = style.ink,
                                    style = TextStyle(
                                        fontFeatureSettings = "tnum",
                                        shadow = Shadow(style.accent.copy(alpha = 0.9f), blurRadius = 26f),
                                    ),
                                    maxLines = 1,
                                )
                            }
                            Spacer(Modifier.height(10.dp))
                            Canvas(Modifier.fillMaxWidth().height(18.dp)) {
                                val segs = 30
                                val gap = 3.dp.toPx()
                                val segW = (size.width - (segs - 1) * gap) / segs
                                val lit = (progress.coerceIn(0f, 1f) * segs).roundToInt()
                                for (i in 0 until segs) {
                                    val x = i * (segW + gap)
                                    if (i < lit) {
                                        drawRect(
                                            color = style.accent.copy(alpha = 0.18f),
                                            topLeft = Offset(x - 1.dp.toPx(), 0f),
                                            size = Size(segW + 2.dp.toPx(), size.height),
                                        )
                                    }
                                    drawRect(
                                        color = if (i < lit) style.accent else style.ink.copy(alpha = 0.12f),
                                        topLeft = Offset(x, 2.dp.toPx()),
                                        size = Size(segW, size.height - 4.dp.toPx()),
                                    )
                                }
                            }
                            Spacer(Modifier.height(7.dp))
                            Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
                                Text(
                                    footerLeft,
                                    fontFamily = style.labelFont,
                                    fontSize = 8.sp,
                                    fontWeight = FontWeight.Bold,
                                    letterSpacing = 1.1.sp,
                                    color = style.ink.copy(alpha = 0.72f),
                                )
                                Spacer(Modifier.weight(1f))
                                Text(
                                    if (running) "● REC" else "○ READY",
                                    fontFamily = style.labelFont,
                                    fontSize = 8.sp,
                                    fontWeight = FontWeight.Bold,
                                    letterSpacing = 1.1.sp,
                                    color = style.accentAlt,
                                )
                            }
                        }
                    }
                }
            }
            Spacer(Modifier.height(4.dp))
            Text(
                style.editLabel,
                modifier = Modifier
                    .align(Alignment.CenterHorizontally)
                    .clip(RoundedCornerShape(4.dp))
                    .clickable(onClick = actions.onEdit)
                    .padding(horizontal = 10.dp, vertical = 4.dp),
                fontFamily = style.labelFont,
                fontSize = 8.5.sp,
                fontWeight = FontWeight.Bold,
                letterSpacing = 1.1.sp,
                color = style.accentAlt,
            )
            Spacer(Modifier.height(3.dp))
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text(
                    style.projectLabel,
                    modifier = Modifier.width(62.dp),
                    fontFamily = style.labelFont,
                    fontSize = 7.5.sp,
                    fontWeight = FontWeight.Bold,
                    letterSpacing = 1.1.sp,
                    color = style.accentAlt,
                )
                CategoryProjectPicker(
                    style = style,
                    state = state,
                    selectedProject = selectedProject,
                    onProject = actions.onProject,
                    modifier = Modifier.weight(1f),
                    backgroundColor = style.panelTop,
                    borderColor = style.accent.copy(alpha = 0.72f),
                    contentColor = style.ink,
                    borderWidth = 1.2.dp,
                    cornerRadius = 3.dp,
                )
            }
            Spacer(Modifier.height(8.dp))
            Row(horizontalArrangement = Arrangement.spacedBy(9.dp), verticalAlignment = Alignment.CenterVertically) {
                Box(
                    Modifier
                        .weight(1f)
                        .height(54.dp)
                        .clip(buttonShape)
                        .background(Brush.horizontalGradient(listOf(style.accent, style.accentAlt)))
                        .clickable(onClick = actions.onPrimary),
                    contentAlignment = Alignment.Center,
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        PlayPauseGlyph(running, style.accentInk, size = 19.dp)
                        Spacer(Modifier.width(8.dp))
                        Text(
                            label,
                            fontFamily = style.labelFont,
                            fontSize = 14.sp,
                            fontWeight = FontWeight.Black,
                            letterSpacing = style.labelSpacing.sp,
                            color = style.accentInk,
                        )
                    }
                }
                val showTimerStop = !isPomodoro && state.timer != null
                val showPomodoroActions = isPomodoro && state.pomodoro.engaged
                if (showPomodoroActions) {
                    SquareActionButton(
                        style = style, onClick = actions.onSkip,
                        shape = CutCornerShape(topStart = 10.dp, bottomEnd = 10.dp),
                        backgroundColor = style.panelTop, borderColor = style.accent,
                        borderWidth = 1.4.dp, size = 54.dp,
                    ) { SkipGlyph(style.accentAlt) }
                }
                if (showTimerStop || showPomodoroActions) {
                    SquareActionButton(
                        style = style, onClick = actions.onStop,
                        shape = CutCornerShape(topStart = 10.dp, bottomEnd = 10.dp),
                        backgroundColor = style.panelTop, borderColor = style.accent,
                        borderWidth = 1.4.dp, size = 54.dp,
                    ) { StopGlyph(style.accentAlt, size = 17.dp) }
                }
            }
            Spacer(Modifier.height(2.dp))
        }
    }
}
