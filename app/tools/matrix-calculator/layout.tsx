import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Matrix Calculator - Free Online | CalcTools",
  description: "Add, subtract, multiply matrices and find determinant, transpose, and inverse",
  alternates: { canonical: "https://icalctools.com/tools/matrix-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
