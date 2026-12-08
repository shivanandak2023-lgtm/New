import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Paragraph Writer - Free Online | CalcTools",
  description: "Generate well-structured paragraphs on any topic with customizable tone and length",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/paragraph-writer" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
