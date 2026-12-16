import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Background Remover - Free Online | CalcTools",
  description: "Remove image backgrounds using threshold-based color detection",
  alternates: { canonical: "https://icalctools.com/tools/background-remover" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
