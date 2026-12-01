import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Matrix Calculator - Free Online | CalcTools",
  description: "Add, subtract, multiply matrices and find determinant, transpose, and inverse",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
