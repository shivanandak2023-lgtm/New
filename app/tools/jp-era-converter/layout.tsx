import { Metadata } from "next";

export const metadata: Metadata = {
  title: "和暦西暦変換ツール — 令和・平成・昭和・大正 | CalcTools",
  description: "和暦と西暦を簡単に相互変換。令和・平成・昭和・大正・明治に対応。年齢計算や早見表も搭載した無料オンラインツール。",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/jp-era-converter" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
