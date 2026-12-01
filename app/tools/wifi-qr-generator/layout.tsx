import { Metadata } from "next";

export const metadata: Metadata = {
  title: "WiFi QR Code Generator - Free Online | CalcTools",
  description: "Generate a QR code to share your WiFi network with guests instantly",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
