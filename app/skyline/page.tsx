import { DayPage, dayMetadata } from "@/components/day-page";

export const metadata = dayMetadata("skyline");

export default function Page() {
  return <DayPage day="skyline" />;
}
