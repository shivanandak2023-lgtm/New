import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Wallpaper Calculator - Free Online | CalcTools",
  description: "Calculate rolls of wallpaper needed for your room",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
