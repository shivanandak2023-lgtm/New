import { Metadata } from "next";

export const metadata: Metadata = {
  title: "PDF Compressor - Free Online | CalcTools",
  description: "Reduce PDF file size by removing unnecessary data and optimizing",
  alternates: { canonical: "https://icalctools.com/tools/pdf-compress" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
