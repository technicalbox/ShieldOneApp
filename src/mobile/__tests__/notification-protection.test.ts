import { describe, it, expect, beforeEach } from "vitest";
import {
  webFallback,
  getProtectionStatus,
  setProtectionEnabled,
  requestListenerReconnect,
  getRecentNotificationScans,
  clearRecentNotificationScans,
} from "@/mobile/lib/notification-protection";
import {
  getState,
  setState,
  setNotificationOnboardingState,
} from "@/mobile/lib/store";

describe("Notification Protection & First-Launch Onboarding", () => {
  beforeEach(async () => {
    // Reset store and mock state before each test
    setState(() => ({
      notificationOnboardingState: "not_started",
    }));
    webFallback.__simulatePermissionGrant(false, false);
    await setProtectionEnabled(true);
    await clearRecentNotificationScans();
  });

  it("initializes with first-launch onboarding state as not_started", () => {
    const s = getState();
    expect(s.notificationOnboardingState).toBe("not_started");
  });

  it("updates onboarding state to maybe_later when user chooses Maybe Later", () => {
    setNotificationOnboardingState("maybe_later");
    expect(getState().notificationOnboardingState).toBe("maybe_later");
  });

  it("updates onboarding state to completed when user enables protection", () => {
    setNotificationOnboardingState("completed");
    expect(getState().notificationOnboardingState).toBe("completed");
  });

  it("reports permission_required when Android permission has not been granted", async () => {
    webFallback.__simulatePermissionGrant(false, false);
    const status = await getProtectionStatus();
    expect(status.permissionGranted).toBe(false);
    expect(status.status === "permission_required" || status.status === "permission_not_granted").toBe(true);
  });

  it("never falsely displays active when permission is not granted even if enabled is true", async () => {
    webFallback.__simulatePermissionGrant(false, false);
    await setProtectionEnabled(true);
    const status = await getProtectionStatus();
    expect(status.status).not.toBe("active");
    expect(status.status === "permission_required" || status.status === "permission_not_granted").toBe(true);
  });

  it("reports disconnected when permission is granted but background service is not connected", async () => {
    webFallback.__simulatePermissionGrant(true, false);
    const status = await getProtectionStatus();
    expect(status.permissionGranted).toBe(true);
    expect(status.serviceConnected).toBe(false);
    expect(status.status).toBe("disconnected");
  });

  it("reports active when permission is granted and service is functioning", async () => {
    webFallback.__simulatePermissionGrant(true, true);
    const status = await getProtectionStatus();
    expect(status.permissionGranted).toBe(true);
    expect(status.serviceConnected).toBe(true);
    expect(status.protectionEnabled).toBe(true);
    expect(status.status).toBe("active");
  });

  it("reports off when user manually disables protection even with permission granted", async () => {
    webFallback.__simulatePermissionGrant(true, true);
    await setProtectionEnabled(false);
    const status = await getProtectionStatus();
    expect(status.protectionEnabled).toBe(false);
    expect(status.status === "off" || status.status === "disabled").toBe(true);
  });

  it("reconnects service upon user request", async () => {
    webFallback.__simulatePermissionGrant(true, false);
    let status = await getProtectionStatus();
    expect(status.status).toBe("disconnected");

    status = await requestListenerReconnect();
    expect(status.status).toBe("active");
    expect(status.serviceConnected).toBe(true);
  });

  it("tracks analyzed notifications and detected threats accurately", async () => {
    webFallback.__simulatePermissionGrant(true, true);

    webFallback.__simulateNotificationScan({
      id: "scan-1",
      packageName: "com.whatsapp",
      appName: "WhatsApp",
      title: "Bank Alert",
      text: "Dear customer your KYC expired. Update Aadhaar immediately to avoid block.",
      risk: "critical",
      riskScore: 90,
      isThreat: true,
      primaryThreat: "Fake KYC & Account Block Threat",
      explanation: "Threatens immediate account suspension.",
      matchedRules: ["kyc-threat"],
      timestamp: Date.now(),
    });

    webFallback.__simulateNotificationScan({
      id: "scan-2",
      packageName: "com.google.android.apps.messaging",
      appName: "Messages",
      title: "Friend",
      text: "Hey, are you free for lunch tomorrow?",
      risk: "safe",
      riskScore: 0,
      isThreat: false,
      explanation: "No high-risk scam patterns detected.",
      matchedRules: [],
      timestamp: Date.now(),
    });

    const status = await getProtectionStatus();
    expect(status.analyzedCount).toBe(2);
    expect(status.threatsCount).toBe(1);

    const recent = await getRecentNotificationScans();
    expect(recent.length).toBe(2);
    expect(recent[0].packageName).toBe("com.google.android.apps.messaging");
    expect(recent[1].packageName).toBe("com.whatsapp");
    expect(recent[1].isThreat).toBe(true);
  });

  it("clears notification scan history cleanly", async () => {
    webFallback.__simulatePermissionGrant(true, true);
    webFallback.__simulateNotificationScan({
      id: "scan-test",
      packageName: "com.whatsapp",
      appName: "WhatsApp",
      title: "Test",
      text: "Test message",
      risk: "safe",
      riskScore: 0,
      isThreat: false,
      matchedRules: [],
      timestamp: Date.now(),
    });

    let recent = await getRecentNotificationScans();
    expect(recent.length).toBe(1);

    await clearRecentNotificationScans();
    recent = await getRecentNotificationScans();
    expect(recent.length).toBe(0);
  });

  it("exposes device distribution metadata and manufacturer information", async () => {
    const status = await getProtectionStatus();
    expect(status.manufacturer).toBeDefined();
    expect(status.osVersion).toBeDefined();
    expect(status.sdkInt).toBeDefined();
    expect(typeof status.isSideloaded).toBe("boolean");
  });
});
