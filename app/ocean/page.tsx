import { DayPage, dayMetadata } from "@/components/day-page";

export const metadata = dayMetadata("ocean");

export default function Page() {
  return <DayPage day="ocean" />;
}
