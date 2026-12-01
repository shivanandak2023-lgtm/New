import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Hourly to Salary Converter - Free Online | CalcTools",
  description: "Convert hourly wage to annual salary and vice versa",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
