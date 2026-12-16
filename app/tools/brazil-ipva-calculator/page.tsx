"use client";

import { useState, useMemo } from "react";
import { SITE_NAME, SITE_URL } from "@/lib/constants";

const META = {
  title: "Brazil IPVA Calculator 2026 - Calculadora IPVA por Estado",
  description:
    "Free IPVA 2026 calculator. Calculate IPVA vehicle tax by state for cars (carros) and motorcycles (motos). Includes payment calendar, early payment discounts, installment options, and state comparison table. Calculadora IPVA 2026 por estado.",
  keywords:
    "calculadora IPVA, IPVA 2026, IPVA calculator, calcular IPVA, IPVA por estado, tabela IPVA 2026, IPVA SP, IPVA RJ, IPVA MG, IPVA carro, IPVA moto",
};

/* ── IPVA rates by state (2026 approximate) ── */
interface StateRate {
  code: string;
  name: string;
  carRate: number;
  motoRate: number;
  exemptionYears: number; // vehicles older than this are exempt
  discountAVista: number; // early payment discount %
}

const STATE_RATES: StateRate[] = [
  { code: "AC", name: "Acre", carRate: 2, motoRate: 1, exemptionYears: 20, discountAVista: 3 },
  { code: "AL", name: "Alagoas", carRate: 3, motoRate: 2, exemptionYears: 20, discountAVista: 3 },
  { code: "AP", name: "Amapa", carRate: 3, motoRate: 2, exemptionYears: 20, discountAVista: 3 },
  { code: "AM", name: "Amazonas", carRate: 3, motoRate: 2, exemptionYears: 15, discountAVista: 3 },
  { code: "BA", name: "Bahia", carRate: 3, motoRate: 2, exemptionYears: 15, discountAVista: 5 },
  { code: "CE", name: "Ceara", carRate: 3, motoRate: 2, exemptionYears: 15, discountAVista: 5 },
  { code: "DF", name: "Distrito Federal", carRate: 3.5, motoRate: 2, exemptionYears: 15, discountAVista: 3 },
  { code: "ES", name: "Espirito Santo", carRate: 2, motoRate: 1, exemptionYears: 15, discountAVista: 5 },
  { code: "GO", name: "Goias", carRate: 3.75, motoRate: 3, exemptionYears: 15, discountAVista: 3 },
  { code: "MA", name: "Maranhao", carRate: 3, motoRate: 2, exemptionYears: 15, discountAVista: 3 },
  { code: "MT", name: "Mato Grosso", carRate: 3, motoRate: 2, exemptionYears: 18, discountAVista: 3 },
  { code: "MS", name: "Mato Grosso do Sul", carRate: 3.5, motoRate: 2, exemptionYears: 20, discountAVista: 5 },
  { code: "MG", name: "Minas Gerais", carRate: 4, motoRate: 2, exemptionYears: 20, discountAVista: 3 },
  { code: "PA", name: "Para", carRate: 3, motoRate: 2, exemptionYears: 15, discountAVista: 3 },
  { code: "PB", name: "Paraiba", carRate: 3, motoRate: 2, exemptionYears: 15, discountAVista: 3 },
  { code: "PR", name: "Parana", carRate: 3.5, motoRate: 2, exemptionYears: 20, discountAVista: 3 },
  { code: "PE", name: "Pernambuco", carRate: 3, motoRate: 2, exemptionYears: 20, discountAVista: 5 },
  { code: "PI", name: "Piaui", carRate: 3, motoRate: 2, exemptionYears: 15, discountAVista: 5 },
  { code: "RJ", name: "Rio de Janeiro", carRate: 4, motoRate: 2, exemptionYears: 15, discountAVista: 3 },
  { code: "RN", name: "Rio Grande do Norte", carRate: 3, motoRate: 2, exemptionYears: 15, discountAVista: 3 },
  { code: "RS", name: "Rio Grande do Sul", carRate: 3, motoRate: 2, exemptionYears: 20, discountAVista: 3 },
  { code: "RO", name: "Rondonia", carRate: 3, motoRate: 2, exemptionYears: 15, discountAVista: 3 },
  { code: "RR", name: "Roraima", carRate: 3, motoRate: 2, exemptionYears: 20, discountAVista: 3 },
  { code: "SC", name: "Santa Catarina", carRate: 2, motoRate: 1, exemptionYears: 20, discountAVista: 3 },
  { code: "SP", name: "Sao Paulo", carRate: 4, motoRate: 2, exemptionYears: 20, discountAVista: 3 },
  { code: "SE", name: "Sergipe", carRate: 3, motoRate: 2, exemptionYears: 15, discountAVista: 3 },
  { code: "TO", name: "Tocantins", carRate: 3, motoRate: 2, exemptionYears: 15, discountAVista: 3 },
];

