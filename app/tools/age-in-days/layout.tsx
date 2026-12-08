import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Age in Days - Free Online | CalcTools",
  description: "Calculate your age in days, hours, minutes with zodiac signs and fun facts",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/age-in-days" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
