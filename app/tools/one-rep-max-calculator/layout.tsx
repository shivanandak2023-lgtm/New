import { Metadata } from "next";

export const metadata: Metadata = {
  title: "One Rep Max Calculator (1RM) - Free Online | CalcTools",
  description: "Calculate your one rep max (1RM) for bench press, squat, deadlift using 7 proven formulas. Free 1RM calculator with percentage charts and strength standards.",
  alternates: { canonical: "https://icalctools.com/tools/one-rep-max-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
