import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Password Generator - Free Online | CalcTools",
  description: "Generate strong, secure random passwords",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/password-generator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
