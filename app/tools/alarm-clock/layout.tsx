import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Alarm Clock - Free Online | CalcTools",
  description: "Set online alarms with snooze, dismiss, and multiple alarm support",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/alarm-clock" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
