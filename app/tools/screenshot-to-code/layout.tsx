import { Metadata } from "next";

export const metadata: Metadata = {
  title: "HTML Preview - Free Online | CalcTools",
  description: "Write HTML and CSS with live preview — includes starter templates",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/screenshot-to-code" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
