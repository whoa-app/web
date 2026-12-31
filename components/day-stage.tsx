"use client";

import { useRouter } from "next/navigation";
import { useCallback, useSyncExternalStore } from "react";
import { Demo, useRoomy, type Preview } from "@/components/try-day";

const never = () => () => {};

/** One day by itself: straight into it on a phone, beside a few words where there's room. */
export function DayStage({ day, children }: { day: Preview; children: React.ReactNode }) {
  const router = useRouter();
  const roomy = useRoomy();
  // which of the two it is, is only known in the browser
  const ready = useSyncExternalStore(never, () => true, () => false);
  const close = useCallback(() => router.push("/"), [router]);

  return (
    <main className="day">
      <div className="wrap try">
        <div className="try-words day-words">{children}</div>
        <div className="phone">
          <div className="phone-screen">{ready && roomy && <Demo day={day.id} active />}</div>
        </div>
      </div>
      <div className="day-full">{ready && !roomy && <Demo day={day.id} active onClose={close} />}</div>
    </main>
  );
}
