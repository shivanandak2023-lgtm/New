import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Bitcoin / Crypto Converter - Free Online | CalcTools",
  description: "Convert BTC, ETH, SOL and 10 cryptos to USD, EUR, GBP, INR, JPY",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/bitcoin-converter" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
