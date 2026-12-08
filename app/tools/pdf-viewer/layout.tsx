import { Metadata } from "next";

export const metadata: Metadata = {
  title: "PDF Viewer - Free Online | CalcTools",
  description: "Upload and view PDF files in your browser with zoom, fullscreen, and download",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/pdf-viewer" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
