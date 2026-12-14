import type { ThemePreset } from "../types/contract";

const THEME_STORAGE_KEY = "bozkir-sozlesme-theme-preset";
const LOW_RAM_STORAGE_KEY = "bozkir-sozlesme-low-ram";

export const THEME_PRESETS: readonly {
  id: ThemePreset;
  label: string;
  mode: "light" | "dark";
  swatchBg: string;
  swatchInk: string;
}[] = [
  {
    id: "bw-light",
    label: "Aydınlık",
    mode: "light",
    swatchBg: "#ffffff",
    swatchInk: "#000000",
  },
  {
    id: "bw-dark",
    label: "Koyu OLED",
    mode: "dark",
    swatchBg: "#000000",
    swatchInk: "#ffffff",
  },
  {
    id: "paper",
    label: "Sıcak Kâğıt",
    mode: "light",
    swatchBg: "#f7f4ec",
    swatchInk: "#171411",
  },
  {
    id: "midnight",
    label: "Gece Mürekkebi",
    mode: "dark",
    swatchBg: "#0b0f17",
    swatchInk: "#f1f5fb",
  },
];

export function getInitialThemePreset(): ThemePreset {
  if (typeof document !== "undefined") {
    const attr = document.documentElement.dataset.preset as ThemePreset | undefined;
    if (attr && THEME_PRESETS.some((p) => p.id === attr)) return attr;
  }
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY) as ThemePreset | null;
    if (saved && THEME_PRESETS.some((p) => p.id === saved)) return saved;
  } catch {
    // ignore
  }
  return "bw-light";
}

export function getInitialLowRamMode(): boolean {
  try {
    return localStorage.getItem(LOW_RAM_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

export function applyLowRamMode(enabled: boolean): void {
  const root = document.documentElement;
  if (enabled) {
    root.dataset.animations = "off";
    root.dataset.effects = "off";
  } else {
    delete root.dataset.animations;
    delete root.dataset.effects;
  }
  try {
    localStorage.setItem(LOW_RAM_STORAGE_KEY, enabled ? "1" : "0");
  } catch {
    // ignore
  }
}

function applyPresetImmediate(preset: ThemePreset): void {
  const meta = THEME_PRESETS.find((p) => p.id === preset) ?? THEME_PRESETS[0]!;
  const root = document.documentElement;
  root.dataset.preset = meta.id;
  root.dataset.theme = meta.mode;
  const cs = document.querySelector('meta[name="color-scheme"]');
  if (cs) cs.setAttribute("content", meta.mode);
  const tc = document.getElementById("theme-color-override");
  if (tc) tc.setAttribute("content", meta.swatchBg);
  try {
    localStorage.setItem(THEME_STORAGE_KEY, meta.id);
  } catch {
    // ignore
  }
}

/**
 * Applies theme preset with circular View Transitions reveal expanding
 * from the clicked trigger coordinates (x, y), respecting reduced motion
 * and Low-RAM mode.
 */
export function applyThemeWithTransition(
  preset: ThemePreset,
  origin?: { x: number; y: number }
): void {
  const prefersReduced =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const lowRam = document.documentElement.dataset.animations === "off";

  const docWithVT = document as Document & {
    startViewTransition?: (cb: () => void) => { finished: Promise<void> };
  };

  if (
    !prefersReduced &&
    !lowRam &&
    typeof docWithVT.startViewTransition === "function"
  ) {
    const x = origin?.x ?? window.innerWidth / 2;
    const y = origin?.y ?? 32;
    const maxR = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );
    const root = document.documentElement;
    root.style.setProperty("--vt-x", `${Math.round(x)}px`);
    root.style.setProperty("--vt-y", `${Math.round(y)}px`);
    root.style.setProperty("--vt-r", `${Math.ceil(maxR)}px`);

    try {
      docWithVT.startViewTransition(() => {
        applyPresetImmediate(preset);
      });
      return;
    } catch {
      // Fallback to instant suppressed swap below
    }
  }

  // Suppress CSS transitions during swap to avoid color smearing
  const root = document.documentElement;
  root.setAttribute("data-theme-switching", "");
  applyPresetImmediate(preset);
  void root.offsetHeight;
  requestAnimationFrame(() => {
    root.removeAttribute("data-theme-switching");
  });
}
