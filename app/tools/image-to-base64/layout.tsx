import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Image to Base64 - Free Online | CalcTools",
  description: "Convert images to Base64 strings and decode Base64 back to images",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
