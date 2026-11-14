import { describe, it, expect } from "vitest";
import { isPrivateOrReservedIp, validateSafeUrl } from "../safe-fetch";

describe("Safe Fetch & SSRF Defense", () => {
  describe("IP Address Validation (isPrivateOrReservedIp)", () => {
    it("flags IPv4 loopback addresses as private/reserved", () => {
      expect(isPrivateOrReservedIp("127.0.0.1")).toBe(true);
      expect(isPrivateOrReservedIp("127.0.1.5")).toBe(true);
    });

    it("flags IPv4 private ranges (RFC 1918) as private/reserved", () => {
      // 10.0.0.0/8
      expect(isPrivateOrReservedIp("10.0.0.1")).toBe(true);
      expect(isPrivateOrReservedIp("10.255.255.255")).toBe(true);

      // 172.16.0.0/12
      expect(isPrivateOrReservedIp("172.16.0.1")).toBe(true);
      expect(isPrivateOrReservedIp("172.31.255.254")).toBe(true);
      // 172.32.0.1 is public
      expect(isPrivateOrReservedIp("172.32.0.1")).toBe(false);

      // 192.168.0.0/16
      expect(isPrivateOrReservedIp("192.168.1.1")).toBe(true);
      expect(isPrivateOrReservedIp("192.168.0.254")).toBe(true);
    });

    it("flags cloud metadata and link-local addresses as private/reserved", () => {
      // AWS / GCP / Azure metadata service
      expect(isPrivateOrReservedIp("169.254.169.254")).toBe(true);
      expect(isPrivateOrReservedIp("169.254.1.1")).toBe(true);
    });

    it("flags IPv6 loopback and unique-local ranges as private/reserved", () => {
      expect(isPrivateOrReservedIp("::1")).toBe(true);
      expect(isPrivateOrReservedIp("fc00::1")).toBe(true);
      expect(isPrivateOrReservedIp("fd12:3456::1")).toBe(true);
      expect(isPrivateOrReservedIp("fe80::1")).toBe(true);
    });

    it("allows valid public routable IP addresses", () => {
      expect(isPrivateOrReservedIp("8.8.8.8")).toBe(false);
      expect(isPrivateOrReservedIp("1.1.1.1")).toBe(false);
      expect(isPrivateOrReservedIp("185.220.101.5")).toBe(false);
    });
  });

  describe("URL Safety & Whitelist Enforcement (validateSafeUrl)", () => {
    it("rejects hosts not present in approved whitelist", async () => {
      await expect(
        validateSafeUrl("https://evil-attacker.example.com/feed.csv")
      ).rejects.toThrow(/SSRF Block: Host 'evil-attacker.example.com' is not in approved/);
    });

    it("rejects non-HTTP protocols (e.g. file:, gopher:, ftp:)", async () => {
      await expect(validateSafeUrl("file:///etc/passwd")).rejects.toThrow(
        /Disallowed protocol 'file:'/
      );
    });

    it("allows approved hosts and verifies they resolve to public IP", async () => {
      // raw.githubusercontent.com is in default whitelist
      const res = await validateSafeUrl(
        "https://raw.githubusercontent.com/threatintel/sample/main/feed.csv"
      );
      expect(res.url.hostname).toBe("raw.githubusercontent.com");
      expect(res.resolvedIp).toBeTruthy();
      expect(isPrivateOrReservedIp(res.resolvedIp)).toBe(false);
    });
  });
});
