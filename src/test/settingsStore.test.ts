import { beforeEach, describe, expect, it } from "vitest";

import { captureSettingsDefaults, getCaptureSettings, resetCaptureSettings, setCaptureSettings } from "@/features/settings/settingsStore";

describe("settingsStore", () => {
  beforeEach(() => {
    window.localStorage.clear();
    resetCaptureSettings();
  });

  it("returns defaults when storage is empty", () => {
    expect(getCaptureSettings()).toEqual(captureSettingsDefaults);
  });

  it("persists partial updates", () => {
    setCaptureSettings({ autoCaptureEnabled: false });
    const settings = getCaptureSettings();
    expect(settings.autoCaptureEnabled).toBe(false);
    expect(settings.shutterSoundEnabled).toBe(captureSettingsDefaults.shutterSoundEnabled);
  });
});
