import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Emoji Picker - Free Online | CalcTools",
  description: "Browse 500+ emojis by category, search by name, click to copy with skin tone support",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/emoji-picker" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
