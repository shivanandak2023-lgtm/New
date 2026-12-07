"use client";

import { useState } from "react";
import { SITE_NAME, SITE_URL } from "@/lib/constants";

const META = {
  title: "UK Holiday Entitlement Calculator 2024-25",
  description:
    "Free UK holiday entitlement calculator. Calculate statutory annual leave for full-time and part-time workers with pro-rata days, hours, and bank holiday toggle.",
  keywords:
    "holiday entitlement calculator UK, annual leave calculator, how many holidays am I entitled to, UK holiday days, part time holiday entitlement, statutory holiday UK, bank holidays UK",
};

interface HolidayResult {
  daysPerWeek: number;
  hoursPerWeek: number;
  totalHolidayDays: number;
  totalHolidayHours: number;
  includeBankHols: boolean;
  bankHolidays: number;
  holidayExBankHols: number;
  accruedDays: number;
  accruedHours: number;
  remainingDays: number;
  remainingHours: number;
  monthsInYear: number;
}

export default function UKHolidayEntitlementPage() {
  const [daysPerWeek, setDaysPerWeek] = useState("5");
  const [hoursPerWeek, setHoursPerWeek] = useState("37.5");
  const [includeBankHols, setIncludeBankHols] = useState(true);
  const [startMonth, setStartMonth] = useState("1"); // month started in holiday year (1-12)
  const [result, setResult] = useState<HolidayResult | null>(null);

  function calculate() {
    const days = parseFloat(daysPerWeek) || 0;
    const hours = parseFloat(hoursPerWeek) || 0;
    if (days <= 0 || days > 7 || hours <= 0) return;

    // Statutory: 5.6 weeks, capped at 28 days
    const rawHolidayDays = Math.min(days * 5.6, 28);
    const dailyHours = hours / days;
    const totalHolidayHours = rawHolidayDays * dailyHours;

    const bankHolidays = includeBankHols ? 8 : 0;
    const holidayExBankHols = rawHolidayDays - bankHolidays;

    // Accrued calculation based on months worked
    const monthVal = parseInt(startMonth) || 1;
    // Assume we're calculating from start month to now = current month position
    const monthsInYear = 13 - monthVal; // months from start to end of year
    const accruedDays = (rawHolidayDays / 12) * monthsInYear;
    const accruedHours = accruedDays * dailyHours;
    const remainingDays = rawHolidayDays - accruedDays;
    const remainingHours = remainingDays * dailyHours;

    setResult({
      daysPerWeek: days,
      hoursPerWeek: hours,
      totalHolidayDays: rawHolidayDays,
      totalHolidayHours,
      includeBankHols,
      bankHolidays,
      holidayExBankHols: Math.max(holidayExBankHols, 0),
      accruedDays,
      accruedHours,
      remainingDays: Math.max(remainingDays, 0),
      remainingHours: Math.max(remainingHours, 0),
      monthsInYear,
    });
  }

  const fmtDays = (n: number) => n.toFixed(1);
  const fmtHours = (n: number) => n.toFixed(1);

  return (
    <>
      <title>{META.title} | {SITE_NAME}</title>
      <meta name="description" content={META.description} />
      <meta name="keywords" content={META.keywords} />
      <link rel="canonical" href={`${SITE_URL}/tools/uk-holiday-entitlement`} />
      <meta property="og:title" content={META.title} />
      <meta property="og:description" content={META.description} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={`/tools/uk-holiday-entitlement`} />
      <meta name="twitter:card" content="summary" />
      <meta name="twitter:title" content={META.title} />
      <meta name="twitter:description" content={META.description} />

      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-6">
          <a href="/" className="text-sm text-[var(--primary)] hover:underline">&larr; All Tools</a>
        </div>

        <h1 className="text-3xl font-extrabold mb-2">UK Holiday Entitlement Calculator</h1>
        <p className="text-[var(--muted)] mb-8">
          Calculate your statutory annual leave entitlement in the UK. See your total holiday days and hours, accrued leave to date, and remaining entitlement for full-time and part-time workers.
        </p>

        <div className="ad-placeholder mb-8">Advertisement</div>

        <div className="tool-card mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium mb-1">Working Days per Week</label>
              <select value={daysPerWeek} onChange={(e) => setDaysPerWeek(e.target.value)} className="input-field">
                <option value="1">1 day</option>
                <option value="2">2 days</option>
                <option value="3">3 days</option>
                <option value="4">4 days</option>
                <option value="4.5">4.5 days</option>
                <option value="5">5 days (full-time)</option>
                <option value="5.5">5.5 days</option>
                <option value="6">6 days</option>
                <option value="7">7 days</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Hours per Week</label>
              <input type="number" value={hoursPerWeek} onChange={(e) => setHoursPerWeek(e.target.value)} className="input-field" placeholder="e.g., 37.5" min="1" max="60" step="0.5" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Month Started in Leave Year</label>
              <select value={startMonth} onChange={(e) => setStartMonth(e.target.value)} className="input-field">
                <option value="1">January</option>
                <option value="2">February</option>
                <option value="3">March</option>
                <option value="4">April</option>
                <option value="5">May</option>
                <option value="6">June</option>
                <option value="7">July</option>
                <option value="8">August</option>
                <option value="9">September</option>
                <option value="10">October</option>
                <option value="11">November</option>
                <option value="12">December</option>
              </select>
              <p className="text-xs text-[var(--muted)] mt-1">For pro-rata accrual if you started partway through the year</p>
            </div>
            <div className="flex items-center gap-3 pt-6">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeBankHols}
                  onChange={(e) => setIncludeBankHols(e.target.checked)}
                  className="w-4 h-4 rounded border-[var(--card-border)]"
                />
                <span className="text-sm font-medium">Include 8 bank holidays in total</span>
              </label>
            </div>
          </div>

          <button onClick={calculate} className="btn-primary mt-6">Calculate Holiday Entitlement</button>
        </div>

        {result && (
          <div className="mb-8">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
              <div className="result-card text-center">
                <p className="text-sm text-[var(--muted)] mb-1">Total Holiday Days</p>
                <p className="text-2xl font-bold text-[var(--primary)]">{fmtDays(result.totalHolidayDays)} days</p>
              </div>
              <div className="result-card text-center" style={{ background: "#f0fdf4", borderColor: "#bbf7d0" }}>
                <p className="text-sm text-[var(--muted)] mb-1">Total Holiday Hours</p>
                <p className="text-2xl font-bold text-green-700">{fmtHours(result.totalHolidayHours)} hours</p>
              </div>
              <div className="result-card text-center">
                <p className="text-sm text-[var(--muted)] mb-1">Accrued to Date</p>
                <p className="text-2xl font-bold">{fmtDays(result.accruedDays)} days</p>
              </div>
            </div>

            <div className="tool-card mb-6">
              <h2 className="text-lg font-bold mb-4">Holiday Entitlement Breakdown</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <tbody>
                    <tr className="hover:bg-[var(--muted-bg)]">
                      <td className="border border-[var(--card-border)] px-3 py-2">Working Pattern</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right font-semibold">{result.daysPerWeek} days / {result.hoursPerWeek} hours per week</td>
                    </tr>
                    <tr className="hover:bg-[var(--muted-bg)]">
                      <td className="border border-[var(--card-border)] px-3 py-2">Statutory Entitlement (5.6 weeks)</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right font-semibold">{fmtDays(result.totalHolidayDays)} days ({fmtHours(result.totalHolidayHours)} hours)</td>
                    </tr>
                    {result.includeBankHols && (
                      <>
                        <tr className="hover:bg-[var(--muted-bg)]">
                          <td className="border border-[var(--card-border)] px-3 py-2">Bank Holidays (included)</td>
                          <td className="border border-[var(--card-border)] px-3 py-2 text-right font-semibold">{result.bankHolidays} days</td>
                        </tr>
                        <tr className="hover:bg-[var(--muted-bg)]">
                          <td className="border border-[var(--card-border)] px-3 py-2">Remaining Holiday (excl. bank hols)</td>
                          <td className="border border-[var(--card-border)] px-3 py-2 text-right font-semibold">{fmtDays(result.holidayExBankHols)} days</td>
                        </tr>
                      </>
                    )}
                    <tr className="bg-blue-50">
                      <td className="border border-[var(--card-border)] px-3 py-2 font-bold">Accrued to Date ({result.monthsInYear} months)</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right font-bold text-[var(--primary)]">{fmtDays(result.accruedDays)} days ({fmtHours(result.accruedHours)} hours)</td>
                    </tr>
                    <tr className="hover:bg-[var(--muted-bg)]">
                      <td className="border border-[var(--card-border)] px-3 py-2">Remaining to Accrue</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right font-semibold">{fmtDays(result.remainingDays)} days ({fmtHours(result.remainingHours)} hours)</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div className="tool-card mb-6">
              <h2 className="text-lg font-bold mb-4">Quick Reference: Entitlement by Working Pattern</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="bg-[var(--muted-bg)]">
                      <th className="border border-[var(--card-border)] px-3 py-2 text-left">Days/Week</th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-right">Holiday Days</th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-right">Holiday Weeks</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[1, 2, 3, 4, 5, 6, 7].map((d) => {
                      const hols = Math.min(d * 5.6, 28);
                      return (
                        <tr key={d} className={d === Math.round(result.daysPerWeek) ? "bg-blue-50" : "hover:bg-[var(--muted-bg)]"}>
                          <td className="border border-[var(--card-border)] px-3 py-2 font-medium">{d} day{d > 1 ? "s" : ""}</td>
                          <td className="border border-[var(--card-border)] px-3 py-2 text-right">{fmtDays(hols)} days</td>
                          <td className="border border-[var(--card-border)] px-3 py-2 text-right">5.6 weeks</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        <div className="ad-placeholder mb-8">Advertisement</div>

        <div className="seo-content tool-card">
          <h2>UK Statutory Holiday Entitlement</h2>
          <p>
            All workers in the UK are entitled to a minimum of 5.6 weeks of paid holiday per year under the Working Time Regulations 1998. For a full-time worker doing a 5-day week, this equates to 28 days. The entitlement is capped at 28 days, meaning workers on 6-day or 7-day weeks do not get more than 28 days. Part-time workers receive a pro-rata entitlement based on the number of days they work per week. This holiday entitlement calculator UK tool shows your exact entitlement.
          </p>

          <h2>How Is Part-Time Holiday Calculated?</h2>
          <p>
            Part-time holiday entitlement is calculated by multiplying the number of days worked per week by 5.6. For example, a worker doing 3 days per week is entitled to 3 &times; 5.6 = 16.8 days of holiday per year. Many employers round this up to 17 days. Some employers prefer to calculate holiday in hours rather than days for part-time workers, which is often fairer, especially for workers with irregular hours. This annual leave calculator handles both days and hours.
          </p>

          <h2>Bank Holidays and Annual Leave</h2>
          <p>
            There is no statutory right to have bank holidays off in the UK, though many employers include them as part of your annual leave entitlement. England and Wales have 8 bank holidays per year, Scotland has 9, and Northern Ireland has 10. If your employer includes bank holidays within your 28-day entitlement, a full-time worker effectively gets 20 discretionary days plus 8 bank holidays. If bank holidays are in addition to your entitlement, you get more time off in total.
          </p>

          <h2>Holiday Accrual for New Starters</h2>
          <p>
            If you start a job partway through the holiday year, your entitlement is calculated on a pro-rata basis for the remaining months. For each complete month worked, you accrue one-twelfth of your annual entitlement. For example, if you start in July and the holiday year runs January to December, you have 6 months remaining and would accrue half your annual entitlement. This calculator includes accrual tracking based on when you started in the leave year.
          </p>

          <h2>Carrying Over Holiday</h2>
          <p>
            UK law requires that workers must be able to take at least 4 weeks (20 days for full-time) of their annual leave within the leave year. The additional 1.6 weeks of statutory entitlement (the difference between 4 weeks and 5.6 weeks) can potentially be carried over to the next year if the employment contract allows it. During COVID-19, the government introduced a temporary measure allowing workers to carry over up to 4 weeks of unused leave. Check your contract or staff handbook for your employer&rsquo;s specific carry-over policy.
          </p>

          <h2>Holiday Pay When Leaving a Job</h2>
          <p>
            When you leave a job, you are entitled to be paid for any holiday you have accrued but not yet taken. If you have taken more holiday than you have accrued, your employer may be able to deduct the overpayment from your final pay if your contract allows this. For example, if you leave after 6 months having taken 20 days of a 28-day allowance, you have only accrued 14 days (28 &divide; 12 &times; 6), so your employer could deduct the equivalent of 6 days from your final pay.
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
            name: "UK Holiday Entitlement Calculator",
            description: META.description,
            url: `${SITE_URL}/tools/uk-holiday-entitlement`,
            applicationCategory: "FinanceApplication",
            operatingSystem: "Any",
            offers: { "@type": "Offer", price: "0", priceCurrency: "GBP" },
          }),
        }}
      />
    </>
  );
}
