package com.shieldone.app;

import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.InstallSourceInfo;
import android.content.pm.PackageManager;
import android.os.Build;
import android.provider.Settings;
import android.util.Log;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import org.json.JSONArray;
import org.json.JSONException;

@CapacitorPlugin(name = "NotificationProtection")
public class NotificationProtectionPlugin extends Plugin {

    private static final String TAG = "NotifProtectionPlugin";
    private static volatile NotificationProtectionPlugin instance = null;

    @Override
    public void load() {
        super.load();
        instance = this;
    }

    @Override
    protected void handleOnDestroy() {
        if (instance == this) {
            instance = null;
        }
        super.handleOnDestroy();
    }

    public static void notifyStatusChanged() {
        if (instance != null) {
            try {
                JSObject status = instance.getStatusObject();
                instance.notifyListeners("protectionStatusChanged", status);
            } catch (Exception e) {
                Log.w(TAG, "Failed to emit protectionStatusChanged event", e);
            }
        }
    }

    public static void notifyNotificationScanned(String packageName, String appName, NotificationThreatDetector.DetectionResult result) {
        if (instance != null) {
            try {
                JSObject payload = new JSObject();
                payload.put("packageName", packageName);
                payload.put("appName", appName);
                payload.put("risk", result.riskLevel);
                payload.put("riskScore", result.riskScore);
                payload.put("isThreat", result.isThreat);
                payload.put("primaryThreat", result.primaryThreat);
                payload.put("explanation", result.explanation);

                JSArray matched = new JSArray();
                for (String r : result.matchedRules) {
                    matched.put(r);
                }
                payload.put("matchedRules", matched);

                instance.notifyListeners("notificationScanned", payload);
            } catch (Exception e) {
                Log.w(TAG, "Failed to emit notificationScanned event", e);
            }
        }
    }

    private JSObject getStatusObject() {
        Context context = getContext();
        boolean permGranted = ShieldOneNotificationListenerService.isPermissionGranted(context);
        boolean serviceConnected = ShieldOneNotificationListenerService.isServiceConnected();

        SharedPreferences prefs = context.getSharedPreferences(ShieldOneNotificationListenerService.PREFS_NAME, Context.MODE_PRIVATE);
        boolean protectionEnabled = prefs.getBoolean(ShieldOneNotificationListenerService.KEY_PROTECTION_ENABLED, true);
        int analyzedCount = prefs.getInt(ShieldOneNotificationListenerService.KEY_ANALYZED_COUNT, 0);
        int threatsCount = prefs.getInt(ShieldOneNotificationListenerService.KEY_THREATS_COUNT, 0);

        String status;
        if (!permGranted) {
            status = "permission_required";
        } else if (!protectionEnabled) {
            status = "off";
        } else if (!serviceConnected) {
            status = "disconnected";
        } else {
            status = "active";
        }

        boolean isSideloaded = isAppSideloaded(context);
        boolean restrictedSettingsLikely = isSideloaded && Build.VERSION.SDK_INT >= 33 && !permGranted;

        JSObject ret = new JSObject();
        ret.put("permissionGranted", permGranted);
        ret.put("serviceConnected", serviceConnected);
        ret.put("protectionEnabled", protectionEnabled);
        ret.put("status", status);
        ret.put("analyzedCount", analyzedCount);
        ret.put("threatsCount", threatsCount);
        ret.put("manufacturer", Build.MANUFACTURER != null ? Build.MANUFACTURER.toLowerCase() : "unknown");
        ret.put("brand", Build.BRAND != null ? Build.BRAND.toLowerCase() : "unknown");
        ret.put("model", Build.MODEL != null ? Build.MODEL : "unknown");
        ret.put("osVersion", Build.VERSION.RELEASE != null ? Build.VERSION.RELEASE : "unknown");
        ret.put("sdkInt", Build.VERSION.SDK_INT);
        ret.put("isSideloaded", isSideloaded);
        ret.put("restrictedSettingsLikely", restrictedSettingsLikely);
        return ret;
    }

