"use client";

import { useState } from "react";
import { SITE_NAME, SITE_URL } from "@/lib/constants";

const META = {
  title: "UK VAT Calculator 2024-25",
  description:
    "Free UK VAT calculator. Add or remove VAT at 20%, 5%, or 0% rates. Calculate net, VAT amount, and gross with flat rate scheme support for small businesses.",
  keywords:
    "VAT calculator UK, add VAT, remove VAT, VAT calculator 20%, UK VAT calculator, VAT inclusive calculator, VAT exclusive calculator, flat rate VAT scheme",
};

interface VATResult {
  net: number;
  vatAmount: number;
  gross: number;
  vatRate: number;
  mode: string;
}

interface FlatRateResult {
  grossIncome: number;
  flatRate: number;
  vatToPayHMRC: number;
  vatKept: number;
}

const FLAT_RATES: { sector: string; rate: number }[] = [
  { sector: "Accountancy or book-keeping", rate: 14.5 },
  { sector: "Advertising", rate: 11 },
  { sector: "Computer and IT consultancy", rate: 14.5 },
  { sector: "Estate agency or property management", rate: 12 },
  { sector: "Hairdressing or beauty treatment", rate: 13 },
  { sector: "Hotel or accommodation", rate: 10.5 },
  { sector: "Journalist or public relations", rate: 12 },
  { sector: "Management consultancy", rate: 14 },
  { sector: "Photography", rate: 11 },
  { sector: "Pub or restaurant", rate: 12.5 },
  { sector: "Retail (food)", rate: 4 },
  { sector: "Retail (not food)", rate: 7.5 },
  { sector: "Transport or storage", rate: 10 },
  { sector: "Any other activity", rate: 12 },
];

