import { registerPlugin, Capacitor, type PluginListenerHandle } from "@capacitor/core";

export type ProtectionStatusState =
  | "active"
  | "permission_required"
  | "disconnected"
  | "off"
  // Backward-compatibility aliases
  | "disabled"
  | "permission_not_granted";

export interface ProtectionStatus {
  permissionGranted: boolean;
  serviceConnected: boolean;
  protectionEnabled: boolean;
  status: ProtectionStatusState;
  analyzedCount: number;
  threatsCount: number;
  manufacturer?: string;
  brand?: string;
  model?: string;
  osVersion?: string;
  sdkInt?: number;
  isSideloaded?: boolean;
  restrictedSettingsLikely?: boolean;
}

export interface NotificationScanRecord {
  id: string;
  packageName: string;
  appName: string;
  title: string;
  text: string;
  risk: "safe" | "caution" | "suspicious" | "high" | "critical";
  riskScore: number;
  isThreat: boolean;
  primaryThreat?: string;
  explanation?: string;
  matchedRules: string[];
  timestamp: number;
}

export interface NotificationProtectionPlugin {
  checkStatus(): Promise<ProtectionStatus>;
  openNotificationAccessSettings(): Promise<void>;
  openAppDetailsSettings(): Promise<void>;
  openBatteryOptimizationSettings(): Promise<void>;
  setProtectionEnabled(options: { enabled: boolean }): Promise<ProtectionStatus>;
  requestListenerReconnect(): Promise<ProtectionStatus>;
  getRecentScans(): Promise<{ scans: NotificationScanRecord[] }>;
  clearRecentScans(): Promise<void>;
  addListener(
    eventName: "protectionStatusChanged",
    listenerFunc: (status: ProtectionStatus) => void,
  ): Promise<PluginListenerHandle> & PluginListenerHandle;
  addListener(
    eventName: "notificationScanned",
    listenerFunc: (scan: Partial<NotificationScanRecord>) => void,
  ): Promise<PluginListenerHandle> & PluginListenerHandle;
}

// In-memory web mock for testing and browser preview
class WebNotificationProtectionFallback implements NotificationProtectionPlugin {
  private permissionGranted = false;
  private serviceConnected = false;
  private protectionEnabled = true;
  private analyzedCount = 0;
  private threatsCount = 0;
  private scans: NotificationScanRecord[] = [];
  private listeners: Map<string, Set<(data: any) => void>> = new Map();

  async checkStatus(): Promise<ProtectionStatus> {
    let status: ProtectionStatusState;
    if (!this.permissionGranted) {
      status = "permission_required";
    } else if (!this.protectionEnabled) {
      status = "off";
    } else if (!this.serviceConnected) {
      status = "disconnected";
    } else {
      status = "active";
    }

    return {
      permissionGranted: this.permissionGranted,
      serviceConnected: this.serviceConnected,
      protectionEnabled: this.protectionEnabled,
      status,
      analyzedCount: this.analyzedCount,
      threatsCount: this.threatsCount,
      manufacturer: "google",
      brand: "google",
      model: "Pixel 8",
      osVersion: "14",
      sdkInt: 34,
      isSideloaded: false,
      restrictedSettingsLikely: false,
    };
  }

  async openNotificationAccessSettings(): Promise<void> {
    // In web environment, simulate opening settings by granting permission after prompt
    console.info("[WebNotificationProtection] Simulated opening Android Notification Access Settings.");
    return Promise.resolve();
  }

  async openAppDetailsSettings(): Promise<void> {
    console.info("[WebNotificationProtection] Simulated opening Android App Details Settings.");
    return Promise.resolve();
  }

  async openBatteryOptimizationSettings(): Promise<void> {
    console.info("[WebNotificationProtection] Simulated opening Battery Optimization Settings.");
    return Promise.resolve();
  }

  async setProtectionEnabled(options: { enabled: boolean }): Promise<ProtectionStatus> {
    this.protectionEnabled = options.enabled;
    const status = await this.checkStatus();
    this.emit("protectionStatusChanged", status);
    return status;
  }

  async requestListenerReconnect(): Promise<ProtectionStatus> {
    if (this.permissionGranted) {
      this.serviceConnected = true;
    }
    const status = await this.checkStatus();
    this.emit("protectionStatusChanged", status);
    return status;
  }

