package com.shieldone.app;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.ApplicationInfo;
import android.content.pm.PackageManager;
import android.os.Build;
import android.os.Bundle;
import android.provider.Settings;
import android.service.notification.NotificationListenerService;
import android.service.notification.StatusBarNotification;
import android.util.Log;
import androidx.core.app.NotificationCompat;
import androidx.core.app.NotificationManagerCompat;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.Arrays;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

public class ShieldOneNotificationListenerService extends NotificationListenerService {

    private static final String TAG = "ShieldOneListener";
    public static final String PREFS_NAME = "shieldone_notification_protection";
    public static final String KEY_PROTECTION_ENABLED = "protection_enabled";
    public static final String KEY_SERVICE_CONNECTED = "service_connected";
    public static final String KEY_ANALYZED_COUNT = "analyzed_count";
    public static final String KEY_THREATS_COUNT = "threats_count";
    public static final String KEY_RECENT_SCANS = "recent_scans";
    public static final String CHANNEL_ID = "shieldone_threat_alerts";

    private static volatile boolean isConnected = false;
    private static volatile ShieldOneNotificationListenerService instance = null;

    private final ExecutorService executor = Executors.newSingleThreadExecutor();

    // Deduplication cache: hash -> timestamp
    private final LinkedHashMap<String, Long> seenNotifications = new LinkedHashMap<String, Long>(100, 0.75f, true) {
        @Override
        protected boolean removeEldestEntry(Map.Entry<String, Long> eldest) {
            return size() > 100;
        }
    };

    // Supported messaging & communication packages
    private static final Set<String> TARGET_PACKAGES = new HashSet<>(Arrays.asList(
        "com.whatsapp",
        "com.whatsapp.w4b",
        "org.telegram.messenger",
        "org.telegram.messenger.web",
        "com.google.android.apps.messaging",
        "com.samsung.android.messaging",
        "com.android.mms",
        "com.google.android.gm",
        "com.microsoft.office.outlook",
        "org.thoughtcrime.securesms",
        "com.truecaller",
        "com.instagram.android",
        "com.phonepe.app",
        "com.google.android.apps.nbu.paisa.user",
        "net.one97.paytm"
    ));

    public static boolean isServiceConnected() {
        return isConnected;
    }

    public static ShieldOneNotificationListenerService getInstance() {
        return instance;
    }

    public static boolean isPermissionGranted(Context context) {
        if (context == null) return false;
        String packageName = context.getPackageName();
        try {
            String flat = Settings.Secure.getString(context.getContentResolver(), "enabled_notification_listeners");
            if (flat != null && !flat.isEmpty()) {
                String[] names = flat.split(":");
                for (String name : names) {
                    ComponentName cn = ComponentName.unflattenFromString(name);
                    if (cn != null && packageName.equalsIgnoreCase(cn.getPackageName())) {
                        return true;
                    }
                }
            }
        } catch (Exception e) {
            Log.w(TAG, "Error checking enabled_notification_listeners setting", e);
        }

        try {
            Set<String> packages = NotificationManagerCompat.getEnabledListenerPackages(context);
            if (packages.contains(packageName)) {
                return true;
            }
        } catch (Exception e) {
            Log.w(TAG, "Error checking NotificationManagerCompat packages", e);
        }

        return false;
    }

