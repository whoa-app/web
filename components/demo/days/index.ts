import type { Day } from "@/components/demo/day";
import { skyline } from "@/components/demo/days/skyline";
import { space } from "@/components/demo/days/space";

/** To add a day: write its file, put its media in `public/`, and list it here. */
export const days: Record<string, Day> = { space, skyline };

/** The day on the homepage. */
export const TODAY = "space";
