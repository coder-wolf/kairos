package live.kairos.android.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.CalendarMonth
import androidx.compose.material.icons.outlined.LocalFireDepartment
import androidx.compose.material.icons.outlined.Timer
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import live.kairos.android.ui.UiState
import live.kairos.android.ui.components.KairosMark
import live.kairos.android.ui.components.SectionCard
import live.kairos.android.ui.theme.KairosColors

@Composable
fun SignInScreen(
    state: UiState,
    onConnect: () -> Unit,
    onCancel: () -> Unit,
    onOpenWeb: () -> Unit,
) {
    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(KairosColors.Bg),
    ) {
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .height(380.dp)
                .background(
                    Brush.radialGradient(
                        listOf(KairosColors.Accent.copy(alpha = 0.24f), Color.Transparent),
                    ),
                ),
        )
        Column(
            modifier = Modifier
                .fillMaxSize()
                .verticalScroll(rememberScrollState())
                .padding(horizontal = 24.dp, vertical = 36.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
        ) {
            Spacer(Modifier.height(32.dp))
            KairosMark(68.dp)
            Spacer(Modifier.height(18.dp))
            Text(
                "kairos",
                fontSize = 32.sp,
                fontWeight = FontWeight.ExtraBold,
                letterSpacing = (-1.2).sp,
            )
            Spacer(Modifier.height(8.dp))
            Text(
                "Time tracking that respects your focus.",
                fontSize = 13.sp,
                color = KairosColors.TextMuted,
                textAlign = TextAlign.Center,
            )
            Spacer(Modifier.height(30.dp))
            SectionCard(modifier = Modifier.fillMaxWidth()) {
                Text(
                    "Kairos for Android",
                    fontSize = 21.sp,
                    fontWeight = FontWeight.ExtraBold,
                    letterSpacing = (-0.5).sp,
                )
                Spacer(Modifier.height(8.dp))
                Text(
                    "Your timer, projects, Pomodoro, and calendar. Sign-in happens in your browser; your password never touches the app.",
                    fontSize = 12.sp,
                    lineHeight = 19.sp,
                    color = KairosColors.TextMuted,
                )
                Spacer(Modifier.height(18.dp))
                FeatureRow(Icons.Outlined.Timer, "One focus surface for timer and Pomodoro")
                Spacer(Modifier.height(9.dp))
                FeatureRow(Icons.Outlined.CalendarMonth, "A three-day calendar you can edit")
                Spacer(Modifier.height(9.dp))
                FeatureRow(Icons.Outlined.LocalFireDepartment, "Time-based habits and green consistency calendars")
                Spacer(Modifier.height(22.dp))
                if (state.signingIn) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.Center,
                    ) {
                        CircularProgressIndicator(
                            modifier = Modifier.size(18.dp),
                            strokeWidth = 2.dp,
                            color = KairosColors.Accent,
                        )
                        Spacer(Modifier.width(10.dp))
                        Text("Waiting for your browser…", fontSize = 12.sp, color = KairosColors.TextMuted)
                    }
                    Spacer(Modifier.height(12.dp))
                    OutlinedButton(onClick = onCancel, modifier = Modifier.fillMaxWidth()) {
                        Text("Cancel")
                    }
                } else {
                    Button(
                        onClick = onConnect,
                        modifier = Modifier.fillMaxWidth().height(52.dp),
                        shape = RoundedCornerShape(16.dp),
                    ) {
                        Text("Connect this phone", fontWeight = FontWeight.Bold)
                    }
                }
                if (state.message != null) {
                    Spacer(Modifier.height(14.dp))
                    Box(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(12.dp))
                            .background(KairosColors.Warning.copy(alpha = 0.1f))
                            .padding(12.dp),
                    ) {
                        Text(
                            state.message,
                            fontSize = 11.5.sp,
                            lineHeight = 16.sp,
                            color = KairosColors.Warning,
                            textAlign = TextAlign.Center,
                            modifier = Modifier.fillMaxWidth(),
                        )
                    }
                }
            }
            Spacer(Modifier.height(20.dp))
            Text(
                "A free Kairos account is required.\nYou can revoke this phone anytime in Settings → Connected devices.",
                textAlign = TextAlign.Center,
                fontSize = 10.5.sp,
                lineHeight = 17.sp,
                color = KairosColors.TextFaint,
            )
            Spacer(Modifier.height(16.dp))
            TextButton(onClick = onOpenWeb) {
                Text("Create an account at kairos-app.live", fontSize = 10.5.sp)
            }
        }
    }
}

@Composable
private fun FeatureRow(icon: androidx.compose.ui.graphics.vector.ImageVector, text: String) {
    Row(verticalAlignment = Alignment.CenterVertically) {
        Icon(icon, contentDescription = null, tint = KairosColors.Accent, modifier = Modifier.size(17.dp))
        Spacer(Modifier.width(9.dp))
        Text(text, fontSize = 12.sp, color = KairosColors.TextMuted, fontWeight = FontWeight.Medium)
    }
}
