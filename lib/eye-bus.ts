import type { EyeEngine } from "./eye-engine";

/** The one running eye, so other parts of the page can send a wave through it. */
export const eyeBus: { current: EyeEngine | null; played: boolean } = { current: null, played: false };
