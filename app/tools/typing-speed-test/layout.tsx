import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Typing Speed Test - Free Online | CalcTools",
  description: "Test your typing speed in WPM and accuracy with multiple difficulty levels",
  alternates: { canonical: "https://icalctools.com/tools/typing-speed-test" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
