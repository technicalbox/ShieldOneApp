import { describe, expect, it } from "vitest";
import { analyzeLink, analyzeMessage, analyzeQr } from "./analyzer";

describe("analyzer", () => {
  it("flags bank-block + verify link messages as high/critical risk", () => {
    expect(["high", "critical"]).toContain(
      analyzeMessage("Your bank account will be blocked. Verify immediately using this link http://sbi-kyc.xyz/login").risk
    );
  });
  it("too-short message is unknown, with no score", () => {
    const r = analyzeMessage("hi"); expect(r.risk).toBe("unknown"); expect(r.score).toBeNull();
  });
  it("official domain is safe", () => { expect(analyzeLink("https://www.amazon.in/deals").risk).toBe("safe"); });
  it("brand imitation link is high/critical risk", () => {
    expect(["high", "critical"]).toContain(
      analyzeLink("http://paytm-reward-claim.top").risk
    );
  });
  it("refund UPI QR is high/critical risk", () => {
    expect(["high", "critical"]).toContain(
      analyzeQr("upi://pay?pa=x@ybl&pn=X&am=5000&tn=refund").risk
    );
  });

  it("QR code with official URL is safe and populates decoded destination", () => {
    const res = analyzeQr("https://www.amazon.in/order/history");
    expect(res.risk).toBe("safe");
    expect(res.cloudStatus).toBe("verified_safe");
    expect(res.details?.some((d) => d.label === "Decoded Destination" && d.value === "https://www.amazon.in/order/history")).toBe(true);
  });

  it("QR code with phishing URL is flagged high/critical risk", () => {
    const res = analyzeQr("http://paytm-kyc-update.xyz/login");
    expect(["high", "critical"]).toContain(res.risk);
    expect(res.cloudStatus).toBe("threat_detected");
  });

  it("QR code with unencrypted open Wi-Fi triggers caution risk", () => {
    const res = analyzeQr("WIFI:S:FreeAirportWifi;T:nopass;;");
    expect(res.risk).toBe("caution");
    expect(res.indicators.some((i) => i.label.includes("Open Wi-Fi"))).toBe(true);
    expect(res.details?.some((d) => d.label === "Network Name (SSID)" && d.value === "FreeAirportWifi")).toBe(true);
  });

  it("QR code with secured Wi-Fi decodes network parameters", () => {
    const res = analyzeQr("WIFI:S:HomeOffice5G;T:WPA;P:SuperSecret123;;");
    expect(res.details?.some((d) => d.label === "Network Name (SSID)" && d.value === "HomeOffice5G")).toBe(true);
    expect(res.details?.some((d) => d.label === "Password Protected" && d.value.includes("Yes"))).toBe(true);
  });

  it("QR code with vCard containing phishing link flags threat", () => {
    const vcard = `BEGIN:VCARD
VERSION:3.0
FN:Bank Support
TEL:+919876543210
URL:http://secure-kyc-verify.top
END:VCARD`;
    const res = analyzeQr(vcard);
    expect(res.cloudStatus).toBe("threat_detected");
    expect(res.details?.some((d) => d.label === "Name" && d.value === "Bank Support")).toBe(true);
  });

  it("QR code with mailto and tel URIs formats destination", () => {
    const mailRes = analyzeQr("mailto:support@shieldone.app");
    expect(mailRes.details?.some((d) => d.label === "Recipient Address" && d.value === "support@shieldone.app")).toBe(true);

    const telRes = analyzeQr("tel:+919988776655");
    expect(telRes.details?.some((d) => d.label === "Phone Number" && d.value === "+919988776655")).toBe(true);
  });

  it("QR code with plain text marks unverified without fake safety", () => {
    const res = analyzeQr("Just some random message text");
    expect(res.risk).toBe("unknown");
    expect(res.score).toBeNull();
    expect(res.cloudStatus).toBe("unverified");
  });
});
