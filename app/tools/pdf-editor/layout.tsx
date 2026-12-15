import { Metadata } from "next";

export const metadata: Metadata = {
  title: "PDF Editor - Edit PDFs Online Free | CalcTools",
  description: "Free online PDF editor. Add text, images, shapes, signatures, and annotations to any PDF. No signup, no upload to server — everything runs in your browser.",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/pdf-editor" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
