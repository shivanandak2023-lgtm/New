import { Metadata } from "next";

export const metadata: Metadata = {
  title: "QR Code Scanner - Free Online | CalcTools",
  description: "Scan and read QR codes from images or camera — decode instantly in your browser",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/qr-code-scanner" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
