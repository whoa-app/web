import { DayPage, dayMetadata } from "@/components/day-page";

export const metadata = dayMetadata("music");

export default function Page() {
  return <DayPage day="music" />;
}
