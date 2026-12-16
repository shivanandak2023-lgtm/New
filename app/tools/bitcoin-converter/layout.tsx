import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Bitcoin / Crypto Converter - Free Online | CalcTools",
  description: "Convert BTC, ETH, SOL and 10 cryptos to USD, EUR, GBP, INR, JPY",
  alternates: { canonical: "https://icalctools.com/tools/bitcoin-converter" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
