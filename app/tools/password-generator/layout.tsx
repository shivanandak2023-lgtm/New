import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Password Generator - Free Online | CalcTools",
  description: "Generate strong, secure random passwords",
  alternates: { canonical: "https://icalctools.com/tools/password-generator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
