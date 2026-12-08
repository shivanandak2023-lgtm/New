import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Business Card Generator - Free Online | CalcTools",
  description: "Design professional business cards with customizable layouts and colors",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/business-card-generator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
