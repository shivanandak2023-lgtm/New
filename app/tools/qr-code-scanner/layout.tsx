import { Metadata } from "next";

export const metadata: Metadata = {
  title: "QR Code Scanner - Free Online | CalcTools",
  description: "Scan and read QR codes from images or camera — decode instantly in your browser",
  alternates: { canonical: "https://icalctools.com/tools/qr-code-scanner" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