export default function UKVATCalculatorPage() {
  const [amount, setAmount] = useState<string>("1000");
  const [vatRate, setVatRate] = useState<string>("20");
  const [mode, setMode] = useState<string>("add");
  const [result, setResult] = useState<VATResult | null>(null);

  const [flatGross, setFlatGross] = useState<string>("50000");
  const [flatSector, setFlatSector] = useState<number>(0);
  const [flatResult, setFlatResult] = useState<FlatRateResult | null>(null);

  function calculate() {
    const amt = parseFloat(amount) || 0;
    const rate = parseFloat(vatRate) || 0;
    if (amt <= 0) return;

    let net: number, vatAmount: number, gross: number;
    if (mode === "add") {
      net = amt;
      vatAmount = amt * (rate / 100);
      gross = amt + vatAmount;
    } else {
      gross = amt;
      net = amt / (1 + rate / 100);
      vatAmount = gross - net;
    }

    setResult({ net, vatAmount, gross, vatRate: rate, mode });
  }

  function calculateFlatRate() {
    const gross = parseFloat(flatGross) || 0;
    if (gross <= 0) return;
    const flatRate = FLAT_RATES[flatSector].rate;
    const vatToPayHMRC = gross * (flatRate / 100);
    const vatCollected = gross - gross / 1.2;
    const vatKept = vatCollected - vatToPayHMRC;
    setFlatResult({ grossIncome: gross, flatRate, vatToPayHMRC, vatKept });
  }

  const fmtExact = (n: number) =>
    new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP", minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n);

  return (
    <>
      <title>{META.title} | {SITE_NAME}</title>
      <meta name="description" content={META.description} />
      <meta name="keywords" content={META.keywords} />
      <link rel="canonical" href={`${SITE_URL}/tools/uk-vat-calculator`} />
      <meta property="og:title" content={META.title} />
      <meta property="og:description" content={META.description} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={`/tools/uk-vat-calculator`} />
      <meta name="twitter:card" content="summary" />
      <meta name="twitter:title" content={META.title} />
      <meta name="twitter:description" content={META.description} />

      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-6">
          <a href="/" className="text-sm text-[var(--primary)] hover:underline">&larr; All Tools</a>
        </div>

        <h1 className="text-3xl font-extrabold mb-2">UK VAT Calculator</h1>
        <p className="text-[var(--muted)] mb-8">
          Add or remove VAT at standard (20%), reduced (5%), or zero (0%) rates. Includes a flat rate scheme calculator for small businesses.
        </p>

        <div className="ad-placeholder mb-8">Advertisement</div>

        <div className="tool-card mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium mb-1">Amount (&pound;)</label>
              <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} className="input-field" placeholder="e.g., 1000" min="0" step="0.01" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">VAT Rate</label>
              <select value={vatRate} onChange={(e) => setVatRate(e.target.value)} className="input-field">
                <option value="20">20% (Standard)</option>
                <option value="5">5% (Reduced)</option>
                <option value="0">0% (Zero-Rated)</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Mode</label>
              <select value={mode} onChange={(e) => setMode(e.target.value)} className="input-field">
                <option value="add">Add VAT (Net &rarr; Gross)</option>
                <option value="remove">Remove VAT (Gross &rarr; Net)</option>
              </select>
            </div>
          </div>
          <button onClick={calculate} className="btn-primary mt-6">Calculate VAT</button>
        </div>

        {result && (
          <div className="mb-8">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
              <div className="result-card text-center">
                <p className="text-sm text-[var(--muted)] mb-1">Net (Excl. VAT)</p>
                <p className="text-2xl font-bold text-[var(--primary)]">{fmtExact(result.net)}</p>
              </div>
              <div className="result-card text-center" style={{ background: "#fef3c7", borderColor: "#fde68a" }}>
                <p className="text-sm text-[var(--muted)] mb-1">VAT ({result.vatRate}%)</p>
                <p className="text-2xl font-bold text-amber-700">{fmtExact(result.vatAmount)}</p>
              </div>
              <div className="result-card text-center" style={{ background: "#f0fdf4", borderColor: "#bbf7d0" }}>
                <p className="text-sm text-[var(--muted)] mb-1">Gross (Incl. VAT)</p>
                <p className="text-2xl font-bold text-green-700">{fmtExact(result.gross)}</p>
              </div>
            </div>

            <div className="tool-card mb-6">
              <h2 className="text-lg font-bold mb-4">VAT at All Rates</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="bg-[var(--muted-bg)]">
                      <th className="border border-[var(--card-border)] px-3 py-2 text-left">Rate</th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-right">Net</th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-right">VAT</th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-right">Gross</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[20, 5, 0].map((r) => {
                      const baseNet = result.mode === "add" ? result.net : result.gross / (1 + r / 100);
                      const v = baseNet * (r / 100);
                      return (
                        <tr key={r} className={r === result.vatRate ? "bg-blue-50 font-semibold" : "hover:bg-[var(--muted-bg)]"}>
                          <td className="border border-[var(--card-border)] px-3 py-2">{r}%{r === 20 ? " (Standard)" : r === 5 ? " (Reduced)" : " (Zero)"}</td>
                          <td className="border border-[var(--card-border)] px-3 py-2 text-right">{fmtExact(baseNet)}</td>
                          <td className="border border-[var(--card-border)] px-3 py-2 text-right">{fmtExact(v)}</td>
                          <td className="border border-[var(--card-border)] px-3 py-2 text-right">{fmtExact(baseNet + v)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        <div className="tool-card mb-8">
          <h2 className="text-lg font-bold mb-4">Flat Rate Scheme Calculator</h2>
          <p className="text-sm text-[var(--muted)] mb-4">
            For small businesses with VAT-taxable turnover under &pound;150,000. You pay a fixed percentage of gross income to HMRC instead of calculating VAT on every transaction.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium mb-1">VAT-Inclusive Turnover (&pound;)</label>
              <input type="number" value={flatGross} onChange={(e) => setFlatGross(e.target.value)} className="input-field" placeholder="e.g., 50000" min="0" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Business Sector</label>
              <select value={flatSector} onChange={(e) => setFlatSector(parseInt(e.target.value))} className="input-field">
                {FLAT_RATES.map((fr, i) => (
                  <option key={i} value={i}>{fr.sector} ({fr.rate}%)</option>
                ))}
              </select>
            </div>
          </div>
          <button onClick={calculateFlatRate} className="btn-primary mt-6">Calculate Flat Rate</button>
          {flatResult && (
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="result-card text-center">
                <p className="text-sm text-[var(--muted)] mb-1">VAT to Pay HMRC</p>
                <p className="text-xl font-bold text-red-600">{fmtExact(flatResult.vatToPayHMRC)}</p>
              </div>
              <div className="result-card text-center">
                <p className="text-sm text-[var(--muted)] mb-1">VAT Collected (20%)</p>
                <p className="text-xl font-bold">{fmtExact(flatResult.grossIncome - flatResult.grossIncome / 1.2)}</p>
              </div>
              <div className="result-card text-center" style={{ background: "#f0fdf4", borderColor: "#bbf7d0" }}>
                <p className="text-sm text-[var(--muted)] mb-1">VAT Saving</p>
                <p className="text-xl font-bold text-green-700">{fmtExact(Math.max(0, flatResult.vatKept))}</p>
              </div>
            </div>
          )}
        </div>

        <div className="ad-placeholder mb-8">Advertisement</div>

        <div className="seo-content tool-card">
          <h2>How Does UK VAT Work?</h2>
          <p>
            Value Added Tax (VAT) is a consumption tax charged on most goods and services sold in the UK. The standard UK VAT rate is 20%, which applies to most products and services. Some items have a reduced rate of 5%, including domestic energy and children&apos;s car seats. Zero-rated goods (0%) include most food, children&apos;s clothing, and books. This VAT calculator UK tool helps you quickly add or remove VAT from any amount at any of these rates.
          </p>

          <h2>How to Add VAT to a Price</h2>
          <p>
            To add VAT to a net price, multiply by 1.20 for the standard 20% rate. For example, an item costing &pound;100 excluding VAT would cost &pound;120 including VAT. The VAT amount is &pound;20. For the reduced 5% rate, multiply by 1.05. This add VAT calculator does the maths instantly, showing you the net amount, VAT amount, and gross total. Businesses must display VAT-inclusive prices to consumers, while B2B invoices typically show net and VAT separately.
          </p>

          <h2>How to Remove VAT from a Price</h2>
          <p>
            To remove VAT from a gross price, divide by 1.20 for the standard rate. For example, if an item costs &pound;120 including VAT, the net price is &pound;100 (&pound;120 / 1.20) and the VAT is &pound;20. A common mistake is to simply subtract 20%, which gives the wrong answer (&pound;96 instead of &pound;100). This remove VAT calculator handles the correct formula automatically, ensuring accurate results every time for VAT returns and accounting.
          </p>

          <h2>VAT Flat Rate Scheme for Small Businesses</h2>
          <p>
            The VAT Flat Rate Scheme lets small businesses (VAT-taxable turnover under &pound;150,000) pay a fixed percentage of their VAT-inclusive turnover to HMRC, rather than calculating VAT on each individual sale and purchase. The percentage depends on your business sector and ranges from 4% (retail food) to 14.5% (accountancy). First-year businesses get a 1% discount. The scheme simplifies VAT accounting and can save money if your business has low input VAT costs.
          </p>

          <h2>When to Register for VAT</h2>
          <p>
            UK businesses must register for VAT when their taxable turnover exceeds &pound;90,000 in any 12-month rolling period (the 2024-25 threshold). You can also register voluntarily below this threshold, which allows you to reclaim VAT on purchases. After registration, you must charge VAT on your sales, file quarterly VAT returns, and pay the difference between VAT collected and VAT paid to HMRC. Use this VAT calculator 20% tool to check VAT amounts on your invoices and ensure your returns are accurate.
          </p>

          <h2>VAT on Digital Services</h2>
          <p>
            Digital services sold to UK consumers are subject to UK VAT at 20%, regardless of where the seller is based. This includes software, e-books, streaming services, and online courses. If you sell digital products to UK customers from abroad, you may need to register for UK VAT. For B2B sales, the reverse charge mechanism may apply, where the buyer accounts for the VAT instead. Understanding these rules is essential for online businesses operating in or selling to the UK market.
          </p>
        </div>
      </div>

      <script
        type="application/ld+json"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebApplication",
            name: "UK VAT Calculator",
            description: META.description,
            url: `${SITE_URL}/tools/uk-vat-calculator`,
            applicationCategory: "FinanceApplication",
            operatingSystem: "Any",
            offers: { "@type": "Offer", price: "0", priceCurrency: "GBP" },
          }),
        }}
      />
    </>
  );
}
