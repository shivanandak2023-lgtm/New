import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Pomodoro Timer - Free Online | CalcTools",
  description: "Focus timer with customizable work and break sessions",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