    public static void requestRebindService(Context context) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N && context != null) {
            try {
                ComponentName componentName = new ComponentName(context, ShieldOneNotificationListenerService.class);
                requestRebind(componentName);
                Log.i(TAG, "Requested service rebind");
            } catch (Throwable t) {
                Log.w(TAG, "Failed to requestRebind", t);
            }
        }
    }

    @Override
    public void onCreate() {
        super.onCreate();
        createNotificationChannel();
        Log.i(TAG, "ShieldOneNotificationListenerService created");
    }

    @Override
    public void onListenerConnected() {
        super.onListenerConnected();
        isConnected = true;
        instance = this;
        updateSharedPrefsState(true);
        Log.i(TAG, "Notification listener connected successfully");
        NotificationProtectionPlugin.notifyStatusChanged();
    }

    @Override
    public void onListenerDisconnected() {
        super.onListenerDisconnected();
        isConnected = false;
        instance = null;
        updateSharedPrefsState(false);
        Log.w(TAG, "Notification listener disconnected");
        NotificationProtectionPlugin.notifyStatusChanged();

        // Request rebind if permission is still granted
        if (isPermissionGranted(this)) {
            requestRebindService(this);
        }
    }

    @Override
    public void onNotificationPosted(StatusBarNotification sbn) {
        if (sbn == null) return;

        SharedPreferences prefs = getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
        boolean enabled = prefs.getBoolean(KEY_PROTECTION_ENABLED, true);
        if (!enabled) {
            return;
        }

        final String packageName = sbn.getPackageName();
        if (packageName == null || packageName.equals(getPackageName())) {
            // Do not scan ShieldOne's own notifications
            return;
        }

        Notification notification = sbn.getNotification();
        if (notification == null) return;

        // Skip ongoing notifications (e.g., media playback, file downloads)
        if (sbn.isOngoing() || (notification.flags & Notification.FLAG_ONGOING_EVENT) != 0) {
            return;
        }

        // Only scan target messaging/financial apps or apps with text
        boolean isTarget = TARGET_PACKAGES.contains(packageName);
        Bundle extras = notification.extras;
        if (extras == null) return;

        CharSequence titleCs = extras.getCharSequence(Notification.EXTRA_TITLE);
        CharSequence textCs = extras.getCharSequence(Notification.EXTRA_TEXT);
        CharSequence bigTextCs = extras.getCharSequence(Notification.EXTRA_BIG_TEXT);

        String title = titleCs != null ? titleCs.toString().trim() : "";
        String text = bigTextCs != null && bigTextCs.length() > (textCs != null ? textCs.length() : 0)
            ? bigTextCs.toString().trim()
            : (textCs != null ? textCs.toString().trim() : "");

        if (text.isEmpty() && title.isEmpty()) {
            return;
        }

        // If not explicit target package, skip unless it contains phone-number/SMS keywords
        if (!isTarget && !packageName.contains("sms") && !packageName.contains("message") && !packageName.contains("chat")) {
            return;
        }

        // Deduplication check: ignore identical notification within 60s
        String dedupKey = packageName + "::" + title + "::" + text;
        long now = System.currentTimeMillis();
        synchronized (seenNotifications) {
            Long lastSeen = seenNotifications.get(dedupKey);
            if (lastSeen != null && (now - lastSeen) < 60000) {
                return;
            }
            seenNotifications.put(dedupKey, now);
        }

        // Process asynchronously on background thread
        executor.execute(() -> processNotification(packageName, title, text, sbn.getId()));
    }

    private void processNotification(String packageName, String title, String text, int notifId) {
        try {
            NotificationThreatDetector.DetectionResult result = NotificationThreatDetector.analyze(title, text);
            String appName = getAppLabel(packageName);

            SharedPreferences prefs = getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
            int analyzed = prefs.getInt(KEY_ANALYZED_COUNT, 0) + 1;
            int threats = prefs.getInt(KEY_THREATS_COUNT, 0) + (result.isThreat ? 1 : 0);

            // Record scan history
            recordScan(packageName, appName, title, text, result);

            prefs.edit()
                .putInt(KEY_ANALYZED_COUNT, analyzed)
                .putInt(KEY_THREATS_COUNT, threats)
                .apply();

            Log.d(TAG, "Notification analyzed: " + packageName + " | score=" + result.riskScore + " | isThreat=" + result.isThreat);

            if (result.isThreat) {
                postThreatAlert(appName, result);
            }

            NotificationProtectionPlugin.notifyNotificationScanned(packageName, appName, result);
        } catch (Exception e) {
            Log.e(TAG, "Error analyzing notification", e);
        }
    }

    private void postThreatAlert(String appName, NotificationThreatDetector.DetectionResult result) {
        try {
            NotificationManagerCompat manager = NotificationManagerCompat.from(this);

            Intent openAppIntent = new Intent(this, MainActivity.class);
            openAppIntent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
            openAppIntent.putExtra("threat_detected", true);
            openAppIntent.putExtra("threat_title", result.primaryThreat);
            openAppIntent.putExtra("threat_explanation", result.explanation);

            PendingIntent pendingIntent = PendingIntent.getActivity(
                this,
                (int) System.currentTimeMillis(),
                openAppIntent,
                Build.VERSION.SDK_INT >= Build.VERSION_CODES.M
                    ? PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
                    : PendingIntent.FLAG_UPDATE_CURRENT
            );

            String alertTitle = "⚠️ Suspicious Message Detected";
            String alertBody = result.primaryThreat != null
                ? result.primaryThreat + " detected from " + appName + ". Tap to inspect."
                : "ShieldOne spotted potential scam patterns in " + appName + ".";

            NotificationCompat.Builder builder = new NotificationCompat.Builder(this, CHANNEL_ID)
                .setSmallIcon(R.mipmap.ic_launcher)
                .setContentTitle(alertTitle)
                .setContentText(alertBody)
                .setStyle(new NotificationCompat.BigTextStyle()
                    .bigText(alertBody + "\n\nWarning: " + result.explanation))
                .setPriority(NotificationCompat.PRIORITY_HIGH)
                .setCategory(NotificationCompat.CATEGORY_ALARM)
                .setAutoCancel(true)
                .setContentIntent(pendingIntent)
                .setVibrate(new long[]{0, 250, 150, 250});

            int alertId = (int) (System.currentTimeMillis() % 100000);
            manager.notify(alertId, builder.build());
            Log.i(TAG, "Posted threat alert notification: " + alertTitle);
        } catch (SecurityException se) {
            Log.w(TAG, "Missing POST_NOTIFICATIONS permission to display threat alert", se);
        } catch (Exception e) {
            Log.e(TAG, "Failed to display threat alert notification", e);
        }
    }

    private void createNotificationChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationChannel channel = new NotificationChannel(
                CHANNEL_ID,
                "ShieldOne Threat Alerts",
                NotificationManager.IMPORTANCE_HIGH
            );
            channel.setDescription("Immediate alerts when suspicious messages, phishing links, or payment scams are detected in notifications.");
            channel.enableVibration(true);
            channel.setVibrationPattern(new long[]{0, 250, 150, 250});

            NotificationManager nm = getSystemService(NotificationManager.class);
            if (nm != null) {
                nm.createNotificationChannel(channel);
            }
        }
    }

    private String getAppLabel(String packageName) {
        try {
            PackageManager pm = getPackageManager();
            ApplicationInfo info = pm.getApplicationInfo(packageName, 0);
            return pm.getApplicationLabel(info).toString();
        } catch (Exception e) {
            return packageName;
        }
    }

    private void recordScan(String packageName, String appName, String title, String text, NotificationThreatDetector.DetectionResult result) {
        try {
            SharedPreferences prefs = getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
            String raw = prefs.getString(KEY_RECENT_SCANS, "[]");
            JSONArray array = new JSONArray(raw);

            JSONObject item = new JSONObject();
            item.put("id", UUID.randomUUID().toString());
            item.put("packageName", packageName);
            item.put("appName", appName);
            item.put("title", title);
            item.put("text", text.length() > 200 ? text.substring(0, 200) + "..." : text);
            item.put("risk", result.riskLevel);
            item.put("riskScore", result.riskScore);
            item.put("isThreat", result.isThreat);
            item.put("primaryThreat", result.primaryThreat);
            item.put("explanation", result.explanation);
            item.put("timestamp", System.currentTimeMillis());

            JSONArray matched = new JSONArray();
            for (String r : result.matchedRules) {
                matched.put(r);
            }
            item.put("matchedRules", matched);

            // Keep most recent 50 scans
            JSONArray updated = new JSONArray();
            updated.put(item);
            for (int i = 0; i < Math.min(array.length(), 49); i++) {
                updated.put(array.get(i));
            }

            prefs.edit().putString(KEY_RECENT_SCANS, updated.toString()).apply();
        } catch (Exception e) {
            Log.e(TAG, "Failed to record scan in SharedPreferences", e);
        }
    }

    private void updateSharedPrefsState(boolean connected) {
        getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            .edit()
            .putBoolean(KEY_SERVICE_CONNECTED, connected)
            .apply();
    }

    @Override
    public void onDestroy() {
        super.onDestroy();
        executor.shutdown();
    }
}
