package live.kairos.android.data

import android.app.Activity
import android.content.Context
import com.android.billingclient.api.AcknowledgePurchaseParams
import com.android.billingclient.api.BillingClient
import com.android.billingclient.api.BillingClientStateListener
import com.android.billingclient.api.BillingFlowParams
import com.android.billingclient.api.BillingResult
import com.android.billingclient.api.PendingPurchasesParams
import com.android.billingclient.api.ProductDetails
import com.android.billingclient.api.Purchase
import com.android.billingclient.api.PurchasesUpdatedListener
import com.android.billingclient.api.QueryProductDetailsParams
import com.android.billingclient.api.QueryPurchasesParams
import kotlinx.coroutines.suspendCancellableCoroutine
import kotlin.coroutines.resume

data class PlayProduct(
    val productId: String,
    val title: String,
    val price: String,
    val offerToken: String,
    val details: ProductDetails,
)

/**
 * Thin wrapper over the Play Billing Library. Entitlement is never
 * granted from client state alone: purchases are sent to the server
 * (ApiClient.verifyPlayPurchase) and acknowledged only after the
 * server confirms them (or, if billing is not configured server-side
 * yet, acknowledged anyway so the purchase is not auto-refunded).
 */
class PlayBillingManager(context: Context) {
    private val appContext = context.applicationContext
    private var client: BillingClient? = null
    private val verifiedTokens = mutableSetOf<String>()

    var onPurchases: ((List<Purchase>) -> Unit)? = null

    private val purchasesListener = PurchasesUpdatedListener { result, purchases ->
        if (result.responseCode == BillingClient.BillingResponseCode.OK && purchases != null) {
            onPurchases?.invoke(purchases)
        }
    }

    private fun billingClient(): BillingClient =
        client ?: BillingClient.newBuilder(appContext)
            .setListener(purchasesListener)
            .enablePendingPurchases(
                PendingPurchasesParams.newBuilder().enableOneTimeProducts().build(),
            )
            .enableAutoServiceReconnection()
            .build()
            .also { client = it }

    fun isVerified(purchaseToken: String): Boolean = purchaseToken in verifiedTokens

    fun markVerified(purchaseToken: String) {
        verifiedTokens += purchaseToken
    }

    fun clearVerified() {
        verifiedTokens.clear()
    }

    suspend fun connect(): Boolean {
        val billing = billingClient()
        if (billing.isReady) return true
        return suspendCancellableCoroutine { continuation ->
            billing.startConnection(object : BillingClientStateListener {
                override fun onBillingSetupFinished(result: BillingResult) {
                    if (continuation.isActive) {
                        continuation.resume(result.responseCode == BillingClient.BillingResponseCode.OK)
                    }
                }

                override fun onBillingServiceDisconnected() {
                    if (continuation.isActive) continuation.resume(false)
                }
            })
        }
    }

    suspend fun queryProducts(): List<PlayProduct> {
        if (!connect()) return emptyList()
        val params = QueryProductDetailsParams.newBuilder()
            .setProductList(
                PRODUCT_IDS.map { productId ->
                    QueryProductDetailsParams.Product.newBuilder()
                        .setProductId(productId)
                        .setProductType(BillingClient.ProductType.SUBS)
                        .build()
                },
            )
            .build()
        return suspendCancellableCoroutine { continuation ->
            billingClient().queryProductDetailsAsync(params) { _, queryResult ->
                val products = queryResult.productDetailsList.mapNotNull { details ->
                    val offer = details.subscriptionOfferDetails?.firstOrNull() ?: return@mapNotNull null
                    val price = offer.pricingPhases.pricingPhaseList.firstOrNull()?.formattedPrice
                        ?: return@mapNotNull null
                    PlayProduct(
                        productId = details.productId,
                        title = details.title,
                        price = price,
                        offerToken = offer.offerToken,
                        details = details,
                    )
                }
                if (continuation.isActive) continuation.resume(products)
            }
        }
    }

    fun launchPurchase(
        activity: Activity,
        product: PlayProduct,
        obfuscatedAccountId: String,
    ): BillingResult {
        val flowParams = BillingFlowParams.newBuilder()
            .setProductDetailsParamsList(
                listOf(
                    BillingFlowParams.ProductDetailsParams.newBuilder()
                        .setProductDetails(product.details)
                        .setOfferToken(product.offerToken)
                        .build(),
                ),
            )
            .setObfuscatedAccountId(obfuscatedAccountId)
            .build()
        return billingClient().launchBillingFlow(activity, flowParams)
    }

    suspend fun ownedPurchases(): List<Purchase> {
        if (!connect()) return emptyList()
        val params = QueryPurchasesParams.newBuilder()
            .setProductType(BillingClient.ProductType.SUBS)
            .build()
        return suspendCancellableCoroutine { continuation ->
            billingClient().queryPurchasesAsync(params) { result, purchases ->
                val owned = if (result.responseCode == BillingClient.BillingResponseCode.OK) {
                    purchases ?: emptyList()
                } else {
                    emptyList()
                }
                if (continuation.isActive) continuation.resume(owned)
            }
        }
    }

    suspend fun acknowledge(purchase: Purchase) {
        if (purchase.isAcknowledged) return
        val params = AcknowledgePurchaseParams.newBuilder()
            .setPurchaseToken(purchase.purchaseToken)
            .build()
        suspendCancellableCoroutine { continuation ->
            billingClient().acknowledgePurchase(params) {
                if (continuation.isActive) continuation.resume(Unit)
            }
        }
    }

    companion object {
        const val PRODUCT_MONTHLY = "kairos_pro_monthly"
        const val PRODUCT_YEARLY = "kairos_pro_yearly"
        val PRODUCT_IDS = listOf(PRODUCT_MONTHLY, PRODUCT_YEARLY)
    }
}
