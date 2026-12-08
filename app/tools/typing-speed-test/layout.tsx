import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Typing Speed Test - Free Online | CalcTools",
  description: "Test your typing speed in WPM and accuracy with multiple difficulty levels",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/typing-speed-test" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
