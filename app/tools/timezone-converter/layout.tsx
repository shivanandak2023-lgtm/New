import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Time Zone Converter - Free Online | CalcTools",
  description: "Convert time between different time zones worldwide",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
