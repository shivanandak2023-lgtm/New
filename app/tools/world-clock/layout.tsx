import { Metadata } from "next";

export const metadata: Metadata = {
  title: "World Clock - Free Online | CalcTools",
  description: "Current time in 26+ major cities worldwide with search and favorites",
  alternates: { canonical: "https://icalctools.com/tools/world-clock" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
