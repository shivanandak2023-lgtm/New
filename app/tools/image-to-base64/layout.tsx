import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Image to Base64 - Free Online | CalcTools",
  description: "Convert images to Base64 strings and decode Base64 back to images",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/image-to-base64" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
