import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Ping Test - Free Online | CalcTools",
  description: "Measure HTTP response time with min, avg, max stats and visual chart",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/ping-test" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
