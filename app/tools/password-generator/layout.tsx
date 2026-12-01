import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Password Generator - Free Online | CalcTools",
  description: "Generate strong, secure random passwords",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
