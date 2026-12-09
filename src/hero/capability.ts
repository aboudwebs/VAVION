import type { RenderTier } from "./renderer";

/** "off" keeps the still image; "lite" is the phone-friendly 3D scene. */
export type HeroTier = "off" | RenderTier;

type NavigatorWithHints = Navigator & {
  deviceMemory?: number; // GB, Chromium only
  connection?: { saveData?: boolean };
};

/**
 * Decide which version of the hero to show, before downloading any 3D code.
 *  - off:  reduced-motion, data-saver, or a clearly weak device -> still image
 *  - lite: phones / tablets / modest laptops -> lower resolution, 30 fps
 *  - full: desktops with enough memory and cores
 * The renderer also watches its own frame rate and falls back by itself.
 */
export function getHeroTier(): HeroTier {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return "off";

  const nav = navigator as NavigatorWithHints;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return "off";
  if (nav.connection?.saveData) return "off";

  const memory = nav.deviceMemory;
  const cores = nav.hardwareConcurrency || 4;
  if ((memory !== undefined && memory <= 2) || cores <= 2) return "off";

  const touch = window.matchMedia("(pointer: coarse)").matches;
  const narrow = window.innerWidth <= 820;
  if (touch || narrow || (memory !== undefined && memory <= 4) || cores <= 4) return "lite";
  return "full";
}
