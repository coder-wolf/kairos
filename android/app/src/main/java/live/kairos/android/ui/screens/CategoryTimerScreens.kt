package live.kairos.android.ui.screens

import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.CutCornerShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.Edit
import androidx.compose.material.icons.outlined.Fullscreen
import androidx.compose.material.icons.outlined.Pause
import androidx.compose.material.icons.outlined.PlayArrow
import androidx.compose.material.icons.outlined.Settings
import androidx.compose.material.icons.outlined.Stop
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.Icon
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
import androidx.compose.ui.graphics.FilterQuality
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.Shadow
import androidx.compose.ui.graphics.Shape
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.clipPath
import androidx.compose.ui.graphics.drawscope.rotate
import androidx.compose.ui.graphics.lerp
import androidx.compose.ui.graphics.luminance
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.res.imageResource
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.IntSize
import androidx.compose.ui.unit.TextUnit
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import live.kairos.android.R
import live.kairos.android.data.FocusMode
import live.kairos.android.data.PomodoroPhase
import live.kairos.android.data.ProjectOption
import live.kairos.android.ui.UiState
import live.kairos.android.ui.theme.KairosColors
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
    val onSync: () -> Unit,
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
        "nature" -> if (style.id == "nature-aquarium") {
            AquariumTimerLayout(
                style, state, isPomodoro, mode, running, displaySeconds, progress,
                statusLine, footerLeft, headerLeft, headerMid, headerRight,
                selectedProject, fullScreen, actions,
            )
        } else {
            OrganicTimerLayout(
                style, state, isPomodoro, mode, running, displaySeconds, progress,
                statusLine, footerLeft, headerLeft, headerMid, headerRight,
                selectedProject, fullScreen, actions,
            )
        }
        "seasonal" -> OrganicTimerLayout(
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
                    Row(
                        modifier = Modifier
                            .clip(RoundedCornerShape(12.dp))
                            .background(style.panelTop.copy(alpha = if (isContrast) 1f else 0.35f))
                            .border(
                                style.borderWidth.coerceAtMost(2.dp),
                                style.border.copy(alpha = if (isContrast) 1f else 0.45f),
                                RoundedCornerShape(12.dp),
                            )
                            .clickable(enabled = !state.loading, onClick = actions.onSync)
                            .padding(horizontal = 8.dp, vertical = 6.dp),
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Box(Modifier.size(5.dp).clip(CircleShape).background(if (state.offline) KairosColors.Warning else style.bgInk))
                        Spacer(Modifier.width(4.dp))
                        Text(
                            if (state.loading) "SYNCING" else "SYNC NOW",
                            fontFamily = style.labelFont,
                            fontSize = 8.sp,
                            fontWeight = FontWeight.Bold,
                            letterSpacing = style.labelSpacing.sp,
                            color = style.bgInk,
                        )
                    }
                    Spacer(Modifier.width(8.dp))
                    Box(
                        Modifier
                            .size(32.dp)
                            .clip(CircleShape)
                            .background(style.panelTop.copy(alpha = if (isContrast) 1f else 0.35f))
                            .border(style.borderWidth.coerceAtMost(2.dp), style.border.copy(alpha = if (isContrast) 1f else 0.45f), CircleShape)
                            .clickable(onClick = actions.onOpenSettings),
                        contentAlignment = Alignment.Center,
                    ) {
                        Icon(
                            Icons.Outlined.Settings,
                            contentDescription = "Settings",
                            tint = style.ink,
                            modifier = Modifier.size(17.dp),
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
                            .clickable(enabled = !state.loading, onClick = actions.onSync)
                            .padding(horizontal = 8.dp, vertical = 6.dp),
                    ) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Box(Modifier.size(5.dp).clip(CircleShape).background(if (state.offline) KairosColors.Warning else style.ink))
                            Spacer(Modifier.width(4.dp))
                            Text(
                                if (state.loading) "SYNCING" else "SYNC NOW",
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
                        Icon(
                            Icons.Outlined.Settings,
                            contentDescription = "Settings",
                            tint = style.ink,
                            modifier = Modifier.size(16.dp),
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
// Aquarium: live bubbles, reef fish and a sunken rusty brass clock.
// ---------------------------------------------------------------------------
private data class AquariumBubbleSpec(
    val x: Float,
    val phase: Float,
    val cycles: Int,
    val radius: Float,
    val wobble: Float,
)

private val aquariumBubbles = listOf(
    AquariumBubbleSpec(0.10f, 0.04f, 5, 7f, 1.3f),
    AquariumBubbleSpec(0.18f, 0.37f, 8, 3.5f, 1.8f),
    AquariumBubbleSpec(0.25f, 0.71f, 6, 5f, 1.5f),
    AquariumBubbleSpec(0.31f, 0.19f, 9, 2.6f, 2.1f),
    AquariumBubbleSpec(0.38f, 0.56f, 7, 8.5f, 1.2f),
    AquariumBubbleSpec(0.44f, 0.88f, 4, 4f, 1.6f),
    AquariumBubbleSpec(0.51f, 0.28f, 8, 6f, 1.4f),
    AquariumBubbleSpec(0.58f, 0.63f, 5, 3f, 2.0f),
    AquariumBubbleSpec(0.64f, 0.12f, 10, 4.5f, 1.5f),
    AquariumBubbleSpec(0.71f, 0.47f, 6, 9f, 1.2f),
    AquariumBubbleSpec(0.78f, 0.82f, 7, 3f, 1.9f),
    AquariumBubbleSpec(0.84f, 0.23f, 8, 6.5f, 1.4f),
    AquariumBubbleSpec(0.90f, 0.59f, 5, 4f, 1.7f),
    AquariumBubbleSpec(0.95f, 0.33f, 9, 2.8f, 2.0f),
    AquariumBubbleSpec(0.14f, 0.91f, 11, 2.2f, 1.6f),
    AquariumBubbleSpec(0.46f, 0.49f, 9, 1.8f, 1.9f),
    AquariumBubbleSpec(0.68f, 0.72f, 7, 2.4f, 1.4f),
    AquariumBubbleSpec(0.87f, 0.66f, 8, 3.2f, 1.7f),
)


@Composable
private fun AquariumTimerLayout(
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
    val aquariumPhoto = ImageBitmap.imageResource(R.drawable.aquarium_reef)
    val transition = rememberInfiniteTransition(label = "aquarium")
    val loop by transition.animateFloat(
        initialValue = 0f,
        targetValue = 1f,
        animationSpec = infiniteRepeatable(
            animation = tween(durationMillis = 60_000, easing = LinearEasing),
            repeatMode = RepeatMode.Restart,
        ),
        label = "aquariumLoop",
    )
    val pill = RoundedCornerShape(50)
    val panel = RoundedCornerShape(24.dp)
    val plaque = RoundedCornerShape(16.dp)
    val panelFill = Color(0xFF05202B).copy(alpha = 0.78f)
    val panelLine = Color(0xFF9FDDE3).copy(alpha = 0.38f)

    Box(
        Modifier
            .fillMaxSize()
            .background(Color(0xFF032232)),
    ) {
        Canvas(Modifier.matchParentSize()) {
            val tau = (2.0 * Math.PI).toFloat()
            val zoom = 1.065f
            val dstW = (size.width * zoom).roundToInt()
            val dstH = (size.height * zoom).roundToInt()
            val driftX = (sin(loop * tau) * size.width * 0.012f).roundToInt()
            val driftY = (sin(loop * tau * 2f + 0.6f) * size.height * 0.004f).roundToInt()
            drawImage(
                image = aquariumPhoto,
                dstOffset = IntOffset(
                    ((size.width - dstW) / 2f).roundToInt() + driftX,
                    ((size.height - dstH) / 2f).roundToInt() + driftY,
                ),
                dstSize = IntSize(dstW, dstH),
                filterQuality = FilterQuality.High,
            )
            drawAquariumWaterShimmer(loop)
            drawAquariumBubbles(loop)
        }
        Box(
            Modifier
                .align(Alignment.TopCenter)
                .fillMaxWidth()
                .height(236.dp)
                .background(
                    Brush.verticalGradient(
                        0f to Color(0xA6001B28),
                        0.55f to Color(0x44001B28),
                        1f to Color.Transparent,
                    ),
                ),
        )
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
                            .background(style.panelTop.copy(alpha = 0.82f))
                            .border(1.5.dp, style.accent.copy(alpha = 0.65f), pill)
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
                            .background(style.accent.copy(alpha = 0.18f))
                            .border(1.5.dp, style.accent.copy(alpha = 0.65f), CircleShape),
                        contentAlignment = Alignment.Center,
                    ) {
                        Canvas(Modifier.size(17.dp)) {
                            val w = size.width
                            val h = size.height
                            val fin = Path().apply {
                                moveTo(w * 0.62f, h * 0.50f)
                                lineTo(w * 0.96f, h * 0.24f)
                                lineTo(w * 0.88f, h * 0.50f)
                                lineTo(w * 0.96f, h * 0.76f)
                                close()
                            }
                            drawPath(fin, Color(0xFFD99A52))
                            drawOval(Color(0xFF5FE0D0), Offset(w * 0.10f, h * 0.25f), Size(w * 0.56f, h * 0.50f))
                            drawCircle(Color(0xFF062B3A), w * 0.055f, Offset(w * 0.26f, h * 0.43f))
                        }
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
                        color = style.ink,
                    )
                    Text(
                        style.brandSubtitle,
                        fontFamily = style.labelFont,
                        fontSize = 7.sp,
                        fontWeight = FontWeight.Bold,
                        letterSpacing = 1.2.sp,
                        color = style.inkSoft,
                    )
                }
                Spacer(Modifier.weight(1f))
                if (!fullScreen) {
                    Box(
                        Modifier
                            .clip(pill)
                            .background(style.panelTop.copy(alpha = 0.78f))
                            .border(1.2.dp, panelLine, pill)
                            .clickable(enabled = !state.loading, onClick = actions.onSync)
                            .padding(horizontal = 8.dp, vertical = 6.dp),
                    ) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Box(
                                Modifier
                                    .size(5.dp)
                                    .clip(CircleShape)
                                    .background(if (state.offline) KairosColors.Warning else Color(0xFF73E6D5)),
                            )
                            Spacer(Modifier.width(4.dp))
                            Text(
                                if (state.loading) "SYNCING" else "SYNC NOW",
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
                            .background(style.inset.copy(alpha = 0.82f))
                            .border(1.4.dp, style.accent.copy(alpha = 0.65f), CircleShape)
                            .clickable(onClick = actions.onOpenSettings),
                        contentAlignment = Alignment.Center,
                    ) {
                        Icon(
                            Icons.Outlined.Settings,
                            contentDescription = "Settings",
                            tint = style.ink,
                            modifier = Modifier.size(16.dp),
                        )
                    }
                } else {
                    Text(
                        if (running) "REC" else "READY",
                        fontFamily = style.labelFont,
                        fontSize = 8.sp,
                        fontWeight = FontWeight.Bold,
                        letterSpacing = style.labelSpacing.sp,
                        color = style.inkSoft,
                    )
                }
            }
            Spacer(Modifier.height(8.dp))
            Row(verticalAlignment = Alignment.CenterVertically) {
                Column(Modifier.weight(1f)) {
                    Text(
                        "Focus",
                        fontFamily = style.titleFont,
                        fontSize = 26.sp,
                        fontWeight = FontWeight.Black,
                        letterSpacing = style.titleSpacing.sp,
                        color = style.ink,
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
                            color = style.inkSoft,
                        )
                    }
                }
                Row(
                    Modifier
                        .clip(pill)
                        .background(style.panelTop.copy(alpha = 0.80f))
                        .border(1.3.dp, panelLine, pill)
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
                                color = if (selected) style.accentInk else style.ink.copy(alpha = 0.64f),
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
                            .background(style.panelTop.copy(alpha = 0.80f))
                            .border(1.3.dp, panelLine, CircleShape)
                            .clickable { actions.onEnterFullScreen(mode) },
                        contentAlignment = Alignment.Center,
                    ) { FullscreenCorners(style.ink) }
                }
            }
            Spacer(Modifier.height(8.dp))
            Box(
                Modifier.weight(1f).fillMaxWidth(),
                contentAlignment = Alignment.Center,
            ) {
                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                    BoxWithConstraints(contentAlignment = Alignment.Center) {
                        val clockSize = minOf(maxWidth - 34.dp, maxHeight - 6.dp).coerceIn(136.dp, 252.dp)
                        Box(Modifier.size(clockSize), contentAlignment = Alignment.Center) {
                            Canvas(Modifier.matchParentSize()) {
                                drawRustyAquariumClock(style, displaySeconds, loop)
                            }
                            val numeralColor = Color(0xFF432313)
                            val numeralSize = (clockSize.value * 0.088f).coerceIn(13f, 22f).sp
                            listOf(
                                Triple("12", Alignment.TopCenter, clockSize * 0.145f),
                                Triple("3", Alignment.CenterEnd, clockSize * 0.15f),
                                Triple("6", Alignment.BottomCenter, clockSize * 0.145f),
                                Triple("9", Alignment.CenterStart, clockSize * 0.15f),
                            ).forEach { (numeral, alignment, inset) ->
                                val numeralModifier = when (alignment) {
                                    Alignment.TopCenter -> Modifier.align(alignment).padding(top = inset)
                                    Alignment.CenterEnd -> Modifier.align(alignment).padding(end = inset)
                                    Alignment.BottomCenter -> Modifier.align(alignment).padding(bottom = inset)
                                    else -> Modifier.align(alignment).padding(start = inset)
                                }
                                Text(
                                    numeral,
                                    modifier = numeralModifier,
                                    fontFamily = FontFamily.Monospace,
                                    fontSize = numeralSize,
                                    fontWeight = FontWeight.Black,
                                    color = numeralColor,
                                    style = TextStyle(
                                        shadow = Shadow(
                                            color = Color(0xFFFFF3D4).copy(alpha = 0.45f),
                                            offset = Offset(0.9f, 1.1f),
                                            blurRadius = 0.6f,
                                        ),
                                    ),
                                )
                            }
                        }
                    }
                    Spacer(Modifier.height(8.dp))
                    Column(
                        Modifier
                            .clip(plaque)
                            .background(Color(0xFF082A33).copy(alpha = 0.86f))
                            .border(1.dp, style.accent.copy(alpha = 0.58f), plaque)
                            .padding(horizontal = 18.dp, vertical = 7.dp),
                        horizontalAlignment = Alignment.CenterHorizontally,
                    ) {
                        Text(
                            retroTimeText(displaySeconds),
                            fontFamily = FontFamily.Monospace,
                            fontSize = 19.sp,
                            fontWeight = FontWeight.Black,
                            letterSpacing = 2.sp,
                            color = Color(0xFFFFE1B5),
                            style = TextStyle(fontFeatureSettings = "tnum"),
                        )
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Box(
                                Modifier
                                    .size(4.dp)
                                    .clip(CircleShape)
                                    .background(if (running) Color(0xFF73E6D5) else style.inkSoft.copy(alpha = 0.5f)),
                            )
                            Spacer(Modifier.width(5.dp))
                            Text(
                                footerLeft,
                                fontFamily = style.labelFont,
                                fontSize = 7.sp,
                                fontWeight = FontWeight.Bold,
                                letterSpacing = 0.9.sp,
                                color = style.inkSoft,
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
                    .background(style.panelTop.copy(alpha = 0.55f))
                    .clickable(onClick = actions.onEdit)
                    .padding(horizontal = 12.dp, vertical = 5.dp),
                fontFamily = style.labelFont,
                fontSize = 9.sp,
                fontWeight = FontWeight.Bold,
                letterSpacing = style.labelSpacing.sp,
                color = style.ink.copy(alpha = 0.88f),
            )
            Spacer(Modifier.height(4.dp))
            Column(
                Modifier
                    .fillMaxWidth()
                    .clip(panel)
                    .background(panelFill)
                    .border(1.4.dp, panelLine, panel)
                    .padding(10.dp),
            ) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Text(
                        style.workingLabel,
                        fontFamily = style.labelFont,
                        fontSize = 8.sp,
                        fontWeight = FontWeight.Bold,
                        letterSpacing = style.labelSpacing.sp,
                        color = style.ink.copy(alpha = 0.68f),
                    )
                    Spacer(Modifier.weight(1f))
                    Text(
                        style.projectLabel,
                        fontFamily = style.labelFont,
                        fontSize = 7.sp,
                        fontWeight = FontWeight.Bold,
                        letterSpacing = 1.sp,
                        color = style.ink.copy(alpha = 0.40f),
                    )
                }
                Spacer(Modifier.height(5.dp))
                CategoryProjectPicker(
                    style = style,
                    state = state,
                    selectedProject = selectedProject,
                    onProject = actions.onProject,
                    backgroundColor = Color(0xFF0A3540).copy(alpha = 0.90f),
                    borderColor = panelLine,
                    contentColor = style.ink,
                    borderWidth = 1.3.dp,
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
                            backgroundColor = Color(0xFF0A2F39), borderColor = panelLine, borderWidth = 1.5.dp, size = 52.dp,
                        ) { SkipGlyph(style.ink) }
                    }
                    if (showTimerStop || showPomodoroActions) {
                        SquareActionButton(
                            style = style, onClick = actions.onStop, shape = CircleShape,
                            backgroundColor = Color(0xFF0A2F39), borderColor = panelLine, borderWidth = 1.5.dp, size = 52.dp,
                        ) { StopGlyph(style.ink, size = 17.dp) }
                    }
                }
            }
            Spacer(Modifier.height(2.dp))
        }
        Canvas(Modifier.matchParentSize()) {
            drawAquariumFrontGlass(loop)
        }
    }
}

