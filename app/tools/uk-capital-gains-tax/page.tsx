"use client";

import { useState } from "react";
import { SITE_NAME, SITE_URL } from "@/lib/constants";

const META = {
  title: "UK Capital Gains Tax Calculator 2024-25",
  description:
    "Free UK capital gains tax calculator for 2024-25. Calculate CGT on property and other assets with £3,000 annual exempt amount and correct tax rates.",
  keywords:
    "capital gains tax calculator UK, CGT calculator, how much CGT do I pay, capital gains tax rates UK, CGT on property, annual exempt amount, capital gains allowance",
};

interface CGTResult {
  salePrice: number;
  purchasePrice: number;
  costs: number;
  totalGain: number;
  annualExempt: number;
  taxableGain: number;
  cgtBasicRate: number;
  cgtHigherRate: number;
  totalCGT: number;
  effectiveRate: number;
  assetType: string;
  basicRateUsed: number;
  higherRateUsed: number;
}

export default function UKCapitalGainsTaxPage() {
  const [salePrice, setSalePrice] = useState<string>("350000");
  const [purchasePrice, setPurchasePrice] = useState<string>("250000");
  const [costs, setCosts] = useState<string>("5000");
  const [assetType, setAssetType] = useState<string>("property");
  const [annualIncome, setAnnualIncome] = useState<string>("45000");
  const [result, setResult] = useState<CGTResult | null>(null);

  function calculate() {
    const sale = parseFloat(salePrice) || 0;
    const purchase = parseFloat(purchasePrice) || 0;
    const cost = parseFloat(costs) || 0;
    const income = parseFloat(annualIncome) || 0;

    if (sale <= 0 || purchase <= 0) return;

    const totalGain = sale - purchase - cost;
    const annualExempt = 3000;
    const taxableGain = Math.max(0, totalGain - annualExempt);

    // Tax rates depend on asset type and income level
    const basicRateProperty = 0.18;
    const higherRateProperty = 0.24;
    const basicRateOther = 0.10;
    const higherRateOther = 0.20;

    const basicRate = assetType === "property" ? basicRateProperty : basicRateOther;
    const higherRate = assetType === "property" ? higherRateProperty : higherRateOther;

    // Work out remaining basic rate band after income
    const personalAllowance = income > 100000 ? Math.max(0, 12570 - (income - 100000) / 2) : 12570;
    const taxableIncome = Math.max(0, income - personalAllowance);
    const basicBandRemaining = Math.max(0, 37700 - taxableIncome);

    let gainRemaining = taxableGain;
    let cgtBasicRate = 0;
    let cgtHigherRate = 0;
    let basicRateUsed = 0;
    let higherRateUsed = 0;

    if (gainRemaining > 0 && basicBandRemaining > 0) {
      basicRateUsed = Math.min(gainRemaining, basicBandRemaining);
      cgtBasicRate = basicRateUsed * basicRate;
      gainRemaining -= basicRateUsed;
    }

    if (gainRemaining > 0) {
      higherRateUsed = gainRemaining;
      cgtHigherRate = higherRateUsed * higherRate;
    }

    const totalCGT = cgtBasicRate + cgtHigherRate;
    const effectiveRate = taxableGain > 0 ? (totalCGT / taxableGain) * 100 : 0;

    setResult({
      salePrice: sale,
      purchasePrice: purchase,
      costs: cost,
      totalGain,
      annualExempt,
      taxableGain,
      cgtBasicRate,
      cgtHigherRate,
      totalCGT,
      effectiveRate,
      assetType,
      basicRateUsed,
      higherRateUsed,
    });
  }

  const fmt = (n: number) =>
    new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP", minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(n);
  const fmtExact = (n: number) =>
    new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP", minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n);

  return (
    <>
      <title>{META.title} | {SITE_NAME}</title>
      <meta name="description" content={META.description} />
      <meta name="keywords" content={META.keywords} />
      <link rel="canonical" href={`${SITE_URL}/tools/uk-capital-gains-tax`} />
      <meta property="og:title" content={META.title} />
      <meta property="og:description" content={META.description} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={`/tools/uk-capital-gains-tax`} />
      <meta name="twitter:card" content="summary" />
      <meta name="twitter:title" content={META.title} />
      <meta name="twitter:description" content={META.description} />

      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-6">
          <a href="/" className="text-sm text-[var(--primary)] hover:underline">&larr; All Tools</a>
        </div>

        <h1 className="text-3xl font-extrabold mb-2">UK Capital Gains Tax Calculator</h1>
        <p className="text-[var(--muted)] mb-8">
          Calculate your capital gains tax for 2024-25 on residential property or other assets, including the &pound;3,000 annual exempt amount and correct CGT rates.
        </p>

        <div className="ad-placeholder mb-8">Advertisement</div>

        <div className="tool-card mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium mb-1">Sale Price (&pound;)</label>
              <input type="number" value={salePrice} onChange={(e) => setSalePrice(e.target.value)} className="input-field" placeholder="e.g., 350000" min="0" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Purchase Price (&pound;)</label>
              <input type="number" value={purchasePrice} onChange={(e) => setPurchasePrice(e.target.value)} className="input-field" placeholder="e.g., 250000" min="0" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Costs (legal, improvement, etc.) (&pound;)</label>
              <input type="number" value={costs} onChange={(e) => setCosts(e.target.value)} className="input-field" placeholder="e.g., 5000" min="0" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Asset Type</label>
              <select value={assetType} onChange={(e) => setAssetType(e.target.value)} className="input-field">
                <option value="property">Residential Property (18%/24%)</option>
                <option value="other">Other Assets (10%/20%)</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Your Annual Income (&pound;)</label>
              <input type="number" value={annualIncome} onChange={(e) => setAnnualIncome(e.target.value)} className="input-field" placeholder="e.g., 45000" min="0" />
              <p className="text-xs text-[var(--muted)] mt-1">Used to determine your CGT rate band</p>
            </div>
          </div>
          <button onClick={calculate} className="btn-primary mt-6">Calculate CGT</button>
        </div>

        {result && (
          <div className="mb-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              <div className="result-card text-center">
                <p className="text-sm text-[var(--muted)] mb-1">Total Gain</p>
                <p className={`text-2xl font-bold ${result.totalGain >= 0 ? "text-green-700" : "text-red-600"}`}>{fmtExact(result.totalGain)}</p>
              </div>
              <div className="result-card text-center">
                <p className="text-sm text-[var(--muted)] mb-1">Taxable Gain</p>
                <p className="text-2xl font-bold">{fmt(result.taxableGain)}</p>
              </div>
              <div className="result-card text-center" style={{ background: "#fef2f2", borderColor: "#fecaca" }}>
                <p className="text-sm text-[var(--muted)] mb-1">CGT Payable</p>
                <p className="text-2xl font-bold text-red-700">{fmtExact(result.totalCGT)}</p>
              </div>
              <div className="result-card text-center">
                <p className="text-sm text-[var(--muted)] mb-1">Effective Rate</p>
                <p className="text-2xl font-bold">{result.effectiveRate.toFixed(1)}%</p>
              </div>
            </div>

            <div className="tool-card mb-6">
              <h2 className="text-lg font-bold mb-4">CGT Calculation Breakdown</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="bg-[var(--muted-bg)]">
                      <th className="border border-[var(--card-border)] px-3 py-2 text-left">Step</th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="hover:bg-[var(--muted-bg)]"><td className="border border-[var(--card-border)] px-3 py-2">Sale Price</td><td className="border border-[var(--card-border)] px-3 py-2 text-right">{fmt(result.salePrice)}</td></tr>
                    <tr className="hover:bg-[var(--muted-bg)]"><td className="border border-[var(--card-border)] px-3 py-2">Purchase Price</td><td className="border border-[var(--card-border)] px-3 py-2 text-right text-red-600">-{fmt(result.purchasePrice)}</td></tr>
                    <tr className="hover:bg-[var(--muted-bg)]"><td className="border border-[var(--card-border)] px-3 py-2">Allowable Costs</td><td className="border border-[var(--card-border)] px-3 py-2 text-right text-red-600">-{fmt(result.costs)}</td></tr>
                    <tr className="hover:bg-[var(--muted-bg)]"><td className="border border-[var(--card-border)] px-3 py-2 font-medium">Total Gain</td><td className="border border-[var(--card-border)] px-3 py-2 text-right font-medium">{fmtExact(result.totalGain)}</td></tr>
                    <tr className="hover:bg-[var(--muted-bg)]"><td className="border border-[var(--card-border)] px-3 py-2">Annual Exempt Amount</td><td className="border border-[var(--card-border)] px-3 py-2 text-right text-green-600">-{fmt(result.annualExempt)}</td></tr>
                    <tr className="hover:bg-[var(--muted-bg)]"><td className="border border-[var(--card-border)] px-3 py-2 font-bold">Taxable Gain</td><td className="border border-[var(--card-border)] px-3 py-2 text-right font-bold">{fmtExact(result.taxableGain)}</td></tr>
                    {result.basicRateUsed > 0 && (
                      <tr className="hover:bg-[var(--muted-bg)]"><td className="border border-[var(--card-border)] px-3 py-2 text-red-600">CGT at {assetType === "property" ? "18%" : "10%"} (basic rate band)</td><td className="border border-[var(--card-border)] px-3 py-2 text-right text-red-600">{fmtExact(result.cgtBasicRate)} on {fmt(result.basicRateUsed)}</td></tr>
                    )}
                    {result.higherRateUsed > 0 && (
                      <tr className="hover:bg-[var(--muted-bg)]"><td className="border border-[var(--card-border)] px-3 py-2 text-red-600">CGT at {assetType === "property" ? "24%" : "20%"} (higher/additional)</td><td className="border border-[var(--card-border)] px-3 py-2 text-right text-red-600">{fmtExact(result.cgtHigherRate)} on {fmt(result.higherRateUsed)}</td></tr>
                    )}
                    <tr className="bg-blue-50"><td className="border border-[var(--card-border)] px-3 py-2 font-bold">Total CGT Payable</td><td className="border border-[var(--card-border)] px-3 py-2 text-right font-bold text-red-700">{fmtExact(result.totalCGT)}</td></tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div className="tool-card mb-6">
              <h2 className="text-lg font-bold mb-4">CGT Rates Reference (2024-25)</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="bg-[var(--muted-bg)]">
                      <th className="border border-[var(--card-border)] px-3 py-2 text-left">Tax Band</th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-right">Other Assets</th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-right">Residential Property</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="hover:bg-[var(--muted-bg)]"><td className="border border-[var(--card-border)] px-3 py-2">Basic Rate Taxpayer</td><td className="border border-[var(--card-border)] px-3 py-2 text-right">10%</td><td className="border border-[var(--card-border)] px-3 py-2 text-right">18%</td></tr>
                    <tr className="hover:bg-[var(--muted-bg)]"><td className="border border-[var(--card-border)] px-3 py-2">Higher/Additional Rate Taxpayer</td><td className="border border-[var(--card-border)] px-3 py-2 text-right">20%</td><td className="border border-[var(--card-border)] px-3 py-2 text-right">24%</td></tr>
                    <tr className="hover:bg-[var(--muted-bg)]"><td className="border border-[var(--card-border)] px-3 py-2">Annual Exempt Amount</td><td className="border border-[var(--card-border)] px-3 py-2 text-right" colSpan={2}>&pound;3,000</td></tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        <div className="ad-placeholder mb-8">Advertisement</div>

        <div className="seo-content tool-card">
          <h2>What Is UK Capital Gains Tax?</h2>
          <p>
            Capital Gains Tax (CGT) is charged on the profit you make when you sell or dispose of an asset that has increased in value. In the UK, CGT applies to most assets including second homes, buy-to-let properties, shares, personal possessions worth over &pound;6,000, and business assets. Your main residence (primary home) is usually exempt through Private Residence Relief. This capital gains tax calculator UK tool helps you estimate your CGT liability before you sell an asset.
          </p>

          <h2>Annual Exempt Amount for 2024-25</h2>
          <p>
            For the 2024-25 tax year, every individual has a CGT annual exempt amount of &pound;3,000. This means the first &pound;3,000 of your capital gains each year is tax-free. This is a significant reduction from previous years: it was &pound;12,300 until April 2023, then &pound;6,000 for 2023-24, and now just &pound;3,000. The reduced allowance means more people will pay CGT on smaller gains. Married couples and civil partners each have their own allowance, so transferring assets between partners before sale can be beneficial.
          </p>

          <h2>CGT Rates on Residential Property</h2>
          <p>
            Residential property (second homes, buy-to-let properties) is taxed at higher rates than other assets. For 2024-25, the rates are 18% for basic-rate taxpayers and 24% for higher and additional-rate taxpayers. The rate you pay depends on your total taxable income plus the gain: if adding the gain pushes you above the basic-rate threshold, the portion in the higher band is taxed at 24%. This CGT calculator automatically works out the split between the two rates based on your income.
          </p>

          <h2>CGT Rates on Other Assets</h2>
          <p>
            For non-property assets such as shares, cryptocurrencies, and personal possessions, the CGT rates are 10% for basic-rate taxpayers and 20% for higher and additional-rate taxpayers. Business Asset Disposal Relief (formerly Entrepreneurs&apos; Relief) can reduce the rate to 10% on qualifying business disposals up to a lifetime limit of &pound;1 million. Investors&apos; Relief offers a similar 10% rate for external investors in unlisted trading companies, with a &pound;10 million lifetime limit.
          </p>

          <h2>Allowable Costs That Reduce Your Gain</h2>
          <p>
            You can deduct several costs from your gain to reduce your CGT bill. These include the original purchase price, buying costs (estate agent fees, solicitor fees, stamp duty), selling costs (estate agent commission, legal fees), and improvement costs that enhanced the asset&apos;s value (extensions, renovations, but not normal maintenance). For shares, you can also deduct stockbroker commission. Keeping receipts and records of all these costs is essential for accurately calculating how much CGT you owe.
          </p>

          <h2>Reporting and Paying CGT</h2>
          <p>
            For UK residential property sales, you must report and pay CGT to HMRC within 60 days of completion using the Capital Gains Tax on UK property service. For other assets, you report gains on your self-assessment tax return by 31 January following the end of the tax year. If you do not normally complete a tax return, you may need to register for one. Failing to report gains can result in penalties and interest charges. Use this how much CGT do I pay calculator to plan ahead before making a disposal.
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
            name: "UK Capital Gains Tax Calculator",
            description: META.description,
            url: `${SITE_URL}/tools/uk-capital-gains-tax`,
            applicationCategory: "FinanceApplication",
            operatingSystem: "Any",
            offers: { "@type": "Offer", price: "0", priceCurrency: "GBP" },
          }),
        }}
      />
    </>
  );
}
