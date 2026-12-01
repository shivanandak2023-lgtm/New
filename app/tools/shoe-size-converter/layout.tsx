import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Shoe Size Converter - Free Online | CalcTools",
  description: "Convert shoe sizes between US, UK, EU, and CM systems",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
