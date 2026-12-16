import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Online Clipboard — Copy Paste Text & Share Files Between Devices Free | CalcTools",
  description: "Free online clipboard to copy paste and share text, PDFs, images between devices with a 4-digit code. No signup, no app needed. Works on phone, laptop, tablet instantly.",
  alternates: { canonical: "https://icalctools.com/tools/clipboard-share" },
  keywords: "online clipboard, copy paste online, share text between devices, online text share, share pdf between devices, clipboard share, copy paste tool, send text to another device, online copy paste, text sharing tool, file sharing no signup, cross device clipboard, paste text online, share clipboard between phone and laptop",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
