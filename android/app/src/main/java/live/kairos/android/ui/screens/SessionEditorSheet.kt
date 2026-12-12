package live.kairos.android.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.Delete
import androidx.compose.material.icons.outlined.Schedule
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import live.kairos.android.data.*
import live.kairos.android.ui.components.KLabel
import live.kairos.android.ui.components.ProjectPicker
import live.kairos.android.ui.theme.KairosColors
import java.time.Instant
import java.time.LocalDate
import java.time.LocalTime
import java.time.ZoneId

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun SessionEditorSheet(
    session: SessionDto?,
    initialStart: Instant,
    initialEnd: Instant,
    projects: List<ProjectOption>,
    zone: ZoneId,
    onDismiss: () -> Unit,
    onSave: (String?, String?, Instant, Instant, String, (Boolean) -> Unit) -> Unit,
    onDelete: (String, (Boolean) -> Unit) -> Unit,
) {
    val startZone = initialStart.atZone(zone)
    val endZone = initialEnd.atZone(zone)
    var startDate by remember { mutableStateOf(startZone.toLocalDate()) }
    var endDate by remember { mutableStateOf(endZone.toLocalDate()) }
    var startTime by remember { mutableStateOf(startZone.toLocalTime()) }
    var endTime by remember { mutableStateOf(endZone.toLocalTime()) }
    var itemId by remember { mutableStateOf(session?.itemId ?: "") }
    val description = remember { mutableStateOf(session?.description ?: "") }
    var showStartPicker by remember { mutableStateOf(false) }
    var showEndPicker by remember { mutableStateOf(false) }
    var showDelete by remember { mutableStateOf(false) }
    var saving by remember { mutableStateOf(false) }
    val sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true)

    val startInstant = instantAt(startDate, startTime, zone)
    val endInstant = instantAt(endDate, endTime, zone)
    val valid = endInstant.isAfter(startInstant)

    ModalBottomSheet(
        onDismissRequest = onDismiss,
        sheetState = sheetState,
        containerColor = KairosColors.Surface,
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .verticalScroll(rememberScrollState())
                .padding(start = 20.dp, end = 20.dp, bottom = 28.dp),
        ) {
            Row(verticalAlignment = Alignment.Top) {
                Column(Modifier.weight(1f)) {
                    KLabel(if (session == null) "New entry" else "Edit entry")
                    Spacer(Modifier.height(4.dp))
                    Text(
                        formatShortDate(startDate),
                        fontSize = 22.sp,
                        fontWeight = FontWeight.ExtraBold,
                        letterSpacing = (-0.6).sp,
                    )
                }
                if (session != null) {
                    TextButton(onClick = { showDelete = true }) {
                        Icon(Icons.Outlined.Delete, contentDescription = null, modifier = Modifier.size(16.dp))
                        Spacer(Modifier.width(4.dp))
                        Text("Delete", color = KairosColors.Danger)
                    }
                }
            }
            Spacer(Modifier.height(16.dp))
            KLabel("Project")
            Spacer(Modifier.height(7.dp))
            ProjectPicker(projects, itemId, onSelect = { itemId = it })
            Spacer(Modifier.height(15.dp))
            Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                TimeField(
                    label = "Starts",
                    value = startTime,
                    modifier = Modifier.weight(1f),
                    onClick = { showStartPicker = true },
                )
                TimeField(
                    label = "Ends",
                    value = endTime,
                    modifier = Modifier.weight(1f),
                    onClick = { showEndPicker = true },
                )
            }
            Spacer(Modifier.height(7.dp))
            Row {
                Text(
                    formatDuration(((endInstant.epochSecond - startInstant.epochSecond).coerceAtLeast(0))).toString(),
                    fontSize = 10.sp,
                    color = KairosColors.TextFaint,
                )
                Spacer(Modifier.weight(1f))
                if (!valid) Text("End must be after start", fontSize = 10.sp, color = KairosColors.Warning)
            }
            Spacer(Modifier.height(15.dp))
            KLabel("Details")
            Spacer(Modifier.height(7.dp))
            OutlinedTextField(
                value = description.value,
                onValueChange = { if (it.length <= 280) description.value = it },
                modifier = Modifier.fillMaxWidth().heightIn(min = 90.dp),
                placeholder = { Text("What did you work on?", fontSize = 12.sp) },
                textStyle = LocalTextStyle.current.copy(fontSize = 12.5.sp),
                maxLines = 4,
                colors = OutlinedTextFieldDefaults.colors(
                    focusedContainerColor = KairosColors.SurfaceAlt,
                    unfocusedContainerColor = KairosColors.SurfaceAlt,
                    focusedBorderColor = KairosColors.Accent,
                    unfocusedBorderColor = KairosColors.Line,
                ),
            )
            Spacer(Modifier.height(20.dp))
            Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                OutlinedButton(
                    onClick = onDismiss,
                    modifier = Modifier.weight(1f).height(52.dp),
                    shape = RoundedCornerShape(16.dp),
                ) { Text("Cancel") }
                Button(
                    onClick = {
                        saving = true
                        onSave(session?.id, itemId.ifBlank { null }, startInstant, endInstant, description.value.trim()) { ok ->
                            saving = false
                            if (ok) onDismiss()
                        }
                    },
                    enabled = valid && !saving,
                    modifier = Modifier.weight(1f).height(52.dp),
                    shape = RoundedCornerShape(16.dp),
                ) {
                    if (saving) {
                        CircularProgressIndicator(Modifier.size(18.dp), strokeWidth = 2.dp, color = androidx.compose.ui.graphics.Color.White)
                    } else {
                        Text(if (session == null) "Add entry" else "Save changes")
                    }
                }
            }
        }
    }

    if (showStartPicker) {
        TimePickerDialog(
            title = "Start time",
            initial = startTime,
            onDismiss = { showStartPicker = false },
            onConfirm = { picked ->
                startTime = picked
                if (instantAt(endDate, endTime, zone) <= instantAt(startDate, picked, zone)) {
                    endTime = picked.plusHours(1)
                    if (endTime <= picked) endDate = startDate.plusDays(1)
                }
                showStartPicker = false
            },
        )
    }
    if (showEndPicker) {
        TimePickerDialog(
            title = "End time",
            initial = endTime,
            onDismiss = { showEndPicker = false },
            onConfirm = { picked ->
                endTime = picked
                if (instantAt(endDate, picked, zone) <= instantAt(startDate, startTime, zone)) {
                    endDate = if (picked > startTime) startDate else startDate.plusDays(1)
                }
                showEndPicker = false
            },
        )
    }
    if (showDelete && session != null) {
        AlertDialog(
            onDismissRequest = { showDelete = false },
            containerColor = KairosColors.Surface,
            title = { Text("Delete this entry?") },
            text = { Text("This removes the session from your calendar.") },
            confirmButton = {
                TextButton(onClick = {
                    showDelete = false
                    onDelete(session.id) { ok -> if (ok) onDismiss() }
                }) { Text("Delete", color = KairosColors.Danger) }
            },
            dismissButton = { TextButton(onClick = { showDelete = false }) { Text("Cancel") } },
        )
    }
}

