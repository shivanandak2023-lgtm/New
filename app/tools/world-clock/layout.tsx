import { Metadata } from "next";

export const metadata: Metadata = {
  title: "World Clock - Free Online | CalcTools",
  description: "Current time in 26+ major cities worldwide with search and favorites",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/world-clock" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
