import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Feet to Meters Converter - Free Online | CalcTools",
  description: "Convert feet to meters and meters to feet with inches support",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/feet-to-meters" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
