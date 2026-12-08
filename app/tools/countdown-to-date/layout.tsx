import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Countdown to Date - Free Online | CalcTools",
  description: "Live countdown timer to any date with presets for New Year, Christmas, and more",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/countdown-to-date" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
