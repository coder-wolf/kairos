# Kairos release shrinking keeps.
# Upload the generated mapping.txt with each Play release (deobfuscation file).

# kotlinx.serialization resolves DTO serializers reflectively at runtime;
# keep the data package (our DTOs/API models) intact. It is small.
-keep class live.kairos.android.data.** { *; }

# Enum constant names are persisted in saved UI state (focus mode, tabs);
# keep them stable across releases instead of letting R8 rename them.
-keepnames enum *
-keepclassmembers enum * {
    public static **[] values();
    public static ** valueOf(java.lang.String);
}

-keepattributes Signature, InnerClasses, EnclosingMethod
