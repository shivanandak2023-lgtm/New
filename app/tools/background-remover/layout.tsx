import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Background Remover - Free Online | CalcTools",
  description: "Remove image backgrounds using threshold-based color detection",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