private fun DrawScope.drawAquariumWaterShimmer(loop: Float) {
    val w = size.width
    val h = size.height
    val unit = w / 390f
    val tau = (2.0 * Math.PI).toFloat()

    // Animated surface caustic ribbons drifting across the real photo.
    repeat(5) { layer ->
        val path = Path()
        val baseY = h * (0.055f + layer * 0.028f)
        val amp = unit * (4.5f + layer * 1.8f)
        val frequency = 26
        for (i in 0..frequency) {
            val x = w * i / frequency.toFloat()
            val phase = i * 0.74f + layer * 1.3f
            val y = baseY +
                sin(phase + loop * tau * (1 + layer)) * amp +
                sin(phase * 2.1f - loop * tau * 2) * amp * 0.35f
            if (i == 0) path.moveTo(x, y) else path.lineTo(x, y)
        }
        drawPath(
            path,
            Color(0xFFE8FFFF).copy(alpha = 0.14f - layer * 0.02f),
            style = Stroke(width = unit * (2.2f - layer * 0.28f), cap = StrokeCap.Round),
        )
    }

    // Soft dappled sunlight patches near the surface.
    repeat(5) { index ->
        val phase = loop * tau + index * 1.1f
        val cx = w * (0.15f + index * 0.18f + 0.055f * sin(phase))
        val cy = h * (0.05f + (index % 3) * 0.048f + 0.006f * cos(phase * 1.3f))
        val rx = w * (0.10f + (index % 2) * 0.045f)
        drawOval(
            Brush.radialGradient(
                colors = listOf(Color(0xFFEAFFFF).copy(alpha = 0.085f), Color.Transparent),
                center = Offset(cx, cy),
                radius = rx,
            ),
            topLeft = Offset(cx - rx, cy - rx * 0.34f),
            size = Size(rx * 2f, rx * 0.68f),
        )
    }

    // Slow suspended particles add depth without hiding the photograph.
    repeat(18) { index ->
        val drift = sin((loop + index * 0.043f) * tau) * unit * 5.5f
        val px = w * ((index * 31) % 100) / 100f + drift
        val py = h * (0.08f + ((index * 57) % 76) / 100f)
        val pr = unit * (0.55f + (index % 3) * 0.36f)
        drawCircle(
            Color(0xFFE9FFFF).copy(alpha = 0.08f + (index % 4) * 0.025f),
            pr,
            Offset(px, py),
        )
    }
}

