import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Regex Tester - Free Online | CalcTools",
  description: "Test regular expressions with real-time highlighting and match groups",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/regex-tester" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