  async getRecentScans(): Promise<{ scans: NotificationScanRecord[] }> {
    return { scans: [...this.scans] };
  }

  async clearRecentScans(): Promise<void> {
    this.scans = [];
  }

  // Test helpers to simulate OS actions in vitest
  __simulatePermissionGrant(granted: boolean, connected = true) {
    this.permissionGranted = granted;
    this.serviceConnected = granted ? connected : false;
    this.checkStatus().then((s) => this.emit("protectionStatusChanged", s));
  }

  __simulateNotificationScan(scan: NotificationScanRecord) {
    this.analyzedCount++;
    if (scan.isThreat) this.threatsCount++;
    this.scans.unshift(scan);
    this.emit("notificationScanned", scan);
    this.checkStatus().then((s) => this.emit("protectionStatusChanged", s));
  }

  addListener(eventName: any, listenerFunc: (data: any) => void): any {
    if (!this.listeners.has(eventName)) {
      this.listeners.set(eventName, new Set());
    }
    this.listeners.get(eventName)!.add(listenerFunc);
    const handle: PluginListenerHandle = {
      remove: async () => {
        this.listeners.get(eventName)?.delete(listenerFunc);
      },
    };
    return handle;
  }

  private emit(event: string, data: any) {
    const set = this.listeners.get(event);
    if (set) {
      set.forEach((cb) => {
        try {
          cb(data);
        } catch (e) {
          console.error(e);
        }
      });
    }
  }
}

export const webFallback = new WebNotificationProtectionFallback();

export const NotificationProtection = Capacitor.isNativePlatform()
  ? registerPlugin<NotificationProtectionPlugin>("NotificationProtection")
  : webFallback;

/**
 * Convenience helper to fetch real-time status with error handling
 */
export async function getProtectionStatus(): Promise<ProtectionStatus> {
  try {
    return await NotificationProtection.checkStatus();
  } catch (e) {
    console.warn("Failed to get native notification protection status:", e);
    return {
      permissionGranted: false,
      serviceConnected: false,
      protectionEnabled: false,
      status: "permission_not_granted",
      analyzedCount: 0,
      threatsCount: 0,
    };
  }
}

/**
 * Open Android Settings to grant Notification Access
 */
export async function openNotificationAccessSettings(): Promise<void> {
  try {
    await NotificationProtection.openNotificationAccessSettings();
  } catch (e) {
    console.error("Failed to open notification settings:", e);
  }
}

/**
 * Open Android App Details Settings (to allow restricted settings on Android 13+)
 */
export async function openAppDetailsSettings(): Promise<void> {
  try {
    await NotificationProtection.openAppDetailsSettings();
  } catch (e) {
    console.error("Failed to open app details settings:", e);
  }
}

/**
 * Open Android Battery Optimization Settings to prevent background killing
 */
export async function openBatteryOptimizationSettings(): Promise<void> {
  try {
    await NotificationProtection.openBatteryOptimizationSettings();
  } catch (e) {
    console.error("Failed to open battery optimization settings:", e);
  }
}

/**
 * Toggle protection state
 */
export async function setProtectionEnabled(enabled: boolean): Promise<ProtectionStatus> {
  try {
    return await NotificationProtection.setProtectionEnabled({ enabled });
  } catch (e) {
    console.error("Failed to toggle protection state:", e);
    return await getProtectionStatus();
  }
}

/**
 * Reconnect disconnected notification listener
 */
export async function requestListenerReconnect(): Promise<ProtectionStatus> {
  try {
    return await NotificationProtection.requestListenerReconnect();
  } catch (e) {
    console.error("Failed to reconnect notification listener:", e);
    return await getProtectionStatus();
  }
}

/**
 * Get recent notification scan records
 */
export async function getRecentNotificationScans(): Promise<NotificationScanRecord[]> {
  try {
    const res = await NotificationProtection.getRecentScans();
    return res.scans || [];
  } catch (e) {
    console.warn("Failed to get recent notification scans:", e);
    return [];
  }
}

/**
 * Clear notification scan history
 */
export async function clearRecentNotificationScans(): Promise<void> {
  try {
    await NotificationProtection.clearRecentScans();
  } catch (e) {
    console.warn("Failed to clear notification scans:", e);
  }
}