private fun DrawScope.drawAquariumFrontGlass(loop: Float) {
    val w = size.width
    val h = size.height
    val unit = w / 390f
    val tau = (2.0 * Math.PI).toFloat()
    val shift = sin(loop * tau) * w * 0.018f

    // Broad diagonal reflections on the front glass pane.
    val bandOne = Path().apply {
        moveTo(-w * 0.16f + shift, 0f)
        lineTo(w * 0.09f + shift, 0f)
        lineTo(w * 0.45f + shift, h)
        lineTo(w * 0.21f + shift, h)
        close()
    }
    drawPath(
        bandOne,
        Brush.linearGradient(
            colors = listOf(
                Color.White.copy(alpha = 0.01f),
                Color.White.copy(alpha = 0.085f),
                Color(0xFFD7FFFF).copy(alpha = 0.025f),
                Color.Transparent,
            ),
            start = Offset(0f, 0f),
            end = Offset(w * 0.46f, h),
        ),
    )
    val bandTwo = Path().apply {
        moveTo(w * 0.70f - shift * 0.7f, 0f)
        lineTo(w * 0.765f - shift * 0.7f, 0f)
        lineTo(w * 1.10f - shift * 0.7f, h)
        lineTo(w * 1.00f - shift * 0.7f, h)
        close()
    }
    drawPath(
        bandTwo,
        Brush.linearGradient(
            colors = listOf(
                Color.Transparent,
                Color(0xFFD7FFFF).copy(alpha = 0.055f),
                Color.White.copy(alpha = 0.015f),
                Color.Transparent,
            ),
            start = Offset(w * 0.72f, 0f),
            end = Offset(w * 1.02f, h),
        ),
    )

    // Thick glass edges with bright bevels and dark internal refraction shadows.
    drawRect(
        Brush.horizontalGradient(
            colors = listOf(
                Color(0xFFEDFFFF).copy(alpha = 0.30f),
                Color(0xFFBCEFF8).copy(alpha = 0.12f),
                Color.Transparent,
            ),
            startX = 0f,
            endX = unit * 24f,
        ),
        topLeft = Offset.Zero,
        size = Size(unit * 24f, h),
    )
    drawRect(
        Brush.horizontalGradient(
            colors = listOf(Color(0xFF00121C).copy(alpha = 0.38f), Color.Transparent),
            startX = unit * 24f,
            endX = unit * 42f,
        ),
        topLeft = Offset(unit * 24f, 0f),
        size = Size(unit * 18f, h),
    )
    drawRect(
        Brush.horizontalGradient(
            colors = listOf(
                Color.Transparent,
                Color(0xFFBCEFF8).copy(alpha = 0.07f),
                Color(0xFFE8FFFF).copy(alpha = 0.22f),
            ),
            startX = w - unit * 20f,
            endX = w,
        ),
        topLeft = Offset(w - unit * 20f, 0f),
        size = Size(unit * 20f, h),
    )
    drawLine(
        Color(0xFFFFFFFF).copy(alpha = 0.20f),
        Offset(unit * 4f, 0f),
        Offset(unit * 4f, h),
        strokeWidth = unit * 1.3f,
    )
    drawLine(
        Color(0xFFD4FFFF).copy(alpha = 0.15f),
        Offset(w - unit * 4f, 0f),
        Offset(w - unit * 4f, h),
        strokeWidth = unit * 1.1f,
    )

    // Top glass rim and water-line refraction highlight.
    drawRect(
        Brush.verticalGradient(
            colors = listOf(
                Color(0xFFE9FFFF).copy(alpha = 0.24f),
                Color(0xFF92DEEC).copy(alpha = 0.08f),
                Color.Transparent,
            ),
            startY = 0f,
            endY = unit * 24f,
        ),
        topLeft = Offset.Zero,
        size = Size(w, unit * 24f),
    )
    drawLine(
        Color.White.copy(alpha = 0.26f),
        Offset(0f, unit * 2.6f),
        Offset(w, unit * 2.6f),
        strokeWidth = unit * 1.1f,
    )

    // Specular glints at the glass corners.
    drawCircle(
        Brush.radialGradient(
            colors = listOf(Color.White.copy(alpha = 0.22f), Color.Transparent),
            center = Offset(unit * 8f, unit * 8f),
            radius = unit * 62f,
        ),
        radius = unit * 62f,
        center = Offset(unit * 8f, unit * 8f),
    )
    drawCircle(
        Brush.radialGradient(
            colors = listOf(Color.White.copy(alpha = 0.16f), Color.Transparent),
            center = Offset(w - unit * 10f, h - unit * 10f),
            radius = unit * 52f,
        ),
        radius = unit * 52f,
        center = Offset(w - unit * 10f, h - unit * 10f),
    )

    // Subtle edge falloff for added glass thickness and depth.
    drawRect(
        Brush.horizontalGradient(
            colors = listOf(
                Color(0xFF00121C).copy(alpha = 0.20f),
                Color.Transparent,
                Color(0xFF00121C).copy(alpha = 0.16f),
            ),
            startX = 0f,
            endX = w,
        ),
        topLeft = Offset.Zero,
        size = Size(w, h),
    )
}

private fun DrawScope.drawAquariumBubbles(loop: Float) {
    val unit = size.width / 390f
    val tau = (2.0 * Math.PI).toFloat()
    aquariumBubbles.forEachIndexed { index, spec ->
        val progress = (loop * spec.cycles + spec.phase) % 1f
        val wobble = 0.96f + 0.06f * sin((progress * 3f + index * 0.7f) * tau)
        val radius = spec.radius * unit * wobble
        val x = size.width * spec.x + sin((progress * 2.2f + spec.phase * 7f) * tau) * spec.wobble * radius
        val y = size.height * (1.03f - progress * 1.08f)
        val alpha = when {
            progress < 0.08f -> progress / 0.08f
            progress > 0.90f -> (1f - progress) / 0.10f
            else -> 1f
        } * 0.78f
        val center = Offset(x, y)
        drawCircle(
            Color(0xFFB7F8FF).copy(alpha = alpha * 0.10f),
            radius * 1.55f,
            center,
        )
        drawCircle(
            Brush.radialGradient(
                colors = listOf(
                    Color.White.copy(alpha = alpha * 0.34f),
                    Color(0xFFB9F7FA).copy(alpha = alpha * 0.07f),
                    Color(0xFF4FB4C0).copy(alpha = alpha * 0.24f),
                ),
                center = Offset(x - radius * 0.36f, y - radius * 0.40f),
                radius = radius * 1.40f,
            ),
            radius,
            center,
        )
        drawCircle(
            Color(0xFF125D69).copy(alpha = alpha * 0.46f),
            radius,
            center,
            style = Stroke(width = (0.75f + radius * 0.07f).coerceAtMost(2.5f * unit)),
        )
        drawArc(
            Color(0xFFF0FFFF).copy(alpha = alpha * 0.90f),
            startAngle = 188f,
            sweepAngle = 118f,
            useCenter = false,
            topLeft = Offset(x - radius * 0.90f, y - radius * 0.90f),
            size = Size(radius * 1.80f, radius * 1.80f),
            style = Stroke(width = (0.65f + radius * 0.055f).coerceAtMost(2.2f * unit), cap = StrokeCap.Round),
        )
        drawArc(
            Color(0xFF7EE3EA).copy(alpha = alpha * 0.40f),
            startAngle = 16f,
            sweepAngle = 112f,
            useCenter = false,
            topLeft = Offset(x - radius * 0.80f, y - radius * 0.80f),
            size = Size(radius * 1.60f, radius * 1.60f),
            style = Stroke(width = (0.55f + radius * 0.04f).coerceAtMost(1.8f * unit), cap = StrokeCap.Round),
        )
        drawOval(
            Color.White.copy(alpha = alpha * 0.92f),
            topLeft = Offset(x - radius * 0.58f, y - radius * 0.60f),
            size = Size(radius * 0.60f, radius * 0.32f),
        )
        drawCircle(
            Color.White.copy(alpha = alpha * 0.60f),
            radius * 0.14f,
            Offset(x + radius * 0.36f, y + radius * 0.38f),
        )
    }
}

