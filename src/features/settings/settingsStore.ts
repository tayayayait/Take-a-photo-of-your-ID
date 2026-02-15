import { useEffect, useState } from "react";

export interface CaptureSettings {
  autoCaptureEnabled: boolean;
  shutterSoundEnabled: boolean;
  glareOverlayEnabled: boolean;
}

const STORAGE_KEY = "capture_settings_v1";

const DEFAULT_SETTINGS: CaptureSettings = {
  autoCaptureEnabled: true,
  shutterSoundEnabled: true,
  glareOverlayEnabled: true,
};

const SETTINGS_CHANGED_EVENT = "capture-settings-changed";

const emitSettingsChanged = () => {
  window.dispatchEvent(new CustomEvent(SETTINGS_CHANGED_EVENT));
};

export const getCaptureSettings = (): CaptureSettings => {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return DEFAULT_SETTINGS;
    }

    const parsed = JSON.parse(raw) as Partial<CaptureSettings>;
    return {
      autoCaptureEnabled: parsed.autoCaptureEnabled ?? DEFAULT_SETTINGS.autoCaptureEnabled,
      shutterSoundEnabled: parsed.shutterSoundEnabled ?? DEFAULT_SETTINGS.shutterSoundEnabled,
      glareOverlayEnabled: parsed.glareOverlayEnabled ?? DEFAULT_SETTINGS.glareOverlayEnabled,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
};

export const setCaptureSettings = (next: Partial<CaptureSettings>): CaptureSettings => {
  const merged = { ...getCaptureSettings(), ...next };
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
  emitSettingsChanged();
  return merged;
};

export const resetCaptureSettings = () => {
  window.localStorage.removeItem(STORAGE_KEY);
  emitSettingsChanged();
};

export const useCaptureSettings = () => {
  const [settings, setSettings] = useState<CaptureSettings>(() => getCaptureSettings());

  useEffect(() => {
    const refresh = () => {
      setSettings(getCaptureSettings());
    };

    const onStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY) {
        refresh();
      }
    };

    window.addEventListener(SETTINGS_CHANGED_EVENT, refresh);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener(SETTINGS_CHANGED_EVENT, refresh);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  const updateSettings = (patch: Partial<CaptureSettings>) => {
    const next = setCaptureSettings(patch);
    setSettings(next);
  };

  return { settings, updateSettings };
};

export const captureSettingsDefaults = DEFAULT_SETTINGS;
