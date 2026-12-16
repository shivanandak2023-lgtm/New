import { Metadata } from "next";

export const metadata: Metadata = {
  title: "PDF Split - Free Online | CalcTools",
  description: "Split PDF into individual pages or extract specific page ranges",
  alternates: { canonical: "https://icalctools.com/tools/pdf-split" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