@Composable
private fun TimeField(label: String, value: LocalTime, modifier: Modifier = Modifier, onClick: () -> Unit) {
    Column(
        modifier = modifier
            .clip(RoundedCornerShape(14.dp))
            .background(KairosColors.SurfaceAlt)
            .border(1.dp, KairosColors.Line, RoundedCornerShape(14.dp))
            .clickable(onClick = onClick)
            .padding(horizontal = 13.dp, vertical = 11.dp),
    ) {
        Text(
            label.uppercase(),
            fontSize = 8.5.sp,
            fontWeight = FontWeight.Bold,
            letterSpacing = 1.sp,
            color = KairosColors.TextFaint,
        )
        Spacer(Modifier.height(4.dp))
        Row(verticalAlignment = Alignment.CenterVertically) {
            Text(
                formatLocalTime(value),
                fontSize = 14.sp,
                fontWeight = FontWeight.Bold,
            )
            Spacer(Modifier.weight(1f))
            Icon(Icons.Outlined.Schedule, contentDescription = null, tint = KairosColors.TextFaint, modifier = Modifier.size(16.dp))
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun TimePickerDialog(
    title: String,
    initial: LocalTime,
    onDismiss: () -> Unit,
    onConfirm: (LocalTime) -> Unit,
) {
    val state = rememberTimePickerState(
        initialHour = initial.hour,
        initialMinute = initial.minute,
        is24Hour = false,
    )
    AlertDialog(
        onDismissRequest = onDismiss,
        containerColor = KairosColors.Surface,
        title = { Text(title) },
        text = {
            Box(Modifier.fillMaxWidth(), contentAlignment = Alignment.Center) {
                TimePicker(state = state)
            }
        },
        confirmButton = {
            TextButton(onClick = { onConfirm(LocalTime.of(state.hour, state.minute)) }) { Text("Set") }
        },
        dismissButton = { TextButton(onClick = onDismiss) { Text("Cancel") } },
    )
}

private fun formatLocalTime(value: LocalTime): String {
    val hour = value.hour
    val suffix = if (hour < 12) "AM" else "PM"
    val display = when {
        hour == 0 -> 12
        hour > 12 -> hour - 12
        else -> hour
    }
    return "$display:${value.minute.toString().padStart(2, '0')} $suffix"
}
