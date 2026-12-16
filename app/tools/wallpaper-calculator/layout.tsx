import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Wallpaper Calculator - Free Online | CalcTools",
  description: "Calculate rolls of wallpaper needed for your room",
  alternates: { canonical: "https://icalctools.com/tools/wallpaper-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
