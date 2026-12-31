import { DayPage, dayMetadata } from "@/components/day-page";

export const metadata = dayMetadata("space");

export default function Page() {
  return <DayPage day="space" />;
}
