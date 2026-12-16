import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Calendar - Free Online | CalcTools",
  description: "Monthly calendar with week numbers, date info, and mini 3-month view",
  alternates: { canonical: "https://icalctools.com/tools/calendar" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
