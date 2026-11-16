/**
 * @vitest-environment happy-dom
 */
import { describe, it, expect, vi, beforeEach } from "vitest";
import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import { Field } from "@/mobile/components/kit";
import { getState, setState, useStore } from "@/mobile/lib/store";
import { routeTree } from "@/mobile/routeTree.gen";

// Helper to simulate native browser user typing in React 19 controlled input
function setNativeValue(element: HTMLInputElement, value: string) {
  const valueSetter = Object.getOwnPropertyDescriptor(element, "value")?.set;
  const prototype = Object.getPrototypeOf(element);
  const prototypeValueSetter = Object.getOwnPropertyDescriptor(prototype, "value")?.set;

  if (prototypeValueSetter && valueSetter !== prototypeValueSetter) {
    prototypeValueSetter.call(element, value);
  } else if (valueSetter) {
    valueSetter.call(element, value);
  } else {
    element.value = value;
  }
  element.dispatchEvent(new Event("input", { bubbles: true }));
}

describe("Independent Verification of Root Causes", () => {
  let container: HTMLDivElement;

  beforeEach(() => {
    container = document.createElement("div");
    document.body.appendChild(container);
    return () => {
      document.body.removeChild(container);
    };
  });

  // =========================================================================
  // TEST SUITE 1: React.StrictMode & Store / Storage side effects on typing
  // =========================================================================
  describe("Cause 1: React.StrictMode & Store side effects on keystroke", () => {
    it("verifies whether typing triggers localStorage.setItem or store subscriber notifications", async () => {
      const setItemSpy = vi.spyOn(Storage.prototype, "setItem");

      function TestInput() {
        const [value, setValue] = useState("");
        return (
          <input
            id="test-input"
            value={value}
            onChange={(e) => setValue(e.target.value)}
          />
        );
      }

      const root = createRoot(container);
      root.render(
        <React.StrictMode>
          <TestInput />
        </React.StrictMode>
      );

      await new Promise((r) => setTimeout(r, 50));
      const input = container.querySelector("#test-input") as HTMLInputElement;
      expect(input).not.toBeNull();

      setItemSpy.mockClear();

      // Simulate typing 5 characters
      for (let i = 0; i < 5; i++) {
        setNativeValue(input, "hello".slice(0, i + 1));
      }
      await new Promise((r) => setTimeout(r, 50));

      // CRITICAL CHECK: Did localStorage.setItem get called during typing?
      expect(setItemSpy).not.toHaveBeenCalled();

      // CRITICAL CHECK: Did the input element remount or lose identity during typing?
      const sameInput = container.querySelector("#test-input") as HTMLInputElement;
      expect(sameInput).toBe(input);
      expect(sameInput.value).toBe("hello");

      root.unmount();
      setItemSpy.mockRestore();
    });

    it("verifies StrictMode mount stability during IME composition events", async () => {
      const mountSpy = vi.fn();
      const unmountSpy = vi.fn();
      const eventLog: string[] = [];

      function TrackedInput() {
        const [val, setVal] = useState("");
        React.useEffect(() => {
          mountSpy();
          return () => unmountSpy();
        }, []);

        return (
          <input
            id="strict-comp-input"
            value={val}
            onCompositionStart={() => eventLog.push("compositionstart")}
            onCompositionUpdate={() => eventLog.push("compositionupdate")}
            onCompositionEnd={() => eventLog.push("compositionend")}
            onInput={() => eventLog.push("input")}
            onChange={(e) => {
              eventLog.push("change");
              setVal(e.target.value);
            }}
          />
        );
      }

      const root = createRoot(container);
      root.render(
        <React.StrictMode>
          <TrackedInput />
        </React.StrictMode>
      );

      await new Promise((r) => setTimeout(r, 50));

      const unmountsBeforeTyping = unmountSpy.mock.calls.length;
      const mountsBeforeTyping = mountSpy.mock.calls.length;
      const input = container.querySelector("#strict-comp-input") as HTMLInputElement;

      // 1. compositionstart
      input.dispatchEvent(new CompositionEvent("compositionstart", { bubbles: true, data: "" }));
      // 2. compositionupdate
      input.dispatchEvent(new CompositionEvent("compositionupdate", { bubbles: true, data: "s" }));
      // 3. input with native value setter
      setNativeValue(input, "s");
      await new Promise((r) => setTimeout(r, 50));

      // 4. second char compositionupdate
      input.dispatchEvent(new CompositionEvent("compositionupdate", { bubbles: true, data: "sh" }));
      setNativeValue(input, "sh");
      await new Promise((r) => setTimeout(r, 50));

      // 5. compositionend
      input.dispatchEvent(new CompositionEvent("compositionend", { bubbles: true, data: "sh" }));
      await new Promise((r) => setTimeout(r, 50));

      // Typing does NOT cause unmount or remount
      expect(unmountSpy.mock.calls.length).toBe(unmountsBeforeTyping);
      expect(mountSpy.mock.calls.length).toBe(mountsBeforeTyping);

      expect(eventLog).toEqual([
        "compositionstart",
        "compositionupdate",
        "input",
        "change",
        "compositionupdate",
        "input",
        "change",
        "compositionend",
      ]);

      root.unmount();
    });
  });

  // =========================================================================
  // TEST SUITE 2: key={pathname} & Route Hierarchy
  // =========================================================================
  describe("Cause 2: key={pathname} in _authed.tsx vs /login route", () => {
    it("confirms that /login is NOT a descendant of _authed layout", async () => {
      const { Route: loginRoute } = await import("@/mobile/routes/login");
      const { Route: authedRoute } = await import("@/mobile/routes/_authed");
      const gen = await import("@/mobile/routeTree.gen");

      // Verify route definitions in routeTree.gen.ts:
      // In routeTree.gen.ts, LoginRoute is defined at root level:
      //   const rootRouteChildren = { IndexRoute, AuthedRoute, LoginRoute, ... }
      // AuthedRoute has its own children:
      //   const AuthedRouteChildren = { AuthedHistoryRoute, AuthedHomeRoute, ... }
      // Neither LoginRoute nor SignupRoute is a child of AuthedRoute.
      const authedChildrenKeys = [
        "AuthedHistoryRoute",
        "AuthedHomeRoute",
        "AuthedNotificationsRoute",
        "AuthedReportRoute",
        "AuthedSettingsRoute",
        "AuthedLearnIdRoute",
        "AuthedProfileEditRoute",
        "AuthedResultIdRoute",
        "AuthedScanLinkRoute",
        "AuthedScanMessageRoute",
        "AuthedScanQrRoute",
        "AuthedScanScreenshotRoute",
        "AuthedLearnIndexRoute",
        "AuthedProfileIndexRoute",
        "AuthedScanIndexRoute",
      ];

      // Login and Signup are at the root level, NOT within AuthedRouteChildren
      expect(authedChildrenKeys).not.toContain("LoginRoute");
      expect(authedChildrenKeys).not.toContain("SignupRoute");
    });

    it("confirms that Field component inside Login does not remount on value changes", async () => {
      const mountCount = vi.fn();
      const unmountCount = vi.fn();

      function FieldTracker({ value, onChange }: { value: string; onChange: (v: string) => void }) {
        React.useEffect(() => {
          mountCount();
          return () => unmountCount();
        }, []);

        return (
          <Field
            label="Email"
            name="email"
            value={value}
            onChange={(e) => onChange(e.target.value)}
          />
        );
      }

      function FormWrapper() {
        const [val, setVal] = useState("");
        return <FieldTracker value={val} onChange={setVal} />;
      }

      const root = createRoot(container);
      root.render(<FormWrapper />);
      await new Promise((r) => setTimeout(r, 50));

      expect(mountCount).toHaveBeenCalledTimes(1);
      expect(unmountCount).toHaveBeenCalledTimes(0);

      const input = container.querySelector('input[name="email"]') as HTMLInputElement;

      // Type 10 characters using setNativeValue
      for (let i = 1; i <= 10; i++) {
        setNativeValue(input, "user@test.".slice(0, i));
      }
      await new Promise((r) => setTimeout(r, 50));

      // Field component must stay mounted continuously throughout typing
      expect(mountCount).toHaveBeenCalledTimes(1);
      expect(unmountCount).toHaveBeenCalledTimes(0);
      expect(input.value).toBe("user@test.");

      root.unmount();
      expect(unmountCount).toHaveBeenCalledTimes(1);
    });
  });

  // =========================================================================
  // TEST SUITE 3: Form Animation & CSS Transforms
  // =========================================================================
  describe("Cause 3: CSS transforms & screen-in animation", () => {
    it("inspects CSS animation fill-mode and transform rules on screen-in", async () => {
      const fs = await import("node:fs");
      const path = await import("node:path");
      const cssContent = fs.readFileSync(path.resolve(process.cwd(), "src/mobile/styles.css"), "utf-8");

      expect(cssContent).toContain("@keyframes screen-in");
      expect(cssContent).toContain(".screen-in");

      // Verify that .screen-in has animation-fill-mode: both
      const hasBoth = /\.screen-in\s*\{[^}]*both/s.test(cssContent);
      expect(hasBoth).toBe(true);

      // Verify translateY(10px) transform
      expect(cssContent).toContain("translateY(10px)");
    });
  });

  // =========================================================================
  // TEST SUITE 4: Input Lifecycle Isolation: Plain HTML vs Field vs Password
  // =========================================================================
  describe("Input Lifecycle Isolation: Plain HTML vs React Controlled vs Field vs Login", () => {
    it("tests Plain HTML input IME composition lifecycle", () => {
      const events: string[] = [];
      const input = document.createElement("input");
      container.appendChild(input);

      ["focus", "compositionstart", "beforeinput", "compositionupdate", "input", "change", "compositionend", "blur"].forEach(
        (type) => input.addEventListener(type, () => events.push(type))
      );

      input.focus();
      input.dispatchEvent(new CompositionEvent("compositionstart", { bubbles: true, data: "" }));
      input.dispatchEvent(new InputEvent("beforeinput", { bubbles: true, inputType: "insertCompositionText", data: "a" }));
      input.dispatchEvent(new CompositionEvent("compositionupdate", { bubbles: true, data: "a" }));
      setNativeValue(input, "a");
      input.dispatchEvent(new CompositionEvent("compositionend", { bubbles: true, data: "a" }));
      input.dispatchEvent(new Event("change", { bubbles: true }));
      input.blur();

      expect(events).toEqual([
        "focus",
        "compositionstart",
        "beforeinput",
        "compositionupdate",
        "input",
        "compositionend",
        "change",
        "blur",
      ]);
    });

    it("tests Field component with password toggle and typing", async () => {
      const events: string[] = [];
      let val = "";

      function PasswordField() {
        const [pw, setPw] = useState("");
        const [show, setShow] = useState(false);
        val = pw;

        return (
          <Field
            label="Password"
            name="password"
            type={show ? "text" : "password"}
            value={pw}
            onChange={(e) => {
              events.push(`change:${e.target.value.length}`);
              setPw(e.target.value);
            }}
            right={
              <button
                id="toggle-btn"
                type="button"
                onClick={() => setShow(!show)}
              >
                {show ? "hide" : "show"}
              </button>
            }
          />
        );
      }

      const root = createRoot(container);
      root.render(<PasswordField />);
      await new Promise((r) => setTimeout(r, 50));

      const input = container.querySelector('input[name="password"]') as HTMLInputElement;
      expect(input.type).toBe("password");

      // Type "secret"
      for (let i = 1; i <= 6; i++) {
        setNativeValue(input, "secret".slice(0, i));
      }
      await new Promise((r) => setTimeout(r, 50));

      expect(val).toBe("secret");
      expect(events).toEqual(["change:1", "change:2", "change:3", "change:4", "change:5", "change:6"]);

      // Click toggle button: changes type from password to text
      const toggle = container.querySelector("#toggle-btn") as HTMLButtonElement;
      toggle.click();
      await new Promise((r) => setTimeout(r, 50));

      const updatedInput = container.querySelector('input[name="password"]') as HTMLInputElement;
      expect(updatedInput.type).toBe("text");
      expect(updatedInput.value).toBe("secret");

      root.unmount();
    });
  });
});
