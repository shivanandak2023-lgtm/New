import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Cooking Converter - Free Online | CalcTools",
  description: "Convert cups, tablespoons, teaspoons, ml, oz, and more for cooking",
  alternates: { canonical: "https://icalctools.com/tools/cooking-converter" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
