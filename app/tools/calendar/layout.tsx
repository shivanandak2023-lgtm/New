import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Calendar - Free Online | CalcTools",
  description: "Monthly calendar with week numbers, date info, and mini 3-month view",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/calendar" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