    public static boolean isAppSideloaded(Context context) {
        if (context == null) return true;
        try {
            PackageManager pm = context.getPackageManager();
            String installer = null;
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
                InstallSourceInfo info = pm.getInstallSourceInfo(context.getPackageName());
                if (info != null) {
                    installer = info.getInstallingPackageName();
                }
            } else {
                installer = pm.getInstallerPackageName(context.getPackageName());
            }
            if (installer != null) {
                return !installer.equals("com.android.vending") &&
                       !installer.startsWith("com.google.android.feedback") &&
                       !installer.equals("com.amazon.venezia") &&
                       !installer.equals("com.sec.android.app.samsungapps");
            }
            return true;
        } catch (Exception e) {
            return true;
        }
    }

    @PluginMethod
    public void checkStatus(PluginCall call) {
        try {
            JSObject status = getStatusObject();
            call.resolve(status);
        } catch (Exception e) {
            call.reject("Failed to retrieve protection status", e);
        }
    }

    @PluginMethod
    public void openNotificationAccessSettings(PluginCall call) {
        Context context = getContext();
        Intent intent;

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            intent = new Intent(Settings.ACTION_NOTIFICATION_LISTENER_DETAIL_SETTINGS);
            ComponentName cn = new ComponentName(context, ShieldOneNotificationListenerService.class);
            intent.putExtra(Settings.EXTRA_NOTIFICATION_LISTENER_COMPONENT_NAME, cn.flattenToString());
        } else {
            intent = new Intent(Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS);
        }
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);

        try {
            context.startActivity(intent);
            call.resolve();
        } catch (Exception e) {
            try {
                Intent fallback = new Intent(Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS);
                fallback.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                context.startActivity(fallback);
                call.resolve();
            } catch (Exception ex) {
                call.reject("Could not open Android Notification Access settings", ex);
            }
        }
    }

    @PluginMethod
    public void openAppDetailsSettings(PluginCall call) {
        Context context = getContext();
        try {
            Intent intent = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS);
            intent.setData(android.net.Uri.fromParts("package", context.getPackageName(), null));
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            context.startActivity(intent);
            call.resolve();
        } catch (Exception e) {
            call.reject("Could not open App Details settings", e);
        }
    }

    @PluginMethod
    public void openBatteryOptimizationSettings(PluginCall call) {
        Context context = getContext();
        try {
            Intent intent = new Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS);
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            context.startActivity(intent);
            call.resolve();
        } catch (Exception e) {
            openAppDetailsSettings(call);
        }
    }

    @PluginMethod
    public void setProtectionEnabled(PluginCall call) {
        boolean enabled = call.getBoolean("enabled", true);
        Context context = getContext();

        context.getSharedPreferences(ShieldOneNotificationListenerService.PREFS_NAME, Context.MODE_PRIVATE)
            .edit()
            .putBoolean(ShieldOneNotificationListenerService.KEY_PROTECTION_ENABLED, enabled)
            .apply();

        if (enabled && ShieldOneNotificationListenerService.isPermissionGranted(context)) {
            ShieldOneNotificationListenerService.requestRebindService(context);
        }

        call.resolve(getStatusObject());
    }

    @PluginMethod
    public void requestListenerReconnect(PluginCall call) {
        Context context = getContext();
        if (ShieldOneNotificationListenerService.isPermissionGranted(context)) {
            ShieldOneNotificationListenerService.requestRebindService(context);
        }
        call.resolve(getStatusObject());
    }

    @PluginMethod
    public void getRecentScans(PluginCall call) {
        Context context = getContext();
        SharedPreferences prefs = context.getSharedPreferences(ShieldOneNotificationListenerService.PREFS_NAME, Context.MODE_PRIVATE);
        String raw = prefs.getString(ShieldOneNotificationListenerService.KEY_RECENT_SCANS, "[]");

        try {
            JSArray scans = new JSArray(raw);
            JSObject ret = new JSObject();
            ret.put("scans", scans);
            call.resolve(ret);
        } catch (JSONException e) {
            JSObject fallback = new JSObject();
            fallback.put("scans", new JSArray());
            call.resolve(fallback);
        }
    }

    @PluginMethod
    public void clearRecentScans(PluginCall call) {
        Context context = getContext();
        context.getSharedPreferences(ShieldOneNotificationListenerService.PREFS_NAME, Context.MODE_PRIVATE)
            .edit()
            .putString(ShieldOneNotificationListenerService.KEY_RECENT_SCANS, "[]")
            .apply();
        call.resolve();
    }
}
