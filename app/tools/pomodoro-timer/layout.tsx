import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Pomodoro Timer - Free Online | CalcTools",
  description: "Focus timer with customizable work and break sessions",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/pomodoro-timer" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
