import { Metadata } from "next";

export const metadata: Metadata = {
  title: "PDF to CSV - Free Online | CalcTools",
  description: "Extract tabular data from PDF files and download as CSV",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