private fun DrawScope.drawRustyAquariumClock(style: RetroStyle, displaySeconds: Long, loop: Float) {
    val c = center
    val r = size.minDimension * 0.46f
    val tau = (2.0 * Math.PI).toFloat()
    val pulse = 0.10f + 0.025f * sin(loop * tau * 2f)

    val rustDeep = Color(0xFF4C1D0B)
    val rustBrown = Color(0xFF7C3315)
    val rustOrange = Color(0xFFB7531E)
    val rustBright = Color(0xFFDA7A36)
    val rustPale = Color(0xFFEAA560)
    val patinaGreen = Color(0xFF2F6A5B)

    // Soft dark halo keeps the clock readable over the busy reef photograph.
    drawCircle(
        Brush.radialGradient(
            colors = listOf(
                Color(0xFF00080E).copy(alpha = 0.62f),
                Color(0xFF00080E).copy(alpha = 0.26f),
                Color.Transparent,
            ),
            center = c,
            radius = r * 1.56f,
        ),
        radius = r * 1.56f,
        center = c,
    )
    drawCircle(Color(0xFF63E6D8).copy(alpha = pulse), r * 1.16f, c)

    // Drop shadow against the water behind the heavy metal case.
    drawCircle(
        Color(0xFF001018).copy(alpha = 0.42f),
        r * 1.025f,
        c + Offset(r * 0.018f, r * 0.035f),
    )

    // Thick aged metal bezel with a diagonal brushed-metal sheen.
    drawCircle(
        Color(0xFF2A1208),
        r * 1.0f,
        c,
    )
    drawCircle(
        brush = Brush.linearGradient(
            colorStops = arrayOf(
                0.00f to Color(0xFF3A1B0B),
                0.14f to Color(0xFF8D4B22),
                0.30f to Color(0xFFD89C56),
                0.43f to Color(0xFFF6D095),
                0.57f to Color(0xFFBB7338),
                0.72f to Color(0xFF673217),
                0.86f to Color(0xFF2D1409),
                1.00f to Color(0xFF75401E),
            ),
            start = Offset(c.x - r, c.y - r),
            end = Offset(c.x + r, c.y + r),
        ),
        radius = r * 0.982f,
        center = c,
    )

    // Fine machining grooves around the rim.
    for (index in 0 until 96) {
        val angle = Math.toRadians(index * 3.75 - 90.0)
        val inner = r * 0.902f
        val outer = r * 0.972f
        val start = Offset(c.x + cos(angle).toFloat() * inner, c.y + sin(angle).toFloat() * inner)
        val end = Offset(c.x + cos(angle).toFloat() * outer, c.y + sin(angle).toFloat() * outer)
        drawLine(
            if (index % 2 == 0) Color.White.copy(alpha = 0.055f) else Color.Black.copy(alpha = 0.09f),
            start,
            end,
            strokeWidth = r * 0.008f,
            cap = StrokeCap.Butt,
        )
    }

    // Machined ridges, beveled lips and bright specular highlights.
    drawCircle(Color(0xFF1F0D06), r * 0.975f, c, style = Stroke(r * 0.024f))
    drawCircle(Color(0xFFFFDA9A).copy(alpha = 0.34f), r * 0.952f, c, style = Stroke(r * 0.011f))
    drawCircle(Color(0xFF2B1207).copy(alpha = 0.90f), r * 0.928f, c, style = Stroke(r * 0.020f))
    drawCircle(Color(0xFFE9B26B).copy(alpha = 0.40f), r * 0.905f, c, style = Stroke(r * 0.010f))
    drawCircle(Color(0xFF170A04), r * 0.888f, c, style = Stroke(r * 0.026f))
    drawArc(
        Color(0xFFFFE7BF).copy(alpha = 0.47f),
        startAngle = 198f,
        sweepAngle = 72f,
        useCenter = false,
        topLeft = Offset(c.x - r * 0.958f, c.y - r * 0.958f),
        size = Size(r * 1.916f, r * 1.916f),
        style = Stroke(width = r * 0.018f, cap = StrokeCap.Round),
    )
    drawArc(
        Color(0xFF6CD5DB).copy(alpha = 0.22f),
        startAngle = 22f,
        sweepAngle = 64f,
        useCenter = false,
        topLeft = Offset(c.x - r * 0.938f, c.y - r * 0.938f),
        size = Size(r * 1.876f, r * 1.876f),
        style = Stroke(width = r * 0.013f, cap = StrokeCap.Round),
    )

    // Pitted corrosion and rust blooms across the metal bezel.
    for (index in 0 until 86) {
        val angle = Math.toRadians((index * 137) % 360 - 90.0)
        val depth = 0.894f + ((index * 53) % 100) / 100f * 0.082f
        val p = Offset(c.x + cos(angle).toFloat() * r * depth, c.y + sin(angle).toFloat() * r * depth)
        val blotch = r * (0.006f + ((index * 29) % 10) / 10f * 0.017f)
        val color = when (index % 5) {
            0 -> rustDeep
            1 -> rustBrown
            2 -> rustOrange
            3 -> rustBright
            else -> patinaGreen
        }
        drawCircle(color.copy(alpha = 0.34f + (index % 4) * 0.08f), blotch, p)
        if (index % 3 == 0) {
            drawCircle(rustPale.copy(alpha = 0.29f), blotch * 0.42f, p + Offset(-blotch * 0.25f, -blotch * 0.25f))
        }
    }

    // Larger crusted rust patches on the rim.
    val patchCenters = listOf(
        215f to (0.946f to 0.085f),
        242f to (0.925f to 0.060f),
        285f to (0.955f to 0.070f),
        318f to (0.932f to 0.052f),
        42f to (0.942f to 0.065f),
        132f to (0.948f to 0.075f),
        162f to (0.928f to 0.056f),
    )
    patchCenters.forEachIndexed { index, (angleDeg, sizeSpec) ->
        val (depth, sizeFrac) = sizeSpec
        val angle = Math.toRadians(angleDeg.toDouble())
        val base = Offset(
            c.x + cos(angle).toFloat() * r * depth,
            c.y + sin(angle).toFloat() * r * depth,
        )
        val baseSize = r * sizeFrac
        val cluster = listOf(
            Triple(0f, 0f, 0.70f),
            Triple(-0.75f, 0.25f, 0.48f),
            Triple(0.62f, 0.40f, 0.42f),
            Triple(0.22f, -0.66f, 0.40f),
            Triple(-0.42f, -0.45f, 0.34f),
        )
        cluster.forEachIndexed { spot, (dx, dy, scale) ->
            val p = base + Offset(dx * baseSize, dy * baseSize)
            val rr = baseSize * scale
            drawCircle(
                when ((index + spot) % 4) {
                    0 -> rustBrown
                    1 -> rustOrange
                    2 -> rustDeep
                    else -> rustBright
                }.copy(alpha = 0.55f),
                rr,
                p,
            )
            if (spot == 0) {
                drawCircle(rustPale.copy(alpha = 0.34f), rr * 0.52f, p + Offset(-rr * 0.22f, -rr * 0.24f))
            }
        }
    }

    // Recessed dark seat for the dial glass.
    drawCircle(Color(0xFF1C0B05), r * 0.885f, c)
    drawCircle(Color(0xFF0C0503), r * 0.862f, c)

    // Aged enamel dial face: warm ivory with darkened, water-stained edges.
    drawCircle(
        brush = Brush.radialGradient(
            colorStops = arrayOf(
                0.00f to Color(0xFFFCF0D4),
                0.42f to Color(0xFFF2DFBB),
                0.72f to Color(0xFFE2C797),
                0.90f to Color(0xFFCBA772),
                1.00f to Color(0xFFA77B48),
            ),
            center = Offset(c.x - r * 0.24f, c.y - r * 0.30f),
            radius = r * 1.08f,
        ),
        radius = r * 0.878f,
        center = c,
    )

    // Subtle enamel mottling and fine age grain.
    for (index in 0 until 110) {
        val angle = Math.toRadians(((index * 83) % 360).toDouble())
        val dist = r * 0.86f * kotlin.math.sqrt(((index * 47) % 100) / 100f)
        val p = Offset(c.x + cos(angle).toFloat() * dist, c.y + sin(angle).toFloat() * dist)
        val dot = r * (0.010f + ((index * 31) % 10) / 10f * 0.028f)
        drawCircle(
            when (index % 4) {
                0 -> rustBrown.copy(alpha = 0.05f)
                1 -> patinaGreen.copy(alpha = 0.055f)
                2 -> Color.White.copy(alpha = 0.055f)
                else -> rustOrange.copy(alpha = 0.04f)
            },
            dot,
            p,
        )
    }

    // Water stain blooms spreading across the dial.
    val stainCenters = listOf(
        Triple(212f, 0.55f, 0.185f),
        Triple(246f, 0.48f, 0.145f),
        Triple(308f, 0.42f, 0.160f),
        Triple(28f, 0.58f, 0.170f),
        Triple(86f, 0.64f, 0.125f),
        Triple(142f, 0.56f, 0.150f),
        Triple(174f, 0.36f, 0.105f),
    )
    stainCenters.forEachIndexed { index, (angleDeg, depth, sizeFrac) ->
        val angle = Math.toRadians(angleDeg.toDouble())
        val p = Offset(
            c.x + cos(angle).toFloat() * r * depth,
            c.y + sin(angle).toFloat() * r * depth,
        )
        val rr = r * sizeFrac
        drawCircle(rustBrown.copy(alpha = 0.11f), rr, p)
        drawCircle(rustOrange.copy(alpha = 0.10f), rr * 0.76f, p + Offset(rr * 0.10f, -rr * 0.08f))
        drawCircle(rustDeep.copy(alpha = 0.08f), rr * 0.47f, p + Offset(-rr * 0.08f, rr * 0.06f))
        if (index % 2 == 0) {
            drawCircle(patinaGreen.copy(alpha = 0.08f), rr * 0.92f, p + Offset(rr * 0.18f, rr * 0.14f))
        }
        drawCircle(rustDeep.copy(alpha = 0.12f), rr * 0.98f, p, style = Stroke(width = r * 0.004f))
    }

    // Rust creeping inward from the dial edge.
    val rimRustArcs = listOf(
        Triple(196f, 68f, 0.034f),
        Triple(250f, 48f, 0.026f),
        Triple(322f, 54f, 0.030f),
        Triple(22f, 62f, 0.028f),
        Triple(128f, 46f, 0.024f),
    )
    rimRustArcs.forEachIndexed { index, (startAngle, sweep, widthFrac) ->
        val inset = r * 0.842f
        drawArc(
            brush = Brush.sweepGradient(
                colors = listOf(
                    Color.Transparent,
                    rustBrown.copy(alpha = 0.34f),
                    rustOrange.copy(alpha = 0.42f),
                    rustBright.copy(alpha = 0.28f),
                    Color.Transparent,
                ),
                center = c,
            ),
            startAngle = startAngle,
            sweepAngle = sweep,
            useCenter = false,
            topLeft = Offset(c.x - inset, c.y - inset),
            size = Size(inset * 2f, inset * 2f),
            style = Stroke(width = r * widthFrac, cap = StrokeCap.Round),
            alpha = if (index % 2 == 0) 0.82f else 0.64f,
        )
        val innerInset = r * 0.806f
        drawArc(
            rustDeep.copy(alpha = 0.24f),
            startAngle = startAngle + 8f,
            sweepAngle = sweep * 0.58f,
            useCenter = false,
            topLeft = Offset(c.x - innerInset, c.y - innerInset),
            size = Size(innerInset * 2f, innerInset * 2f),
            style = Stroke(width = r * widthFrac * 0.45f, cap = StrokeCap.Round),
        )
    }

    // Tapered rust drips running down onto the dial from the upper bezel.
    fun rustDrip(angleDeg: Float, lengthFraction: Float, widthFrac: Float, curve: Float) {
        val angle = Math.toRadians(angleDeg.toDouble())
        val dir = Offset(cos(angle).toFloat(), sin(angle).toFloat())
        val perp = Offset(-dir.y, dir.x)
        val start = c + dir * r * 0.845f
        val end = c + dir * r * (0.845f - lengthFraction)
        val control = c + dir * r * (0.845f - lengthFraction * 0.48f) + perp * r * curve
        val path = Path().apply {
            moveTo(start.x, start.y)
            quadraticTo(control.x, control.y, end.x, end.y)
        }
        drawPath(
            path,
            rustDeep.copy(alpha = 0.34f),
            style = Stroke(width = r * widthFrac * 1.45f, cap = StrokeCap.Round),
        )
        drawPath(
            path,
            rustOrange.copy(alpha = 0.48f),
            style = Stroke(width = r * widthFrac, cap = StrokeCap.Round),
        )
        drawPath(
            path,
            rustBright.copy(alpha = 0.30f),
            style = Stroke(width = r * widthFrac * 0.42f, cap = StrokeCap.Round),
        )
        drawCircle(rustBrown.copy(alpha = 0.50f), r * widthFrac * 0.95f, end)
        drawCircle(rustPale.copy(alpha = 0.32f), r * widthFrac * 0.38f, end + Offset(-r * widthFrac * 0.24f, -r * widthFrac * 0.18f))
    }
    rustDrip(-78f, 0.34f, 0.028f, 0.035f)
    rustDrip(-102f, 0.21f, 0.020f, -0.025f)
    rustDrip(-58f, 0.15f, 0.017f, 0.018f)
    rustDrip(-132f, 0.18f, 0.016f, -0.022f)
    rustDrip(18f, 0.19f, 0.018f, 0.026f)

    // Hairline scratches and chipped enamel near the rim.
    val scratches = listOf(
        Triple(Offset(c.x - r * 0.52f, c.y - r * 0.34f), Offset(c.x - r * 0.10f, c.y - r * 0.62f), 0.004f),
        Triple(Offset(c.x + r * 0.12f, c.y + r * 0.56f), Offset(c.x + r * 0.54f, c.y + r * 0.32f), 0.0035f),
        Triple(Offset(c.x - r * 0.44f, c.y + r * 0.44f), Offset(c.x - r * 0.18f, c.y + r * 0.57f), 0.0035f),
        Triple(Offset(c.x + r * 0.28f, c.y - r * 0.57f), Offset(c.x + r * 0.55f, c.y - r * 0.33f), 0.003f),
    )
    scratches.forEach { (start, end, width) ->
        drawLine(Color.White.copy(alpha = 0.13f), start, end, strokeWidth = r * width, cap = StrokeCap.Round)
        drawLine(
            Color(0xFF5A351D).copy(alpha = 0.10f),
            start + Offset(r * 0.003f, r * 0.004f),
            end + Offset(r * 0.003f, r * 0.004f),
            strokeWidth = r * width * 0.7f,
            cap = StrokeCap.Round,
        )
    }
    val chips = listOf(
        Triple(238f, 0.745f, 0.020f),
        Triple(264f, 0.760f, 0.017f),
        Triple(288f, 0.735f, 0.014f),
        Triple(46f, 0.750f, 0.016f),
    )
    chips.forEach { (angleDeg, depth, rr) ->
        val angle = Math.toRadians(angleDeg.toDouble())
        val p = Offset(c.x + cos(angle).toFloat() * r * depth, c.y + sin(angle).toFloat() * r * depth)
        drawCircle(Color(0xFF2D160B).copy(alpha = 0.58f), r * rr, p)
        drawCircle(rustOrange.copy(alpha = 0.50f), r * rr * 0.72f, p)
        drawCircle(rustPale.copy(alpha = 0.30f), r * rr * 0.34f, p + Offset(-r * rr * 0.22f, -r * rr * 0.20f))
    }

    // Chapter rings and ink minute ticks.
    drawCircle(Color(0xFF5C351D).copy(alpha = 0.36f), r * 0.822f, c, style = Stroke(r * 0.012f))
    drawCircle(Color(0xFF5C351D).copy(alpha = 0.24f), r * 0.692f, c, style = Stroke(r * 0.006f))
    for (index in 0 until 60) {
        val angle = Math.toRadians(index * 6.0 - 90.0)
        val major = index % 5 == 0
        val inner = if (major) r * 0.700f else r * 0.758f
        val outer = r * 0.808f
        val start = Offset(c.x + cos(angle).toFloat() * inner, c.y + sin(angle).toFloat() * inner)
        val end = Offset(c.x + cos(angle).toFloat() * outer, c.y + sin(angle).toFloat() * outer)
        val fade = if (major) 0.86f else 0.42f + (index % 3) * 0.10f
        drawLine(
            Color(0xFF43220F).copy(alpha = fade),
            start,
            end,
            strokeWidth = if (major) r * 0.029f else r * 0.011f,
            cap = StrokeCap.Round,
        )
        if (major) {
            val highlightStart = start + Offset(r * 0.006f, r * 0.006f)
            val highlightEnd = end + Offset(r * 0.006f, r * 0.006f)
            drawLine(
                Color(0xFFFFF3D6).copy(alpha = 0.22f),
                highlightStart,
                highlightEnd,
                strokeWidth = r * 0.006f,
                cap = StrokeCap.Round,
            )
        }
    }

    // Iron clock hands with steel highlights, shadows and a rust-red second hand.
    val secondAngle = (displaySeconds % 60) * 6f
    val minuteAngle = ((displaySeconds % 3600) / 3600f) * 360f
    val hourAngle = ((displaySeconds % 43200) / 43200f) * 360f

    fun handPath(origin: Offset, length: Float, halfWidth: Float, tail: Float): Path = Path().apply {
        moveTo(origin.x - halfWidth, origin.y)
        quadraticTo(origin.x - halfWidth * 0.58f, origin.y - length * 0.50f, origin.x, origin.y - length)
        quadraticTo(origin.x + halfWidth * 0.58f, origin.y - length * 0.50f, origin.x + halfWidth, origin.y)
        lineTo(origin.x + halfWidth * 0.42f, origin.y + tail)
        lineTo(origin.x - halfWidth * 0.42f, origin.y + tail)
        close()
    }

    fun drawMetalHand(angleDeg: Float, length: Float, halfWidth: Float, tail: Float, color: Color) {
        rotate(angleDeg, pivot = c) {
            drawPath(
                handPath(c + Offset(r * 0.026f, r * 0.036f), length, halfWidth, tail),
                Color(0xFF001015).copy(alpha = 0.28f),
            )
            drawPath(handPath(c, length, halfWidth, tail), color)
            drawPath(
                handPath(c + Offset(-r * 0.006f, -r * 0.006f), length * 0.98f, halfWidth * 0.45f, 0f),
                Color.White.copy(alpha = 0.16f),
            )
            drawLine(
                Color(0xFFE7B376).copy(alpha = 0.17f),
                Offset(c.x - halfWidth * 0.25f, c.y - length * 0.12f),
                Offset(c.x - halfWidth * 0.08f, c.y - length * 0.84f),
                strokeWidth = halfWidth * 0.26f,
                cap = StrokeCap.Round,
            )
        }
    }

    drawMetalHand(hourAngle, r * 0.430f, r * 0.052f, r * 0.060f, Color(0xFF2E1911))
    drawMetalHand(minuteAngle, r * 0.650f, r * 0.033f, r * 0.095f, Color(0xFF28140D))

    // Second hand: slender rusty red needle with counterweight.
    rotate(secondAngle, pivot = c) {
        val shadowOffset = Offset(r * 0.024f, r * 0.030f)
        drawLine(
            Color(0xFF001015).copy(alpha = 0.26f),
            c + shadowOffset - Offset(0f, r * 0.17f),
            c + shadowOffset - Offset(0f, r * 0.78f),
            strokeWidth = r * 0.018f,
            cap = StrokeCap.Round,
        )
        drawLine(
            Color(0xFF8F2E18),
            c + Offset(0f, r * 0.17f),
            c - Offset(0f, r * 0.780f),
            strokeWidth = r * 0.015f,
            cap = StrokeCap.Round,
        )
        drawLine(
            Color(0xFFE17A41).copy(alpha = 0.72f),
            c + Offset(-r * 0.003f, r * 0.13f),
            c - Offset(r * 0.003f, r * 0.760f),
            strokeWidth = r * 0.006f,
            cap = StrokeCap.Round,
        )
        drawCircle(rustDeep, r * 0.035f, c + Offset(0f, r * 0.17f))
        drawCircle(rustOrange.copy(alpha = 0.78f), r * 0.020f, c + Offset(-r * 0.004f, r * 0.165f))
    }

    // Layered brass hub with central pin and highlight.
    drawCircle(Color(0xFF001015).copy(alpha = 0.32f), r * 0.098f, c + Offset(r * 0.015f, r * 0.022f))
    drawCircle(
        brush = Brush.radialGradient(
            colorStops = arrayOf(
                0.00f to Color(0xFFFFD58F),
                0.38f to Color(0xFFC58042),
                0.78f to Color(0xFF6F391B),
                1.00f to Color(0xFF2E150A),
            ),
            center = Offset(c.x - r * 0.026f, c.y - r * 0.030f),
            radius = r * 0.13f,
        ),
        radius = r * 0.082f,
        center = c,
    )
    drawCircle(Color(0xFF291108).copy(alpha = 0.75f), r * 0.082f, c, style = Stroke(r * 0.012f))
    drawCircle(
        brush = Brush.radialGradient(
            colors = listOf(Color(0xFFE4AA62), Color(0xFF8F4E25), Color(0xFF3A1B0C)),
            center = Offset(c.x - r * 0.010f, c.y - r * 0.012f),
            radius = r * 0.05f,
        ),
        radius = r * 0.035f,
        center = c,
    )
    drawCircle(Color(0xFF1A0B05), r * 0.015f, c)
    drawCircle(Color(0xFFFFE2B0).copy(alpha = 0.70f), r * 0.006f, c + Offset(-r * 0.009f, -r * 0.011f))

    // Rivets around the metal bezel with oxidation halos and rust runs.
    for (index in 0 until 12) {
        val angle = Math.toRadians(index * 30.0 - 90.0)
        val dir = Offset(cos(angle).toFloat(), sin(angle).toFloat())
        val p = c + dir * r * 0.951f
        val haloRadius = r * (0.040f + (index % 3) * 0.006f)
        drawCircle(rustBrown.copy(alpha = 0.34f), haloRadius, p + Offset(r * 0.01f, r * 0.015f))
        drawCircle(Color(0xFF2A1208).copy(alpha = 0.82f), r * 0.035f, p + Offset(r * 0.006f, r * 0.009f))
        drawCircle(
            brush = Brush.radialGradient(
                colors = listOf(Color(0xFFF5C887), Color(0xFFA86633), Color(0xFF4A2410)),
                center = p + Offset(-r * 0.011f, -r * 0.012f),
                radius = r * 0.050f,
            ),
            radius = r * 0.029f,
            center = p,
        )
        drawCircle(Color(0xFFFFE5B8).copy(alpha = 0.68f), r * 0.008f, p + Offset(-r * 0.008f, -r * 0.009f))
        if (index % 2 == 0) {
            val streakStart = p + Offset(0f, r * 0.036f)
            drawLine(
                rustOrange.copy(alpha = 0.34f),
                streakStart,
                streakStart + Offset(r * 0.012f * dir.x, r * 0.075f),
                strokeWidth = r * 0.012f,
                cap = StrokeCap.Round,
            )
        }
    }

    // Clusters of barnacles fused to the lower-right bezel.
    val barnacleAngles = floatArrayOf(0.62f, 0.78f, 0.96f, 1.16f, 1.35f, 1.49f)
    barnacleAngles.forEachIndexed { index, angle ->
        val dist = r * (0.878f + (index % 2) * 0.032f)
        val bp = Offset(c.x + cos(angle) * dist, c.y + sin(angle) * dist)
        val br = r * (0.030f + (index % 3) * 0.007f)
        drawCircle(Color(0xFF0A1A1D).copy(alpha = 0.42f), br * 1.12f, bp + Offset(r * 0.007f, r * 0.010f))
        drawCircle(Color(0xFFD9C7A5).copy(alpha = 0.92f), br, bp)
        drawCircle(Color(0xFF7D6B50).copy(alpha = 0.68f), br * 0.72f, bp, style = Stroke(br * 0.22f))
        drawCircle(Color(0xFF4F3523).copy(alpha = 0.78f), br * 0.38f, bp)
        drawCircle(Color(0xFFFFF1D4).copy(alpha = 0.62f), br * 0.17f, bp + Offset(-br * 0.22f, -br * 0.24f))
    }

    // Glass dome reflections and a faint diagonal sheen.
    drawArc(
        Color.White.copy(alpha = 0.20f),
        startAngle = 198f,
        sweepAngle = 72f,
        useCenter = false,
        topLeft = Offset(c.x - r * 0.80f, c.y - r * 0.80f),
        size = Size(r * 1.60f, r * 1.60f),
        style = Stroke(width = r * 0.040f, cap = StrokeCap.Round),
    )
    drawArc(
        Color.White.copy(alpha = 0.09f),
        startAngle = 30f,
        sweepAngle = 46f,
        useCenter = false,
        topLeft = Offset(c.x - r * 0.75f, c.y - r * 0.75f),
        size = Size(r * 1.50f, r * 1.50f),
        style = Stroke(width = r * 0.024f, cap = StrokeCap.Round),
    )
    val glare = Path().apply {
        moveTo(c.x - r * 0.58f, c.y - r * 0.79f)
        lineTo(c.x - r * 0.30f, c.y - r * 0.86f)
        lineTo(c.x + r * 0.24f, c.y + r * 0.76f)
        lineTo(c.x + r * 0.02f, c.y + r * 0.86f)
        close()
    }
    drawPath(
        glare,
        Brush.linearGradient(
            colors = listOf(Color.White.copy(alpha = 0.0f), Color.White.copy(alpha = 0.085f), Color.White.copy(alpha = 0.0f)),
            start = Offset(c.x - r * 0.6f, c.y - r * 0.8f),
            end = Offset(c.x + r * 0.2f, c.y + r * 0.8f),
        ),
    )
}

