import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Kg to Lbs Converter - Free Online | CalcTools",
  description: "Convert kilograms to pounds and pounds to kilograms",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
