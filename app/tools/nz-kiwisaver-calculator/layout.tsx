import { Metadata } from "next";

export const metadata: Metadata = {
  title: "KiwiSaver Calculator - Free Online | CalcTools",
  description: "Project your NZ KiwiSaver balance at 65 with contributions and investment returns",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/nz-kiwisaver-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
