import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Remove PDF Password - Free Online | CalcTools",
  description: "Unlock password-protected PDF files by entering the password",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
