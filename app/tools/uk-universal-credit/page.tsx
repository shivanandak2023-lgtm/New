"use client";

import { useState } from "react";
import { SITE_NAME, SITE_URL } from "@/lib/constants";

const META = {
  title: "UK Universal Credit Calculator 2024/25",
  description:
    "Free UK Universal Credit calculator. Estimate your UC entitlement with standard allowance, child element, housing element, and earnings deductions for 2024/25.",
  keywords:
    "universal credit calculator, universal credit UK, how much universal credit, UC calculator, universal credit entitlement",
};

/* 2024/25 rates (monthly) */
const STANDARD_ALLOWANCE = {
  singleUnder25: 311.68,
  single25Plus: 393.45,
  coupleUnder25: 489.23,
  couple25Plus: 617.56,
};

const CHILD_FIRST_BORN_BEFORE_APR2017 = 315.0;
const CHILD_FIRST_BORN_AFTER_APR2017 = 269.58;
const CHILD_ADDITIONAL = 269.58;
const CHILD_LIMIT = 2;

const WORK_ALLOWANCE_WITH_HOUSING = 404;
const WORK_ALLOWANCE_NO_HOUSING = 673;
const TAPER_RATE = 0.55;

type Status = "single" | "couple";
type AgeGroup = "under25" | "25plus";

interface Results {
  standardAllowance: number;
  childElement: number;
  housingElement: number;
  grossUC: number;
  workAllowance: number;
  earningsDeduction: number;
  netUC: number;
  monthlyBreakdown: { label: string; amount: number }[];
}

