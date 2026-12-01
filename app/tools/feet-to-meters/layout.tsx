import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Feet to Meters Converter - Free Online | CalcTools",
  description: "Convert feet to meters and meters to feet with inches support",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
