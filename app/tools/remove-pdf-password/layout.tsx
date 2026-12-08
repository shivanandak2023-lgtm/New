import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Remove PDF Password - Free Online | CalcTools",
  description: "Unlock password-protected PDF files by entering the password",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/remove-pdf-password" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
