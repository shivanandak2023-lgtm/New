import { Metadata } from "next";

export const metadata: Metadata = {
  title: "German Child Maintenance Calculator - Free Online | CalcTools",
  description: "Unterhaltsrechner — calculate Kindesunterhalt based on the Düsseldorfer Tabelle 2024",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/german-child-maintenance" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
