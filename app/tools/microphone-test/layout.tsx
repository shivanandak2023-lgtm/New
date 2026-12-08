import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Microphone Test - Free Online | CalcTools",
  description: "Test your microphone online — real-time volume meter, record audio, and check device info",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/microphone-test" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