/* ── Payment calendar by plate ending digit ── */
const PAYMENT_CALENDAR = [
  { digit: 1, month: "January / Janeiro", dueDate: "Jan 20" },
  { digit: 2, month: "February / Fevereiro", dueDate: "Feb 20" },
  { digit: 3, month: "March / Marco", dueDate: "Mar 20" },
  { digit: 4, month: "April / Abril", dueDate: "Apr 20" },
  { digit: 5, month: "May / Maio", dueDate: "May 20" },
  { digit: 6, month: "June / Junho", dueDate: "Jun 20" },
  { digit: 7, month: "July / Julho", dueDate: "Jul 20" },
  { digit: 8, month: "August / Agosto", dueDate: "Aug 20" },
  { digit: 9, month: "September / Setembro", dueDate: "Sep 20" },
  { digit: 0, month: "October / Outubro", dueDate: "Oct 20" },
];

/* ── Top 10 states for comparison ── */
const TOP_10_CODES = ["SP", "RJ", "MG", "BA", "PR", "RS", "PE", "CE", "GO", "SC"];

/* ── Helpers ── */
function formatBRL(value: number): string {
  return "R$ " + value.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, "$&.").replace(/\.(\d{2})$/, ",$1");
}

function formatBRLShort(value: number): string {
  return "R$ " + value.toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

export default function BrazilIPVACalculatorPage() {
  const [vehicleValue, setVehicleValue] = useState<string>("50000");
  const [stateCode, setStateCode] = useState<string>("SP");
  const [vehicleType, setVehicleType] = useState<"car" | "moto">("car");

  const value = parseFloat(vehicleValue) || 0;
  const selectedState = STATE_RATES.find((s) => s.code === stateCode) || STATE_RATES[24]; // SP default

  const rate = vehicleType === "car" ? selectedState.carRate : selectedState.motoRate;
  const ipvaTotal = value * (rate / 100);
  const discountRate = selectedState.discountAVista;
  const ipvaAVista = ipvaTotal * (1 - discountRate / 100);
  const installment3x = ipvaTotal / 3;
  const installment5x = ipvaTotal / 5;

  /* ── Comparison table: same value across top 10 states ── */
  const comparisonData = useMemo(() => {
    return TOP_10_CODES.map((code) => {
      const st = STATE_RATES.find((s) => s.code === code)!;
      const r = vehicleType === "car" ? st.carRate : st.motoRate;
      const total = value * (r / 100);
      const aVista = total * (1 - st.discountAVista / 100);
      return { code: st.code, name: st.name, rate: r, total, aVista, discount: st.discountAVista };
    }).sort((a, b) => a.total - b.total);
  }, [value, vehicleType]);

  return (
    <>
      <title>{META.title} | {SITE_NAME}</title>
      <meta name="description" content={META.description} />
      <meta name="keywords" content={META.keywords} />
      <meta property="og:title" content={META.title} />
      <meta property="og:description" content={META.description} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={`/tools/brazil-ipva-calculator`} />
      <meta name="twitter:card" content="summary" />
      <meta name="twitter:title" content={META.title} />
      <meta name="twitter:description" content={META.description} />

      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-6">
          <a href="/" className="text-sm text-[var(--primary)] hover:underline">&larr; All Tools</a>
        </div>

        <h1 className="text-3xl font-extrabold mb-2">Brazil IPVA Calculator 2026 (Calculadora IPVA)</h1>
        <p className="text-[var(--muted)] mb-8">
          Calculate your IPVA (Imposto sobre a Propriedade de Veiculos Automotores) for 2026 by state. Enter your vehicle&apos;s FIPE table value, select your state, and choose vehicle type to see the IPVA amount, installment options, and early payment discount.
        </p>

        <div className="ad-placeholder mb-8">Advertisement</div>

        {/* ── Calculator Inputs ── */}
        <div className="tool-card mb-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label className="block text-sm font-medium mb-1">Vehicle Value / Valor do Veiculo (R$)</label>
              <input
                type="number"
                value={vehicleValue}
                onChange={(e) => setVehicleValue(e.target.value)}
                className="input-field"
                placeholder="50000"
                min="0"
              />
              <p className="text-xs text-[var(--muted)] mt-1">Based on FIPE table / Tabela FIPE</p>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">State / Estado</label>
              <select
                value={stateCode}
                onChange={(e) => setStateCode(e.target.value)}
                className="input-field"
              >
                {STATE_RATES.map((s) => (
                  <option key={s.code} value={s.code}>
                    {s.code} - {s.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Vehicle Type / Tipo</label>
              <div className="flex gap-2 mt-1">
                <button
                  onClick={() => setVehicleType("car")}
                  className={`btn-primary flex-1 ${vehicleType === "car" ? "" : "opacity-50"}`}
                >
                  Carro (Car)
                </button>
                <button
                  onClick={() => setVehicleType("moto")}
                  className={`btn-primary flex-1 ${vehicleType === "moto" ? "" : "opacity-50"}`}
                >
                  Moto (Motorcycle)
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* ── Results ── */}
        {value > 0 && (
          <div className="mb-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              <div className="result-card text-center">
                <p className="text-sm text-[var(--muted)] mb-1">IPVA Rate / Aliquota</p>
                <p className="text-2xl font-bold text-[var(--primary)]">{rate}%</p>
                <p className="text-xs text-[var(--muted)]">{selectedState.name}</p>
              </div>
              <div className="result-card text-center" style={{ background: "#fef2f2", borderColor: "#fecaca" }}>
                <p className="text-sm text-[var(--muted)] mb-1">IPVA Total</p>
                <p className="text-2xl font-bold text-red-700">{formatBRL(ipvaTotal)}</p>
                <p className="text-xs text-[var(--muted)]">Full amount / Valor integral</p>
              </div>
              <div className="result-card text-center" style={{ background: "#f0fdf4", borderColor: "#bbf7d0" }}>
                <p className="text-sm text-[var(--muted)] mb-1">A Vista (Early Payment)</p>
                <p className="text-2xl font-bold text-green-700">{formatBRL(ipvaAVista)}</p>
                <p className="text-xs text-[var(--muted)]">{discountRate}% discount / desconto</p>
              </div>
              <div className="result-card text-center" style={{ background: "#eff6ff", borderColor: "#bfdbfe" }}>
                <p className="text-sm text-[var(--muted)] mb-1">You Save / Economia</p>
                <p className="text-2xl font-bold text-blue-700">{formatBRL(ipvaTotal - ipvaAVista)}</p>
                <p className="text-xs text-[var(--muted)]">Paying early / Pagando a vista</p>
              </div>
            </div>

            {/* ── Installment Options ── */}
            <div className="tool-card mb-6">
              <h2 className="text-lg font-bold mb-4">Installment Options / Opcoes de Parcelamento</h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="result-card text-center">
                  <p className="text-sm text-[var(--muted)] mb-1">A Vista (1x)</p>
                  <p className="text-xl font-bold text-green-700">{formatBRL(ipvaAVista)}</p>
                  <p className="text-xs text-green-600 font-medium">Save {formatBRL(ipvaTotal - ipvaAVista)}</p>
                </div>
                <div className="result-card text-center">
                  <p className="text-sm text-[var(--muted)] mb-1">3 Installments / 3 Parcelas</p>
                  <p className="text-xl font-bold text-[var(--primary)]">3x {formatBRL(installment3x)}</p>
                  <p className="text-xs text-[var(--muted)]">Total: {formatBRL(ipvaTotal)}</p>
                </div>
                <div className="result-card text-center">
                  <p className="text-sm text-[var(--muted)] mb-1">5 Installments / 5 Parcelas</p>
                  <p className="text-xl font-bold text-[var(--primary)]">5x {formatBRL(installment5x)}</p>
                  <p className="text-xs text-[var(--muted)]">Total: {formatBRL(ipvaTotal)}</p>
                </div>
              </div>
            </div>

            {/* ── Payment Calendar ── */}
            <div className="tool-card mb-6">
              <h2 className="text-lg font-bold mb-4">Payment Calendar / Calendario de Pagamento</h2>
              <p className="text-sm text-[var(--muted)] mb-4">
                Due dates are based on your license plate&apos;s last digit (final da placa). Dates may vary by state.
              </p>
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="bg-[var(--muted-bg)]">
                      <th className="border border-[var(--card-border)] px-3 py-2 text-left">Plate Ending / Final da Placa</th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-left">Month / Mes</th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-left">Typical Due Date / Vencimento</th>
                    </tr>
                  </thead>
                  <tbody>
                    {PAYMENT_CALENDAR.map((row) => (
                      <tr key={row.digit} className="hover:bg-[var(--muted-bg)]">
                        <td className="border border-[var(--card-border)] px-3 py-2 font-semibold text-center">{row.digit}</td>
                        <td className="border border-[var(--card-border)] px-3 py-2">{row.month}</td>
                        <td className="border border-[var(--card-border)] px-3 py-2">{row.dueDate}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* ── State Comparison Table ── */}
            <div className="tool-card mb-6">
              <h2 className="text-lg font-bold mb-4">
                State Comparison / Comparacao por Estado ({vehicleType === "car" ? "Carro" : "Moto"} - {formatBRLShort(value)})
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="bg-[var(--muted-bg)]">
                      <th className="border border-[var(--card-border)] px-3 py-2 text-left">State / Estado</th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-right">Rate / Aliquota</th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-right">IPVA Total</th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-right">A Vista ({`w/ discount`})</th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-right">Discount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {comparisonData.map((row) => (
                      <tr
                        key={row.code}
                        className={`hover:bg-[var(--muted-bg)] ${row.code === stateCode ? "bg-blue-50 font-semibold" : ""}`}
                      >
                        <td className="border border-[var(--card-border)] px-3 py-2">{row.code} - {row.name}</td>
                        <td className="border border-[var(--card-border)] px-3 py-2 text-right">{row.rate}%</td>
                        <td className="border border-[var(--card-border)] px-3 py-2 text-right">{formatBRL(row.total)}</td>
                        <td className="border border-[var(--card-border)] px-3 py-2 text-right text-green-700">{formatBRL(row.aVista)}</td>
                        <td className="border border-[var(--card-border)] px-3 py-2 text-right">{row.discount}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* ── All States Rates Table ── */}
            <div className="tool-card mb-6">
              <h2 className="text-lg font-bold mb-4">IPVA Rates by State 2026 / Tabela IPVA 2026 por Estado</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="bg-[var(--muted-bg)]">
                      <th className="border border-[var(--card-border)] px-3 py-2 text-left">State / Estado</th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-right">Car / Carro</th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-right">Moto</th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-right">Exemption / Isencao</th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-right">Early Discount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {STATE_RATES.map((st) => (
                      <tr
                        key={st.code}
                        className={`hover:bg-[var(--muted-bg)] ${st.code === stateCode ? "bg-blue-50 font-semibold" : ""}`}
                      >
                        <td className="border border-[var(--card-border)] px-3 py-2">{st.code} - {st.name}</td>
                        <td className="border border-[var(--card-border)] px-3 py-2 text-right">{st.carRate}%</td>
                        <td className="border border-[var(--card-border)] px-3 py-2 text-right">{st.motoRate}%</td>
                        <td className="border border-[var(--card-border)] px-3 py-2 text-right">{st.exemptionYears}+ years</td>
                        <td className="border border-[var(--card-border)] px-3 py-2 text-right">{st.discountAVista}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* ── Exemptions Info ── */}
            <div className="tool-card mb-6">
              <h2 className="text-lg font-bold mb-4">IPVA Exemptions / Isencoes do IPVA</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="result-card">
                  <h3 className="font-semibold mb-2">Old Vehicles / Veiculos Antigos</h3>
                  <p className="text-sm text-[var(--muted)]">
                    Vehicles older than {selectedState.exemptionYears} years are exempt from IPVA in {selectedState.name}. This threshold varies by state, ranging from 15 to 20 years. In {selectedState.code}, vehicles manufactured before {2026 - selectedState.exemptionYears} are exempt.
                  </p>
                </div>
                <div className="result-card">
                  <h3 className="font-semibold mb-2">Electric Vehicles / Veiculos Eletricos</h3>
                  <p className="text-sm text-[var(--muted)]">
                    Several states offer IPVA exemption or reduced rates for electric and hybrid vehicles. States like SP, RJ, MA, PE, PI, RN, and others provide incentives for zero-emission vehicles.
                  </p>
                </div>
                <div className="result-card">
                  <h3 className="font-semibold mb-2">Taxis / Taxis</h3>
                  <p className="text-sm text-[var(--muted)]">
                    Licensed taxis are generally exempt from IPVA across all Brazilian states. This exemption applies to vehicles registered as public transportation with the proper municipal license.
                  </p>
                </div>
                <div className="result-card">
                  <h3 className="font-semibold mb-2">Diplomatic Vehicles / Veiculos Diplomaticos</h3>
                  <p className="text-sm text-[var(--muted)]">
                    Vehicles owned by foreign embassies, consulates, and international organizations enjoy IPVA exemption under diplomatic immunity agreements and the Vienna Convention.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="ad-placeholder mb-8">Advertisement</div>

        {/* ── SEO Content ── */}
        <div className="seo-content tool-card">
          <h2>What Is IPVA? (O Que e o IPVA?)</h2>
          <p>
            IPVA (Imposto sobre a Propriedade de Veiculos Automotores) is Brazil&apos;s annual vehicle property tax. Every owner of a car, motorcycle, truck, or other motor vehicle registered in Brazil must pay IPVA each year. The tax is calculated as a percentage of the vehicle&apos;s market value according to the FIPE table (Tabela FIPE), which is the official reference for vehicle pricing in Brazil. IPVA revenue is shared between the state government (50%) and the municipality where the vehicle is registered (50%), funding roads, public transportation, and infrastructure improvements.
          </p>

          <h2>How IPVA Rates Vary by State (Como as Aliquotas Variam por Estado)</h2>
          <p>
            Each Brazilian state sets its own IPVA rate (aliquota), which is why the tax amount for the same vehicle can differ significantly depending on where it is registered. Sao Paulo (SP), Rio de Janeiro (RJ), and Minas Gerais (MG) charge 4% for passenger cars, among the highest rates in the country. Santa Catarina (SC) has one of the lowest rates at just 2% for cars and 1% for motorcycles. Goias (GO) charges 3.75% for cars and 3% for motorcycles, while most northeastern states charge 3% for cars and 2% for motorcycles. This variation makes our calculadora IPVA an essential tool for comparing costs across states.
          </p>

          <h2>Payment Options and Discounts (Formas de Pagamento e Descontos)</h2>
          <p>
            Most states offer a discount (desconto) of 3% to 5% for paying IPVA in a single installment (cota unica or pagamento a vista). This early payment option saves vehicle owners a significant amount. Alternatively, IPVA can usually be paid in 3 to 5 monthly installments (parcelas) without any additional fees. The payment schedule is typically determined by the last digit of the vehicle&apos;s license plate (final da placa), with plates ending in 1 paying first in January and plates ending in 0 paying last in October. Missing the payment deadline results in a daily fine of 0.33% plus Selic interest rate and a 20% penalty after 60 days.
          </p>

          <h2>IPVA Exemptions and Special Cases (Isencoes e Casos Especiais)</h2>
          <p>
            Brazil offers several IPVA exemptions depending on the state. The most common exemption is for older vehicles: in Sao Paulo, vehicles manufactured more than 20 years ago are exempt, while in states like Bahia and Ceara the threshold is 15 years. Electric vehicles (veiculos eletricos) have been gaining IPVA exemptions or reduced rates in many states as part of sustainability initiatives. Other exempt categories include licensed taxis, vehicles adapted for people with disabilities (PCD), diplomatic vehicles, government-owned vehicles, and agricultural machinery. Some states also exempt public transportation buses, ambulances, and fire trucks.
          </p>

          <h2>How to Calculate IPVA (Como Calcular o IPVA)</h2>
          <p>
            The IPVA calculation formula is straightforward: IPVA = Vehicle FIPE Value x State Rate. For example, a car valued at R$ 50,000 registered in Sao Paulo (4% rate) would have an IPVA of R$ 2,000. The same car in Santa Catarina (2% rate) would only pay R$ 1,000 in IPVA. To find your vehicle&apos;s FIPE value, you can consult the official FIPE table (Tabela FIPE) published by the Fundacao Instituto de Pesquisas Economicas. Use our calculadora IPVA 2026 above to quickly calculate your IPVA for any state and compare costs across all 26 states plus the Distrito Federal.
          </p>

          <h2>Tips for Managing IPVA (Dicas para Gerenciar o IPVA)</h2>
          <p>
            Always pay IPVA on time to avoid fines and penalties. If your state offers an early payment discount, consider paying a vista to save 3-5% on the total amount. Keep in mind that driving without paying IPVA results in a traffic violation fine, and the vehicle can be seized by authorities. If you are registering a vehicle in a new state, the IPVA rate of the new state will apply from the following year. When buying a used vehicle, check if the previous owner has any pending IPVA debts, as unpaid IPVA follows the vehicle, not the owner. You can verify IPVA status through each state&apos;s DETRAN (Departamento Estadual de Transito) website or the SEFAZ (Secretaria da Fazenda) portal.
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
            name: "Brazil IPVA Calculator 2026 - Calculadora IPVA",
            description: META.description,
            url: `${SITE_URL}/tools/brazil-ipva-calculator`,
            applicationCategory: "FinanceApplication",
            operatingSystem: "Any",
            offers: { "@type": "Offer", price: "0", priceCurrency: "BRL" },
            publisher: {
              "@type": "Organization",
              name: SITE_NAME,
              url: SITE_URL,
            },
          }),
        }}
      />
    </>
  );
}
