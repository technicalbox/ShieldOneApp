# ShieldOne — Android Notification Access Distribution & Compatibility Guide

**Document**: `SHIELDONE_NOTIFICATION_DISTRIBUTION_GUIDE.md`  
**Target Release**: ShieldOne v1.0.0 Production  
**Scope**: Real-world distribution compatibility across Google Play Store and APK Sideloading.  
**Audience**: Engineering, QA, Release Engineers, and Support Teams.

---

## 1. Distribution Channel Architecture: Google Play vs Sideloading

Android enforces different permission models depending on how the application was installed on the user's device:

| Distribution Channel | Installer Package | Android 13+ Restricted Settings (`ACCESS_RESTRICTED_SETTINGS`) | User Onboarding Flow |
| :--- | :--- | :--- | :--- |
| **Google Play Store** (Production, Closed Testing, Internal Testing) | `com.android.vending` | **Bypassed Automatically by Android OS** | User taps "Enable Automatic Protection" $\to$ Android Notification Access screen opens $\to$ ShieldOne toggle is immediately enabled $\to$ User taps "Allow" $\to$ Service connects. |
| **Direct APK Sideloading** (GitHub Releases, Browser Download, USB Transfer) | `null` / File Manager / Browser | **Restricted by Default by Android 13+** | Android disables the toggle with *"Restricted setting: For your security, this setting is currently unavailable."* User must manually enable restricted settings via App Info. |

### 1.1 Detection Mechanism in ShieldOne
ShieldOne detects the installer source via standard Android APIs:
```java
PackageManager pm = context.getPackageManager();
if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
    InstallSourceInfo info = pm.getInstallSourceInfo(context.getPackageName());
    installer = info.getInstallingPackageName();
} else {
    installer = pm.getInstallerPackageName(context.getPackageName());
}
boolean isSideloaded = installer == null || !installer.equals("com.android.vending");
```
When `isSideloaded == false` (Google Play builds), the onboarding UI hides all sideload-specific warnings and shows a streamlined 3-step authorization flow.

---

## 2. Android 13+ Restricted Settings Overview

### Why Google Added Restricted Settings
Starting in Android 13 (API 33) and continued in Android 14 and 15, Google introduced an OS restriction to prevent malicious sideloaded APKs from tricking users into granting sensitive permissions (Accessibility Services and `NotificationListenerService`).

### The Official Android Solution
Google designed an intentional manual verification path for legitimate sideloaded applications:
1. Open device **Settings** $\to$ **Apps** $\to$ **ShieldOne** (accessible directly via `openAppDetailsSettings()`).
2. Tap the **three dots menu (⋮)** in the top-right corner.
3. Tap **Allow restricted settings** and authenticate using device lock (PIN/fingerprint).
4. Return to **Notification Access** and toggle ShieldOne to **Allow**.

> [!IMPORTANT]
> ShieldOne complies strictly with Android security policies. It **never** attempts to bypass Restricted Settings via hidden APIs, ADB commands, reflection, or root exploits.

---

## 3. Manufacturer-Specific (OEM) Behaviors & Guidance

Different device manufacturers implement custom background process managers and battery savers that may restrict or disconnect background services. ShieldOne includes manufacturer-aware guidance tailored to the user's device:

### 3.1 Samsung (One UI)
- **Restricted Settings**: Found under App Info $\to$ top-right (⋮) $\to$ *"Allow restricted settings"*.
- **Battery Saver Issue**: One UI's *"Put unused apps to sleep"* will terminate the `NotificationListenerService` if the app is not opened for several days.
- **Remedy**: Keep ShieldOne off the *"Deep sleeping apps"* list. ShieldOne provides an *"Ignore Battery Optimizations"* shortcut in settings.

### 3.2 Xiaomi / Redmi / POCO (MIUI / HyperOS)
- **Restricted Settings**: In App Info $\to$ *"Permissions"* or top-right (⋮) $\to$ *"Allow restricted settings"*.
- **Background Kill Policy**: MIUI and HyperOS aggressively kill background services after screen-off unless configured:
  1. Set **Autostart** to **ON**.
  2. Set **Battery saver** to **No restrictions**.
- **Remedy**: ShieldOne provides a direct shortcut to Xiaomi's App Info and battery management screens.

### 3.3 OnePlus / OPPO / Realme (ColorOS / OxygenOS)
- **Restricted Settings**: App Info $\to$ top-right (⋮) $\to$ *"Allow restricted settings"*.
- **Background Policy**: ColorOS restricts apps not active in the foreground unless *"Allow background activity"* is toggled on in App Battery Usage.
- **Remedy**: ShieldOne provides direct links to App Info and battery optimization settings.

