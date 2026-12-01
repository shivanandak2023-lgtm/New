import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Alarm Clock - Free Online | CalcTools",
  description: "Set online alarms with snooze, dismiss, and multiple alarm support",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
