import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Cron Generator - Free Online | CalcTools",
  description: "Build cron expressions visually or parse them to human-readable descriptions",
  alternates: { canonical: "https://icalctools.com/tools/cron-generator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
