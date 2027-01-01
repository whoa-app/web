import type { Day } from "@/components/demo/day";
import { illusions } from "@/components/demo/days/illusions";
import { music } from "@/components/demo/days/music";
import { ocean } from "@/components/demo/days/ocean";
import { skyline } from "@/components/demo/days/skyline";
import { space } from "@/components/demo/days/space";

/** To add a day: write its file with its date, put its media in `public/`, give it a page in `app/`, and list it here. */
export const days: Record<string, Day> = { music, ocean, illusions, space, skyline };

/** Enough to show a day without loading what's in it. */
export type Preview = Pick<Day, "id" | "date" | "theme" | "cover">;
export const previews: Preview[] = Object.values(days).map(({ id, date, theme, cover }) => ({ id, date, theme, cover }));