// ---------------------------------------------------------------------------
// Glass / Aurora: refined Apple-style Liquid Glass controls on soft wallpapers.
// ---------------------------------------------------------------------------
@Composable
private fun LiquidGlassSurface(
    modifier: Modifier = Modifier,
    shape: Shape = RoundedCornerShape(26.dp),
    light: Boolean = false,
    accent: Color = Color.White,
    content: @Composable BoxScope.() -> Unit,
) {
    val topFill = if (light) Color.White.copy(alpha = 0.64f) else Color.White.copy(alpha = 0.17f)
    val midFill = if (light) Color.White.copy(alpha = 0.44f) else Color.White.copy(alpha = 0.085f)
    val bottomFill = if (light) Color.White.copy(alpha = 0.35f) else Color.White.copy(alpha = 0.055f)
    val rimTop = Color.White.copy(alpha = if (light) 0.92f else 0.62f)
    val rimMid = Color.White.copy(alpha = if (light) 0.35f else 0.16f)
    val rimBottom = if (light) Color(0xFF40557A).copy(alpha = 0.16f) else Color.White.copy(alpha = 0.24f)
    Box(
        modifier
            .shadow(12.dp, shape, clip = false)
            .clip(shape)
            .background(Brush.verticalGradient(listOf(topFill, midFill, bottomFill)))
            .border(0.9.dp, Brush.verticalGradient(listOf(rimTop, rimMid, rimBottom)), shape),
    ) {
        Canvas(Modifier.matchParentSize()) {
            // Soft top specular reflection.
            drawRect(
                brush = Brush.verticalGradient(
                    colors = listOf(Color.White.copy(alpha = if (light) 0.32f else 0.14f), Color.Transparent),
                    endY = size.height * 0.46f,
                ),
            )
            // Subtle accent reflected from the wallpaper at the lower edge.
            drawRect(
                brush = Brush.radialGradient(
                    colors = listOf(accent.copy(alpha = if (light) 0.09f else 0.07f), Color.Transparent),
                    center = Offset(size.width * 0.84f, size.height * 1.08f),
                    radius = size.width * 0.78f,
                ),
            )
        }
        Box(
            Modifier
                .matchParentSize()
                .padding(1.dp)
                .clip(shape)
                .border(
                    0.7.dp,
                    Brush.verticalGradient(
                        listOf(Color.Transparent, Color.Black.copy(alpha = if (light) 0.055f else 0.16f)),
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
    Box(Modifier.fillMaxSize().background(Brush.verticalGradient(listOf(style.bgTop, style.bgBottom)))) {
        Canvas(Modifier.matchParentSize()) {
            // Smooth wallpapers with large softly-blurred color fields (no hard bands).
            val fields = listOf(
                Triple(Offset(size.width * 0.02f, size.height * 0.14f), size.width * 1.08f, style.accent),
                Triple(Offset(size.width * 0.98f, size.height * 0.32f), size.width * 0.98f, style.accentAlt),
                Triple(Offset(size.width * 0.12f, size.height * 0.66f), size.width * 1.02f, style.accentAlt),
                Triple(Offset(size.width * 0.88f, size.height * 0.96f), size.width * 1.08f, style.accent),
            )
            fields.forEachIndexed { index, (centerPoint, radius, color) ->
                drawCircle(
                    brush = Brush.radialGradient(
                        colors = listOf(
                            color.copy(alpha = if (light) 0.42f else 0.50f),
                            color.copy(alpha = if (light) 0.16f else 0.18f),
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
                    colors = listOf(Color.White.copy(alpha = if (light) 0.62f else 0.16f), Color.Transparent),
                    center = Offset(size.width * 0.14f, size.height * 0.04f),
                    radius = size.width * 0.88f,
                ),
            )
            drawRect(
                brush = Brush.verticalGradient(
                    colors = listOf(Color.Transparent, Color.Black.copy(alpha = if (light) 0.035f else 0.22f)),
                    startY = size.height * 0.72f,
                    endY = size.height,
                ),
            )
        }
        Column(
            Modifier
                .fillMaxSize()
                .then(if (fullScreen) Modifier.windowInsetsPadding(WindowInsets.safeDrawing) else Modifier)
                .padding(horizontal = 17.dp, vertical = 10.dp),
        ) {
            // Minimal top bar.
            Row(verticalAlignment = Alignment.CenterVertically) {
                if (fullScreen) {
                    LiquidGlassSurface(
                        modifier = Modifier.height(42.dp),
                        shape = pill,
                        light = light,
                        accent = style.accent,
                    ) {
                        Box(
                            Modifier.clickable(onClick = actions.onExitFullScreen).padding(horizontal = 14.dp, vertical = 10.dp),
                        ) {
                            Text(
                                "EXIT",
                                fontFamily = style.labelFont,
                                fontSize = 8.5.sp,
                                fontWeight = FontWeight.Bold,
                                letterSpacing = 1.sp,
                                color = ink,
                            )
                        }
                    }
                    Spacer(Modifier.width(10.dp))
                }
                Column {
                    Text(
                        style.brandTitle,
                        fontFamily = style.titleFont,
                        fontSize = 14.sp,
                        fontWeight = FontWeight.SemiBold,
                        letterSpacing = style.brandSpacing.sp,
                        color = ink,
                    )
                    Text(
                        if (state.offline) "OFFLINE · ${style.brandSubtitle}" else style.brandSubtitle,
                        fontFamily = style.labelFont,
                        fontSize = 6.4.sp,
                        fontWeight = FontWeight.Bold,
                        letterSpacing = 1.1.sp,
                        color = ink.copy(alpha = 0.62f),
                    )
                }
                Spacer(Modifier.weight(1f))
                if (fullScreen) {
                    LiquidGlassSurface(
                        modifier = Modifier.height(42.dp),
                        shape = pill,
                        light = light,
                        accent = style.accent,
                    ) {
                        Row(
                            Modifier.padding(horizontal = 12.dp, vertical = 10.dp),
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
                                color = ink.copy(alpha = 0.78f),
                            )
                        }
                    }
                } else {
                    LiquidGlassSurface(
                        modifier = Modifier.height(42.dp),
                        shape = pill,
                        light = light,
                        accent = style.accent,
                    ) {
                        Row(
                            Modifier
                                .clickable(enabled = !state.loading, onClick = actions.onSync)
                                .padding(horizontal = 10.dp, vertical = 10.dp),
                            verticalAlignment = Alignment.CenterVertically,
                        ) {
                            Box(Modifier.size(5.dp).clip(CircleShape).background(if (state.offline) Color(0xFFF2C15C) else ink))
                            Spacer(Modifier.width(4.dp))
                            Text(
                                if (state.loading) "SYNCING" else "SYNC NOW",
                                fontFamily = style.labelFont,
                                fontSize = 7.sp,
                                fontWeight = FontWeight.Bold,
                                letterSpacing = 0.8.sp,
                                color = ink,
                            )
                        }
                    }
                    Spacer(Modifier.width(7.dp))
                    LiquidGlassSurface(
                        modifier = Modifier.size(42.dp),
                        shape = CircleShape,
                        light = light,
                        accent = style.accent,
                    ) {
                        Box(
                            Modifier.fillMaxSize().clickable(onClick = actions.onOpenSettings),
                            contentAlignment = Alignment.Center,
                        ) {
                            Icon(
                                Icons.Outlined.Settings,
                                contentDescription = "Settings",
                                tint = ink,
                                modifier = Modifier.size(19.dp),
                            )
                        }
                    }
                }
            }
            Spacer(Modifier.height(13.dp))
            Row(verticalAlignment = Alignment.CenterVertically) {
                Column(Modifier.weight(1f)) {
                    Text(
                        "Focus",
                        fontFamily = style.titleFont,
                        fontSize = 34.sp,
                        fontWeight = FontWeight.SemiBold,
                        letterSpacing = (-1).sp,
                        color = ink,
                    )
                    Spacer(Modifier.height(1.dp))
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Box(Modifier.size(5.dp).clip(CircleShape).background(style.accent))
                        Spacer(Modifier.width(5.dp))
                        Text(
                            statusLine,
                            fontFamily = style.labelFont,
                            fontSize = 8.5.sp,
                            fontWeight = FontWeight.Medium,
                            letterSpacing = 0.6.sp,
                            color = ink.copy(alpha = 0.64f),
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
                                                .background(
                                                    Brush.verticalGradient(
                                                        if (light) {
                                                            listOf(Color.White.copy(alpha = 0.86f), Color.White.copy(alpha = 0.58f))
                                                        } else {
                                                            listOf(Color.White.copy(alpha = 0.25f), Color.White.copy(alpha = 0.13f))
                                                        },
                                                    ),
                                                )
                                                .border(
                                                    0.7.dp,
                                                    Color.White.copy(alpha = if (light) 0.92f else 0.34f),
                                                    RoundedCornerShape(17.dp),
                                                )
                                        } else {
                                            Modifier
                                        },
                                    )
                                    .clickable { actions.onSelectMode(itemMode) }
                                    .padding(horizontal = 12.dp),
                                contentAlignment = Alignment.Center,
                            ) {
                                Text(
                                    itemLabel,
                                    fontFamily = style.labelFont,
                                    fontSize = 9.sp,
                                    fontWeight = if (selected) FontWeight.SemiBold else FontWeight.Medium,
                                    letterSpacing = 0.3.sp,
                                    color = if (selected) ink else ink.copy(alpha = 0.58f),
                                )
                            }
                        }
                    }
                }
                if (!fullScreen) {
                    Spacer(Modifier.width(8.dp))
                    LiquidGlassSurface(
                        modifier = Modifier.size(40.dp),
                        shape = CircleShape,
                        light = light,
                        accent = style.accent,
                    ) {
                        Box(
                            Modifier.fillMaxSize().clickable { actions.onEnterFullScreen(mode) },
                            contentAlignment = Alignment.Center,
                        ) {
                            Icon(
                                Icons.Outlined.Fullscreen,
                                contentDescription = "Full screen timer",
                                tint = ink,
                                modifier = Modifier.size(19.dp),
                            )
                        }
                    }
                }
            }
            // Clean typographic timer hero directly over the wallpaper.
            Column(
                Modifier.weight(1f).fillMaxWidth(),
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.Center,
            ) {
                LiquidGlassSurface(
                    modifier = Modifier.height(27.dp),
                    shape = pill,
                    light = light,
                    accent = style.accent,
                ) {
                    Box(Modifier.padding(horizontal = 12.dp, vertical = 6.dp)) {
                        Text(
                            if (isPomodoro) style.modePomo else headerLeft,
                            fontFamily = style.labelFont,
                            fontSize = 7.sp,
                            fontWeight = FontWeight.SemiBold,
                            letterSpacing = 1.5.sp,
                            color = ink.copy(alpha = 0.70f),
                        )
                    }
                }
                Spacer(Modifier.height(12.dp))
                BoxWithConstraints(contentAlignment = Alignment.Center) {
                    val timeSize = if (fullScreen) 94.sp else 84.sp
                    Text(
                        retroTimeText(displaySeconds),
                        fontFamily = style.timerFont,
                        fontSize = timeSize,
                        fontWeight = style.timerWeight,
                        fontStyle = if (style.timerItalic) FontStyle.Italic else FontStyle.Normal,
                        letterSpacing = style.timerSpacing.sp,
                        color = ink,
                        style = TextStyle(
                            fontFeatureSettings = "tnum",
                            shadow = Shadow(
                                color = Color.Black.copy(alpha = if (light) 0.16f else 0.38f),
                                blurRadius = 18f,
                                offset = Offset(0f, 5f),
                            ),
                        ),
                        maxLines = 1,
                    )
                }
                Spacer(Modifier.height(16.dp))
                // Slim frosted progress capsule.
                Box(
                    Modifier
                        .fillMaxWidth(0.82f)
                        .height(10.dp)
                        .shadow(6.dp, pill, clip = false)
                        .clip(pill)
                        .background(if (light) Color.White.copy(alpha = 0.42f) else Color.White.copy(alpha = 0.10f))
                        .border(
                            0.8.dp,
                            Brush.verticalGradient(
                                listOf(Color.White.copy(alpha = if (light) 0.72f else 0.30f), Color.White.copy(alpha = 0.16f)),
                            ),
                            pill,
                        ),
                ) {
                    if (progress > 0f) {
                        Box(
                            Modifier
                                .fillMaxWidth(progress.coerceIn(0f, 1f))
                                .fillMaxHeight()
                                .clip(pill)
                                .background(Brush.horizontalGradient(listOf(style.accent, style.accentAlt))),
                        )
                    }
                }
                Spacer(Modifier.height(9.dp))
                Row(
                    Modifier.fillMaxWidth(0.82f),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Text(
                        footerLeft,
                        fontFamily = style.labelFont,
                        fontSize = 8.5.sp,
                        fontWeight = FontWeight.Medium,
                        letterSpacing = 0.7.sp,
                        color = ink.copy(alpha = 0.64f),
                    )
                    Spacer(Modifier.weight(1f))
                    Text(
                        if (running) "LIVE" else "READY",
                        fontFamily = style.labelFont,
                        fontSize = 8.5.sp,
                        fontWeight = FontWeight.Medium,
                        letterSpacing = 0.7.sp,
                        color = ink.copy(alpha = 0.64f),
                    )
                }
            }
            // Bottom floating Liquid Glass controls.
            LiquidGlassSurface(
                modifier = Modifier.fillMaxWidth().height(48.dp),
                shape = RoundedCornerShape(24.dp),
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
                        cornerRadius = 24.dp,
                        textSize = 12.5.sp,
                    )
                }
            }
            Spacer(Modifier.height(10.dp))
            Row(
                horizontalArrangement = Arrangement.spacedBy(10.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                LiquidGlassSurface(
                    modifier = Modifier.size(54.dp),
                    shape = CircleShape,
                    light = light,
                    accent = style.accent,
                ) {
                    Box(
                        Modifier.fillMaxSize().clickable(onClick = actions.onEdit),
                        contentAlignment = Alignment.Center,
                    ) {
                        Icon(
                            Icons.Outlined.Edit,
                            contentDescription = "Edit time",
                            tint = ink,
                            modifier = Modifier.size(19.dp),
                        )
                    }
                }
                Box(
                    Modifier
                        .weight(1f)
                        .height(56.dp)
                        .shadow(14.dp, pill, clip = false)
                        .clip(pill)
                        .background(style.accent)
                        .border(
                            1.dp,
                            Brush.verticalGradient(
                                listOf(Color.White.copy(alpha = 0.44f), Color.White.copy(alpha = 0.05f), Color.Black.copy(alpha = 0.10f)),
                            ),
                            pill,
                        )
                        .clickable(onClick = actions.onPrimary),
                    contentAlignment = Alignment.Center,
                ) {
                    Canvas(Modifier.matchParentSize()) {
                        drawRect(
                            brush = Brush.radialGradient(
                                colors = listOf(Color.White.copy(alpha = 0.20f), Color.Transparent),
                                center = Offset(size.width * 0.18f, 0f),
                                radius = size.width * 0.65f,
                            ),
                        )
                    }
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Icon(
                            if (running) Icons.Outlined.Pause else Icons.Outlined.PlayArrow,
                            contentDescription = null,
                            tint = style.accentInk,
                            modifier = Modifier.size(22.dp),
                        )
                        Spacer(Modifier.width(6.dp))
                        Text(
                            label,
                            fontFamily = style.labelFont,
                            fontSize = 15.sp,
                            fontWeight = FontWeight.SemiBold,
                            letterSpacing = 0.2.sp,
                            color = style.accentInk,
                        )
                    }
                }
                val showTimerStop = !isPomodoro && state.timer != null
                val showPomodoroActions = isPomodoro && state.pomodoro.engaged
                if (showPomodoroActions) {
                    LiquidGlassSurface(
                        modifier = Modifier.size(54.dp),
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
                        modifier = Modifier.size(54.dp),
                        shape = CircleShape,
                        light = light,
                        accent = style.accent,
                    ) {
                        Box(
                            Modifier.fillMaxSize().clickable(onClick = actions.onStop),
                            contentAlignment = Alignment.Center,
                        ) {
                            Icon(
                                Icons.Outlined.Stop,
                                contentDescription = "Stop timer",
                                tint = ink,
                                modifier = Modifier.size(19.dp),
                            )
                        }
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
                            Row(
                                modifier = Modifier
                                    .clip(RoundedCornerShape(8.dp))
                                    .clickable(enabled = !state.loading, onClick = actions.onSync)
                                    .padding(horizontal = 4.dp, vertical = 4.dp),
                                verticalAlignment = Alignment.CenterVertically,
                            ) {
                                Box(Modifier.size(6.dp).clip(CircleShape).background(if (state.offline) KairosColors.Warning else style.accent))
                                Spacer(Modifier.width(4.dp))
                                Text(
                                    if (state.loading) "SYNCING" else "SYNC NOW",
                                    fontFamily = style.labelFont,
                                    fontSize = 7.sp,
                                    fontWeight = FontWeight.Bold,
                                    letterSpacing = 0.8.sp,
                                    color = style.bgInkSoft,
                                )
                            }
                            Spacer(Modifier.width(5.dp))
                            Box(
                                Modifier
                                    .size(32.dp)
                                    .clip(CircleShape)
                                    .background(Brush.verticalGradient(listOf(style.inset, style.panelBottom)))
                                    .border(2.2.dp, style.border, CircleShape)
                                    .clickable(onClick = actions.onOpenSettings),
                                contentAlignment = Alignment.Center,
                            ) {
                                Icon(
                                    Icons.Outlined.Settings,
                                    contentDescription = "Settings",
                                    tint = style.ink,
                                    modifier = Modifier.size(16.dp),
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
                            if (state.loading) "SYNCING" else "SYNC NOW",
                            modifier = Modifier
                                .clip(RoundedCornerShape(3.dp))
                                .clickable(enabled = !state.loading, onClick = actions.onSync)
                                .padding(horizontal = 5.dp, vertical = 3.dp),
                            fontFamily = style.labelFont,
                            fontSize = 7.sp,
                            fontWeight = FontWeight.Bold,
                            letterSpacing = 0.9.sp,
                            color = if (state.offline) KairosColors.Warning else style.bgInkSoft,
                        )
                        Spacer(Modifier.height(3.dp))
                        Box(
                            Modifier
                                .size(30.dp)
                                .clip(RoundedCornerShape(4.dp))
                                .background(style.panelTop)
                                .border(1.5.dp, style.border, RoundedCornerShape(4.dp))
                                .clickable(onClick = actions.onOpenSettings),
                            contentAlignment = Alignment.Center,
                        ) {
                            Icon(
                                Icons.Outlined.Settings,
                                contentDescription = "Settings",
                                tint = style.ink,
                                modifier = Modifier.size(15.dp),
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
                        if (state.loading) "[syncing]" else "[sync now]",
                        modifier = Modifier
                            .clip(RoundedCornerShape(4.dp))
                            .clickable(enabled = !state.loading, onClick = actions.onSync)
                            .padding(horizontal = 4.dp, vertical = 3.dp),
                        fontFamily = style.labelFont,
                        fontSize = 8.5.sp,
                        fontWeight = FontWeight.Bold,
                        color = if (state.offline) style.accentAlt else style.inkSoft,
                    )
                    Spacer(Modifier.width(8.dp))
                    Icon(
                        Icons.Outlined.Settings,
                        contentDescription = "Settings",
                        modifier = Modifier
                            .clip(RoundedCornerShape(4.dp))
                            .clickable(onClick = actions.onOpenSettings)
                            .padding(4.dp),
                        tint = style.accent,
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
                            .clickable(enabled = !state.loading, onClick = actions.onSync)
                            .padding(horizontal = 7.dp, vertical = 5.dp),
                    ) {
                        Text(
                            if (state.loading) "SYNCING" else "SYNC NOW",
                            fontFamily = style.labelFont,
                            fontSize = 7.sp,
                            fontWeight = FontWeight.Bold,
                            letterSpacing = 0.7.sp,
                            color = if (state.offline) KairosColors.Warning else style.accentAlt,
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
                        Icon(
                            Icons.Outlined.Settings,
                            contentDescription = "Settings",
                            tint = style.ink,
                            modifier = Modifier.size(16.dp),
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
