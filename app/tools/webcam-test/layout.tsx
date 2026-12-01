import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Webcam Test - Free Online | CalcTools",
  description: "Test your webcam online — check resolution, FPS, take screenshots, and switch cameras",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