export default function UKUniversalCreditPage() {
  const [status, setStatus] = useState<Status>("single");
  const [ageGroup, setAgeGroup] = useState<AgeGroup>("25plus");
  const [numChildren, setNumChildren] = useState<string>("0");
  const [firstChildBefore2017, setFirstChildBefore2017] = useState<boolean>(false);
  const [rent, setRent] = useState<string>("800");
  const [earnedIncome, setEarnedIncome] = useState<string>("0");
  const [hasHousingCosts, setHasHousingCosts] = useState<boolean>(true);
  const [hasDisability, setHasDisability] = useState<boolean>(false);
  const [result, setResult] = useState<Results | null>(null);

  function calculate() {
    const children = Math.max(0, parseInt(numChildren) || 0);
    const monthlyRent = parseFloat(rent) || 0;
    const monthlyEarnings = parseFloat(earnedIncome) || 0;

    // Standard allowance
    let standardAllowance: number;
    if (status === "single") {
      standardAllowance = ageGroup === "under25" ? STANDARD_ALLOWANCE.singleUnder25 : STANDARD_ALLOWANCE.single25Plus;
    } else {
      standardAllowance = ageGroup === "under25" ? STANDARD_ALLOWANCE.coupleUnder25 : STANDARD_ALLOWANCE.couple25Plus;
    }

    // Child element (2-child limit)
    let childElement = 0;
    const qualifyingChildren = Math.min(children, CHILD_LIMIT);
    if (qualifyingChildren >= 1) {
      childElement += firstChildBefore2017 ? CHILD_FIRST_BORN_BEFORE_APR2017 : CHILD_FIRST_BORN_AFTER_APR2017;
    }
    if (qualifyingChildren >= 2) {
      childElement += (qualifyingChildren - 1) * CHILD_ADDITIONAL;
    }

    // Housing element
    const housingElement = hasHousingCosts ? monthlyRent : 0;

    // Disability premium (simplified)
    const disabilityPremium = hasDisability ? 390.06 : 0;

    // Gross UC
    const grossUC = standardAllowance + childElement + housingElement + disabilityPremium;

    // Work allowance
    const workAllowance = children > 0 || hasDisability
      ? (hasHousingCosts ? WORK_ALLOWANCE_WITH_HOUSING : WORK_ALLOWANCE_NO_HOUSING)
      : 0;

    // Earnings deduction
    const earningsAboveAllowance = Math.max(0, monthlyEarnings - workAllowance);
    const earningsDeduction = earningsAboveAllowance * TAPER_RATE;

    // Net UC
    const netUC = Math.max(0, grossUC - earningsDeduction);

    const breakdown: { label: string; amount: number }[] = [
      { label: "Standard Allowance", amount: standardAllowance },
    ];
    if (childElement > 0) breakdown.push({ label: "Child Element", amount: childElement });
    if (housingElement > 0) breakdown.push({ label: "Housing Element", amount: housingElement });
    if (disabilityPremium > 0) breakdown.push({ label: "Disability Premium", amount: disabilityPremium });
    if (earningsDeduction > 0) breakdown.push({ label: "Earnings Deduction", amount: -earningsDeduction });

    setResult({
      standardAllowance,
      childElement,
      housingElement,
      grossUC,
      workAllowance,
      earningsDeduction,
      netUC,
      monthlyBreakdown: breakdown,
    });
  }

  const fmt = (n: number) =>
    new Intl.NumberFormat("en-GB", {
      style: "currency",
      currency: "GBP",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(n);

  return (
    <>
      <title>{META.title} | {SITE_NAME}</title>
      <meta name="description" content={META.description} />
      <meta name="keywords" content={META.keywords} />
      <meta property="og:title" content={META.title} />
      <meta property="og:description" content={META.description} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content="/tools/uk-universal-credit" />
      <meta name="twitter:card" content="summary" />
      <meta name="twitter:title" content={META.title} />
      <meta name="twitter:description" content={META.description} />

      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-6">
          <a href="/" className="text-sm text-[var(--primary)] hover:underline">
            &larr; All Tools
          </a>
        </div>

        <h1 className="text-3xl font-extrabold mb-2" style={{ color: "var(--foreground)" }}>
          UK Universal Credit Calculator 2024/25
        </h1>
        <p style={{ color: "var(--muted)" }} className="mb-8">
          Estimate your Universal Credit entitlement. Enter your circumstances to see your standard allowance,
          child and housing elements, earnings deductions, and net monthly UC payment.
        </p>

        <div className="ad-placeholder mb-8">Advertisement</div>

        <div className="tool-card mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                Status
              </label>
              <select value={status} onChange={(e) => setStatus(e.target.value as Status)} className="input-field">
                <option value="single">Single</option>
                <option value="couple">Couple</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                Age Group
              </label>
              <select value={ageGroup} onChange={(e) => setAgeGroup(e.target.value as AgeGroup)} className="input-field">
                <option value="under25">Under 25</option>
                <option value="25plus">25 or over</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                Number of Children
              </label>
              <input
                type="number"
                value={numChildren}
                onChange={(e) => setNumChildren(e.target.value)}
                className="input-field"
                min="0"
                max="10"
              />
              {parseInt(numChildren) > 0 && (
                <label className="flex items-center gap-2 mt-2 text-sm" style={{ color: "var(--muted)" }}>
                  <input
                    type="checkbox"
                    checked={firstChildBefore2017}
                    onChange={(e) => setFirstChildBefore2017(e.target.checked)}
                  />
                  First child born before 6 April 2017
                </label>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                Monthly Rent (&pound;)
              </label>
              <input
                type="number"
                value={rent}
                onChange={(e) => setRent(e.target.value)}
                className="input-field"
                min="0"
              />
              <label className="flex items-center gap-2 mt-2 text-sm" style={{ color: "var(--muted)" }}>
                <input
                  type="checkbox"
                  checked={hasHousingCosts}
                  onChange={(e) => setHasHousingCosts(e.target.checked)}
                />
                Include housing costs
              </label>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                Monthly Earned Income (&pound;)
              </label>
              <input
                type="number"
                value={earnedIncome}
                onChange={(e) => setEarnedIncome(e.target.value)}
                className="input-field"
                min="0"
              />
            </div>

            <div>
              <label className="flex items-center gap-2 text-sm font-medium mt-6" style={{ color: "var(--foreground)" }}>
                <input
                  type="checkbox"
                  checked={hasDisability}
                  onChange={(e) => setHasDisability(e.target.checked)}
                />
                Limited capability for work (disability)
              </label>
            </div>
          </div>

          <button onClick={calculate} className="btn-primary mt-6">
            Calculate Universal Credit
          </button>
        </div>

        {result && (
          <div className="mb-8">
            {/* Summary */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
              <div className="result-card text-center">
                <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>Gross UC (Monthly)</p>
                <p className="text-2xl font-bold text-[var(--primary)]">{fmt(result.grossUC)}</p>
              </div>
              <div className="result-card text-center" style={{ background: "#fef2f2", borderColor: "#fecaca" }}>
                <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>Earnings Deduction</p>
                <p className="text-2xl font-bold text-red-600">-{fmt(result.earningsDeduction)}</p>
              </div>
              <div className="result-card text-center" style={{ background: "#f0fdf4", borderColor: "#bbf7d0" }}>
                <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>Net UC Payment</p>
                <p className="text-2xl font-bold text-green-700">{fmt(result.netUC)}</p>
              </div>
            </div>

            {/* Monthly breakdown */}
            <div className="tool-card mb-6">
              <h2 className="text-lg font-bold mb-4" style={{ color: "var(--foreground)" }}>Monthly Breakdown</h2>
              <table className="w-full text-sm border-collapse">
                <tbody>
                  {result.monthlyBreakdown.map((item, i) => (
                    <tr key={i} className="hover:bg-[var(--muted-bg)]">
                      <td className="border border-[var(--card-border)] px-3 py-2">{item.label}</td>
                      <td className={`border border-[var(--card-border)] px-3 py-2 text-right font-semibold ${item.amount < 0 ? "text-red-600" : ""}`}>
                        {item.amount < 0 ? `-${fmt(Math.abs(item.amount))}` : fmt(item.amount)}
                      </td>
                    </tr>
                  ))}
                  <tr className="bg-blue-50">
                    <td className="border border-[var(--card-border)] px-3 py-2 font-bold">Net UC Payment</td>
                    <td className="border border-[var(--card-border)] px-3 py-2 text-right font-bold text-[var(--primary)]">{fmt(result.netUC)}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Work allowance info */}
            <div className="tool-card mb-6">
              <h2 className="text-lg font-bold mb-3" style={{ color: "var(--foreground)" }}>Work Allowance &amp; Taper</h2>
              <p className="text-sm mb-2" style={{ color: "var(--muted)" }}>
                Your work allowance: <strong>{fmt(result.workAllowance)}/month</strong>
                {result.workAllowance === 0 && " (no work allowance applies &mdash; you have no children and no disability)"}
              </p>
              <p className="text-sm" style={{ color: "var(--muted)" }}>
                For every &pound;1 earned above the work allowance, your UC is reduced by 55p (the taper rate).
              </p>
            </div>

            {/* Standard allowance reference */}
            <div className="tool-card mb-6">
              <h2 className="text-lg font-bold mb-4" style={{ color: "var(--foreground)" }}>2024/25 Standard Allowance Rates</h2>
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="bg-[var(--muted-bg)]">
                    <th className="border border-[var(--card-border)] px-3 py-2 text-left">Claimant Type</th>
                    <th className="border border-[var(--card-border)] px-3 py-2 text-right">Monthly</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className={`hover:bg-[var(--muted-bg)] ${status === "single" && ageGroup === "under25" ? "bg-blue-50" : ""}`}>
                    <td className="border border-[var(--card-border)] px-3 py-2">Single, under 25</td>
                    <td className="border border-[var(--card-border)] px-3 py-2 text-right font-semibold">{fmt(STANDARD_ALLOWANCE.singleUnder25)}</td>
                  </tr>
                  <tr className={`hover:bg-[var(--muted-bg)] ${status === "single" && ageGroup === "25plus" ? "bg-blue-50" : ""}`}>
                    <td className="border border-[var(--card-border)] px-3 py-2">Single, 25 or over</td>
                    <td className="border border-[var(--card-border)] px-3 py-2 text-right font-semibold">{fmt(STANDARD_ALLOWANCE.single25Plus)}</td>
                  </tr>
                  <tr className={`hover:bg-[var(--muted-bg)] ${status === "couple" && ageGroup === "under25" ? "bg-blue-50" : ""}`}>
                    <td className="border border-[var(--card-border)] px-3 py-2">Couple, both under 25</td>
                    <td className="border border-[var(--card-border)] px-3 py-2 text-right font-semibold">{fmt(STANDARD_ALLOWANCE.coupleUnder25)}</td>
                  </tr>
                  <tr className={`hover:bg-[var(--muted-bg)] ${status === "couple" && ageGroup === "25plus" ? "bg-blue-50" : ""}`}>
                    <td className="border border-[var(--card-border)] px-3 py-2">Couple, one or both 25+</td>
                    <td className="border border-[var(--card-border)] px-3 py-2 text-right font-semibold">{fmt(STANDARD_ALLOWANCE.couple25Plus)}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}

        <div className="ad-placeholder mb-8">Advertisement</div>

        <div className="seo-content tool-card">
          <h2>What Is Universal Credit?</h2>
          <p>
            Universal Credit (UC) is the main means-tested benefit in the United Kingdom, replacing six legacy benefits:
            Income Support, income-based Jobseeker&rsquo;s Allowance, income-related Employment and Support Allowance,
            Housing Benefit, Child Tax Credit, and Working Tax Credit. It is administered by the Department for Work and
            Pensions (DWP) and paid monthly. This universal credit calculator helps you estimate how much UC you may be
            entitled to based on your circumstances for the 2024/25 tax year.
          </p>

          <h2>How Is Universal Credit Calculated?</h2>
          <p>
            Your UC amount is built up from several elements. First, you receive a standard allowance based on your age and
            whether you are single or in a couple. Then additional elements are added for children (child element), housing
            costs (housing element), disability, and caring responsibilities. The total of these elements gives your maximum
            or gross UC entitlement. If you have earned income, a work allowance may apply, and earnings above the work
            allowance are deducted at the taper rate of 55%. This UC calculator performs all these calculations automatically.
          </p>

          <h2>Standard Allowance Rates 2024/25</h2>
          <p>
            The standard allowance is the foundation of your UC payment. For 2024/25, a single person under 25 receives
            &pound;311.68 per month, while someone aged 25 or over receives &pound;393.45. For couples where both are under
            25, the rate is &pound;489.23, and for couples where one or both are 25 or over, it is &pound;617.56 per month.
            These rates are set annually and usually increase in line with inflation each April.
          </p>

          <h2>Child Element and the Two-Child Limit</h2>
          <p>
            If you have children, UC includes a child element. The first child born before 6 April 2017 attracts &pound;315
            per month; otherwise, it is &pound;269.58. Each additional qualifying child adds &pound;269.58 per month.
            However, the two-child limit policy means that the child element is generally only paid for the first two children.
            Exceptions exist for multiple births and certain other circumstances.
          </p>

          <h2>How the Taper Rate Works</h2>
          <p>
            The taper rate determines how quickly your UC reduces as your earnings increase. For every &pound;1 you earn
            above your work allowance, your UC is reduced by 55p. The work allowance is &pound;404 per month if you receive
            help with housing costs, or &pound;673 per month if you do not. If you have no children and no disability, there
            is no work allowance, and the taper applies from the first pound of net earnings. This universal credit entitlement
            calculator shows you exactly how much your earnings reduce your UC payment.
          </p>

          <h2>Housing Element</h2>
          <p>
            The housing element helps with rent payments for private or social tenants. The amount depends on your rent,
            household size, and local housing allowance rates. Single people under 35 without children may only receive the
            shared accommodation rate. Under-occupancy deductions (the &ldquo;bedroom tax&rdquo;) may apply if you have more
            bedrooms than your household needs in social housing. Owner-occupiers may receive support with mortgage interest
            payments instead, known as Support for Mortgage Interest (SMI).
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
            name: "UK Universal Credit Calculator",
            description: META.description,
            url: `${SITE_URL}/tools/uk-universal-credit`,
            applicationCategory: "FinanceApplication",
            operatingSystem: "Any",
            offers: { "@type": "Offer", price: "0", priceCurrency: "GBP" },
          }),
        }}
      />
    </>
  );
}
