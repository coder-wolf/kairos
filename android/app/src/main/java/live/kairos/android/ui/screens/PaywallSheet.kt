package live.kairos.android.ui.screens

import android.app.Activity
import android.content.Context
import android.content.ContextWrapper
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.Close
import androidx.compose.material.icons.filled.Star
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.RadioButton
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import live.kairos.android.data.PlayBillingManager
import live.kairos.android.data.PlayProduct
import live.kairos.android.ui.UiState
import live.kairos.android.ui.theme.KairosColors

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun PaywallSheet(
    state: UiState,
    onDismiss: () -> Unit,
    onPurchase: (Activity, PlayProduct) -> Unit,
    onRestore: () -> Unit,
    onOpenWeb: (String) -> Unit,
) {
    var selectedId by remember(state.paywallProducts) {
        mutableStateOf(state.paywallProducts.firstOrNull()?.productId)
    }
    val context = LocalContext.current
    val activity = remember(context) { findActivity(context) }
    val selected = state.paywallProducts.firstOrNull { it.productId == selectedId }

    ModalBottomSheet(onDismissRequest = onDismiss, containerColor = KairosColors.Surface) {
        Column(
            Modifier
                .fillMaxWidth()
                .padding(start = 20.dp, end = 20.dp, bottom = 26.dp),
        ) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Row(
                    Modifier
                        .clip(RoundedCornerShape(12.dp))
                        .background(KairosColors.AccentSoft)
                        .padding(10.dp),
                ) {
                    Icon(Icons.Filled.Star, contentDescription = null, tint = KairosColors.Accent, modifier = Modifier.size(22.dp))
                }
                Spacer(Modifier.width(12.dp))
                Column(Modifier.weight(1f)) {
                    Text("Kairos Pro", fontSize = 21.sp, fontWeight = FontWeight.ExtraBold)
                    Text("Unlocked on every device you sign in to", fontSize = 11.sp, color = KairosColors.TextMuted)
                }
                IconButton(onClick = onDismiss) {
                    Icon(Icons.Outlined.Close, contentDescription = "Close", tint = KairosColors.TextMuted)
                }
            }

            Spacer(Modifier.height(14.dp))
            Text(
                "Pomodoro focus sessions, unlimited projects and goals, and advanced analytics across Android, web, macOS, and Windows.",
                fontSize = 12.sp,
                lineHeight = 17.sp,
                color = KairosColors.TextMuted,
            )
            Spacer(Modifier.height(16.dp))

            when {
                state.paywallLoading && state.paywallProducts.isEmpty() -> {
                    Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
                        CircularProgressIndicator(Modifier.size(18.dp), color = KairosColors.Accent)
                        Spacer(Modifier.width(10.dp))
                        Text("Loading subscription options…", fontSize = 12.sp, color = KairosColors.TextMuted)
                    }
                }
                state.paywallProducts.isEmpty() -> {
                    Text(
                        "Subscriptions aren't available right now. Please try again later.",
                        fontSize = 12.sp,
                        color = KairosColors.TextMuted,
                    )
                }
                else -> {
                    state.paywallProducts.forEach { product ->
                        val isSelected = product.productId == selectedId
                        Row(
                            Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(14.dp))
                                .background(KairosColors.SurfaceAlt)
                                .border(
                                    width = if (isSelected) 1.5.dp else 1.dp,
                                    color = if (isSelected) KairosColors.Accent else KairosColors.Line,
                                    shape = RoundedCornerShape(14.dp),
                                )
                                .clickable { selectedId = product.productId }
                                .padding(horizontal = 8.dp, vertical = 6.dp),
                            verticalAlignment = Alignment.CenterVertically,
                        ) {
                            RadioButton(
                                selected = isSelected,
                                onClick = { selectedId = product.productId },
                            )
                            Column(Modifier.weight(1f)) {
                                Text(
                                    if (product.productId == PlayBillingManager.PRODUCT_YEARLY) "Yearly" else "Monthly",
                                    fontSize = 13.5.sp,
                                    fontWeight = FontWeight.Bold,
                                )
                                Text(
                                    if (product.productId == PlayBillingManager.PRODUCT_YEARLY) "Billed once a year" else "Billed once a month",
                                    fontSize = 10.5.sp,
                                    color = KairosColors.TextFaint,
                                )
                            }
                            Text(product.price, fontSize = 14.sp, fontWeight = FontWeight.ExtraBold)
                        }
                        Spacer(Modifier.height(8.dp))
                    }
                }
            }

            Spacer(Modifier.height(6.dp))
            Button(
                onClick = { if (activity != null && selected != null) onPurchase(activity, selected) },
                enabled = activity != null && selected != null && !state.purchasing,
                modifier = Modifier.fillMaxWidth().height(52.dp),
                shape = RoundedCornerShape(16.dp),
                colors = ButtonDefaults.buttonColors(containerColor = KairosColors.Accent),
            ) {
                Text(
                    when {
                        state.purchasing -> "Opening Google Play…"
                        selected != null -> "Subscribe — ${selected.price}"
                        else -> "Subscribe"
                    },
                    fontSize = 14.sp,
                    fontWeight = FontWeight.Bold,
                )
            }
            TextButton(
                onClick = onRestore,
                enabled = !state.paywallLoading && !state.purchasing,
                modifier = Modifier.fillMaxWidth(),
            ) {
                Text("Restore purchase")
            }
            Text(
                "Payment is charged to your Google Play account and the subscription auto-renews until cancelled in Google Play " +
                    "(Play Store → Payments & subscriptions → Subscriptions).",
                fontSize = 10.sp,
                lineHeight = 14.sp,
                color = KairosColors.TextFaint,
            )
            Row {
                TextButton(onClick = { onOpenWeb("/privacy") }) { Text("Privacy Policy") }
                TextButton(onClick = { onOpenWeb("/terms") }) { Text("Terms of Service") }
            }
        }
    }
}

private fun findActivity(context: Context): Activity? {
    var current: Context? = context
    while (current is ContextWrapper) {
        if (current is Activity) return current
        current = current.baseContext
    }
    return current as? Activity
}