### 3.4 Vivo / iQOO (Funtouch OS)
- **Restricted Settings**: App Info $\to$ top-right (⋮) $\to$ *"Allow restricted settings"*.
- **Background Policy**: Background services require enabling *"High background power usage"* under App Battery settings.

### 3.5 Google Pixel & Motorola (Stock Android)
- **Restricted Settings**: Standard stock Android flow (App Info $\to$ ⋮ $\to$ Allow restricted settings).
- **Service Stability**: Most stable; listener automatically reconnects across reboots via `RECEIVE_BOOT_COMPLETED`.

---

## 4. Accurate State Machine

ShieldOne enforces four distinct, mutually exclusive states. It **never** displays "Active" without real-time verification from the Android OS.

```mermaid
stateDiagram-v2
    [*] --> PermissionRequired: App Installed / First Launch
    
    PermissionRequired --> Active: Permission Granted & Service Connected
    PermissionRequired --> Off: User Selects "Maybe Later" / Off
    
    Active --> ServiceDisconnected: Android OS Stops Service / Battery Saver
    ServiceDisconnected --> Active: User / App Calls requestRebind()
    
    Active --> Off: User Toggles Off in Settings
    Off --> Active: User Toggles On in Settings
    
    Active --> PermissionRequired: User Revokes Permission in Android Settings
    ServiceDisconnected --> PermissionRequired: User Revokes Permission in Android Settings
```

| State | Internal Key | UI Badge | Meaning | Available Actions |
| :--- | :--- | :--- | :--- | :--- |
| **Active** | `active` | Green `Active` (pulsing) | Permission is granted, user wants protection ON, and the background service is actively bound and receiving callbacks. | View live counters, open settings, toggle off. |
| **Permission Required** | `permission_required` | Amber `Setup Needed` | Notification Access permission has not been granted in Android Settings. | Tap "Enable Protection", or continue using manual scanning. |
| **Service Disconnected** | `disconnected` | Orange `Disconnected` | Permission is granted in Android Settings, but Android OS or an OEM battery manager unbound the service. | Tap "Reconnect Service", open battery optimization settings. |
| **Off** | `off` | Slate `Off` | User deliberately toggled protection off in ShieldOne settings. | Tap "Turn On" to resume. |

---

## 5. User Choice & Manual Scanning Preservation

ShieldOne's core architecture guarantees that notification protection is strictly an optional enhancement:
1. **Never Trapped**: Users can select *"Maybe Later"* or *"Skip"* at any point during onboarding.
2. **Never Re-Prompted**: Once dismissed, the onboarding modal is marked as `maybe_later` and is **never** presented automatically again.
3. **Manual Scans 100% Available**: The home screen and scan routes (Message Scanner, Link Scanner, Screenshot OCR, QR Code Scanner) remain fully operational and completely unobstructed.
4. **No Forced Settings Loops**: ShieldOne never automatically launches Android Settings without explicit user tap.

---

## 6. QA & Testing Protocols

### 6.1 Sideload Testing Protocol (Direct APK)
1. Install debug APK via `adb install` or file transfer.
2. Verify that on Android 13+, the app correctly detects `isSideloaded == true`.
3. Verify that the UI displays manufacturer-aware guidance for *"Allow restricted settings"*.
4. Verify that tapping *"Open App Info"* takes the user directly to ShieldOne's App Info page.
5. Grant permission manually via App Info $\to$ (⋮) $\to$ Allow restricted settings $\to$ Notification Access $\to$ Allow.
6. Return to ShieldOne: verify that status transitions to **Active** with a green badge.

### 6.2 Google Play Internal Testing Protocol
1. Build signed release bundle (`.aab`) and upload to Google Play Console $\to$ **Internal Testing**.
2. Install ShieldOne onto the test device via Google Play Store.
3. Open ShieldOne: verify that `isSideloaded == false` and the "Google Play Verified" badge appears.
4. Tap *"Enable Automatic Protection"*.
5. Verify that Android Settings opens directly **without** any "Restricted setting" dialog.
6. Toggle ShieldOne to **Allow**.
7. Return to ShieldOne: verify immediate transition to **Active**.

### 6.3 Revocation & Reconnection Verification
1. With protection **Active**, open device Settings $\to$ Notification Access $\to$ toggle ShieldOne to OFF.
2. Return to ShieldOne: verify dashboard immediately updates to **Permission Required**.
3. Re-enable in Settings, and kill app process via `kill` command or Task Manager.
4. Launch app: verify service reconnects and status returns to **Active**.
