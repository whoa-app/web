import type { EyeEngine } from "./eye-engine";

let settle = () => {};

/** The one running eye, so other parts of the page can send a wave through it. */
export const eyeBus: { current: EyeEngine | null; played: boolean } = { current: null, played: false };

/** The eye's own photos have arrived or failed, so the network is free for the rest of the page. */
export const eyeLoaded = new Promise<void>((resolve) => (settle = resolve));
export const markEyeLoaded = () => settle();
