import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Celsius to Fahrenheit - Free Online | CalcTools",
  description: "Convert Celsius to Fahrenheit and Fahrenheit to Celsius instantly",
  alternates: { canonical: "https://icalctools.com/tools/celsius-to-fahrenheit" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
