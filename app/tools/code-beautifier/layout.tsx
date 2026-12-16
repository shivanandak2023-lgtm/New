import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Code Beautifier - Free Online | CalcTools",
  description: "Format and beautify JSON, HTML, CSS, JavaScript, SQL, and XML code",
  alternates: { canonical: "https://icalctools.com/tools/code-beautifier" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
