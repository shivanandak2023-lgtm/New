"use client";

import { useState } from "react";
import { SITE_NAME, SITE_URL } from "@/lib/constants";

const META = {
  title: "Kindergeld Rechner 2026 — Kindergeld berechnen",
  description:
    "Berechnen Sie Ihr Kindergeld 2026: €250 pro Kind pro Monat. Vergleich mit Kinderfreibetrag (€9.540). Kostenloser Kindergeld Rechner mit Günstigerprüfung.",
  keywords:
    "Kindergeld Rechner, Kindergeld 2026, Kindergeld berechnen, Kindergeld Höhe, Kinderfreibetrag Rechner",
};

const KINDERGELD_PRO_KIND = 250; // EUR pro Kind pro Monat seit 2025
const KINDERFREIBETRAG = 6612; // EUR pro Kind 2026
const BETREUUNGSFREIBETRAG = 2928; // EUR pro Kind 2026
const GESAMT_FREIBETRAG = KINDERFREIBETRAG + BETREUUNGSFREIBETRAG; // 9540

type ChildStatus = "unter18" | "ausbildung" | "behinderung";

interface ChildInfo {
  alter: number;
  status: ChildStatus;
}

interface Result {
  kinder: ChildInfo[];
  berechtigteKinder: number;
  monatlichesKindergeld: number;
  jaehrlichesKindergeld: number;
  freibetragGesamt: number;
  steuerersparnisEst: number;
  kindergeldBesser: boolean;
  grenzsteuersatz: number;
  endAlter: { kind: number; endeAlter: number; grund: string }[];
}

function berechneGrenzsteuersatz(einkommen: number): number {
  // German income tax brackets 2026 (approximation)
  if (einkommen <= 11784) return 0;
  if (einkommen <= 17005) return 14;
  if (einkommen <= 66760) return 24; // average marginal in this zone ~24%
  if (einkommen <= 277825) return 42;
  return 45;
}

function berechneSteuerlast(einkommen: number): number {
  // Simplified German progressive tax 2026
  if (einkommen <= 11784) return 0;
  let steuer = 0;
  if (einkommen > 277825) {
    steuer += (einkommen - 277825) * 0.45;
    einkommen = 277825;
  }
  if (einkommen > 66760) {
    steuer += (einkommen - 66760) * 0.42;
    einkommen = 66760;
  }
  if (einkommen > 17005) {
    // Progressive zone 2: ~24% average
    steuer += (einkommen - 17005) * 0.2397 + 1015;
    einkommen = 17005;
  }
  if (einkommen > 11784) {
    // Progressive zone 1: ~14-24%
    steuer += (einkommen - 11784) * 0.14;
  }
  return steuer;
}

export default function KindergeldRechnerPage() {
  const [anzahlKinder, setAnzahlKinder] = useState<number>(1);
  const [kinder, setKinder] = useState<ChildInfo[]>([{ alter: 3, status: "unter18" }]);
  const [einkommen, setEinkommen] = useState<string>("50000");
  const [result, setResult] = useState<Result | null>(null);

  function handleAnzahlChange(n: number) {
    const val = Math.max(1, Math.min(10, n));
    setAnzahlKinder(val);
    const newKinder: ChildInfo[] = [];
    for (let i = 0; i < val; i++) {
      newKinder.push(kinder[i] || { alter: 0, status: "unter18" });
    }
    setKinder(newKinder);
  }

  function updateKind(index: number, field: keyof ChildInfo, value: number | string) {
    const updated = [...kinder];
    if (field === "alter") {
      updated[index] = { ...updated[index], alter: Number(value) };
    } else {
      updated[index] = { ...updated[index], status: value as ChildStatus };
    }
    setKinder(updated);
  }

  function berechnen() {
    const jahresEinkommen = parseFloat(einkommen) || 0;

    // Determine eligible children
    let berechtigteKinder = 0;
    const endAlter: { kind: number; endeAlter: number; grund: string }[] = [];

    kinder.forEach((kind, i) => {
      let berechtigt = false;
      let endeAlter = 18;
      let grund = "Kindergeld endet automatisch mit 18";

      if (kind.alter < 18) {
        berechtigt = true;
        endeAlter = 18;
        grund = "Kindergeld bis zum 18. Geburtstag (automatisch)";
      } else if (kind.alter < 25 && kind.status === "ausbildung") {
        berechtigt = true;
        endeAlter = 25;
        grund = "Kindergeld bis 25 (in Ausbildung/Studium)";
      } else if (kind.status === "behinderung") {
        berechtigt = true;
        endeAlter = -1;
        grund = "Kindergeld ohne Altersgrenze (Behinderung vor dem 25. Lebensjahr)";
      }

      if (berechtigt) {
        berechtigteKinder++;
      }

      endAlter.push({
        kind: i + 1,
        endeAlter,
        grund: berechtigt ? grund : "Kein Anspruch auf Kindergeld (Alter/Status)",
      });
    });

    const monatlichesKindergeld = berechtigteKinder * KINDERGELD_PRO_KIND;
    const jaehrlichesKindergeld = monatlichesKindergeld * 12;

    // Kinderfreibetrag calculation
    const freibetragGesamt = berechtigteKinder * GESAMT_FREIBETRAG;
    const steuerOhne = berechneSteuerlast(jahresEinkommen);
    const steuerMit = berechneSteuerlast(Math.max(0, jahresEinkommen - freibetragGesamt));
    const steuerersparnisEst = steuerOhne - steuerMit;

    // Soli (5.5% of ESt if above Freigrenze)
    const soliOhne = steuerOhne > 18130 ? steuerOhne * 0.055 : 0;
    const soliMit = steuerMit > 18130 ? steuerMit * 0.055 : 0;
    const soliErsparnis = soliOhne - soliMit;
    const gesamtErsparnis = steuerersparnisEst + soliErsparnis;

    const kindergeldBesser = jaehrlichesKindergeld >= gesamtErsparnis;
    const grenzsteuersatz = berechneGrenzsteuersatz(jahresEinkommen);

    setResult({
      kinder,
      berechtigteKinder,
      monatlichesKindergeld,
      jaehrlichesKindergeld,
      freibetragGesamt,
      steuerersparnisEst: gesamtErsparnis,
      kindergeldBesser,
      grenzsteuersatz,
      endAlter,
    });
  }

  const fmt = (n: number) =>
    new Intl.NumberFormat("de-DE", {
      style: "currency",
      currency: "EUR",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(n);

  const fmtExact = (n: number) =>
    new Intl.NumberFormat("de-DE", {
      style: "currency",
      currency: "EUR",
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
      <meta property="og:url" content={`${SITE_URL}/tools/de-kindergeld`} />
      <meta name="twitter:card" content="summary" />
      <meta name="twitter:title" content={META.title} />
      <meta name="twitter:description" content={META.description} />

      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-6">
          <a href="/" className="text-sm text-[var(--primary)] hover:underline">&larr; Alle Tools</a>
        </div>

        <h1 className="text-3xl font-extrabold mb-2">Kindergeld Rechner 2026 &mdash; Kindergeld berechnen</h1>
        <p className="text-[var(--muted)] mb-8">
          Berechnen Sie Ihr Kindergeld 2026 und vergleichen Sie es mit dem Kinderfreibetrag.
          Seit 2025 betr&auml;gt das Kindergeld einheitlich &euro;250 pro Kind pro Monat.
        </p>

        <div className="ad-placeholder mb-8">Advertisement</div>

        {/* Input Section */}
        <div className="tool-card mb-8">
          <h2 className="text-lg font-bold mb-4">Angaben zu Ihren Kindern</h2>

          <div className="mb-4">
            <label className="block text-sm font-medium mb-1">Anzahl der Kinder</label>
            <input
              type="number"
              value={anzahlKinder}
              onChange={(e) => handleAnzahlChange(parseInt(e.target.value) || 1)}
              className="input-field"
              min="1"
              max="10"
            />
          </div>

          <div className="space-y-4 mb-6">
            {kinder.map((kind, i) => (
              <div key={i} className="p-4 border border-[var(--card-border)] rounded-lg bg-[var(--muted-bg)]">
                <p className="font-semibold mb-2">Kind {i + 1}</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Alter (Jahre)</label>
                    <input
                      type="number"
                      value={kind.alter}
                      onChange={(e) => updateKind(i, "alter", parseInt(e.target.value) || 0)}
                      className="input-field"
                      min="0"
                      max="30"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Status</label>
                    <select
                      value={kind.status}
                      onChange={(e) => updateKind(i, "status", e.target.value)}
                      className="input-field"
                    >
                      <option value="unter18">Unter 18 / Schule</option>
                      <option value="ausbildung">In Ausbildung / Studium (bis 25)</option>
                      <option value="behinderung">Behinderung (vor dem 25. Lebensjahr)</option>
                    </select>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium mb-1">
              Jahreseinkommen der Eltern (brutto, f&uuml;r Freibetrag-Vergleich)
            </label>
            <input
              type="number"
              value={einkommen}
              onChange={(e) => setEinkommen(e.target.value)}
              className="input-field"
              placeholder="z. B. 50000"
              min="0"
            />
            <p className="text-xs text-[var(--muted)] mt-1">
              Zu versteuerndes Einkommen f&uuml;r die G&uuml;nstigerpr&uuml;fung (Kindergeld vs. Kinderfreibetrag).
            </p>
          </div>

          <button onClick={berechnen} className="btn-primary mt-4">Kindergeld berechnen</button>
        </div>

        {/* Results */}
        {result && (
          <div className="mb-8">
            {/* Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
              <div className="result-card text-center">
                <p className="text-sm text-[var(--muted)] mb-1">Monatliches Kindergeld</p>
                <p className="text-2xl font-bold text-[var(--primary)]">{fmtExact(result.monatlichesKindergeld)}</p>
                <p className="text-xs text-[var(--muted)] mt-1">
                  f&uuml;r {result.berechtigteKinder} berechtigte{result.berechtigteKinder === 1 ? "s Kind" : " Kinder"}
                </p>
              </div>
              <div className="result-card text-center" style={{ background: "#f0fdf4", borderColor: "#bbf7d0" }}>
                <p className="text-sm text-[var(--muted)] mb-1">J&auml;hrliches Kindergeld</p>
                <p className="text-2xl font-bold text-green-700">{fmtExact(result.jaehrlichesKindergeld)}</p>
                <p className="text-xs text-[var(--muted)] mt-1">12 Monate &times; {fmtExact(result.monatlichesKindergeld)}</p>
              </div>
              <div className="result-card text-center">
                <p className="text-sm text-[var(--muted)] mb-1">Steuerersparnis Freibetrag</p>
                <p className="text-2xl font-bold">{fmtExact(result.steuerersparnisEst)}</p>
                <p className="text-xs text-[var(--muted)] mt-1">bei Grenzsteuersatz ~{result.grenzsteuersatz}%</p>
              </div>
            </div>

            {/* Guenstigerpruefung */}
            <div className="tool-card mb-6">
              <h2 className="text-lg font-bold mb-4">G&uuml;nstigerpr&uuml;fung: Kindergeld vs. Kinderfreibetrag</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="bg-[var(--muted-bg)]">
                      <th className="border border-[var(--card-border)] px-3 py-2 text-left">Variante</th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-right">J&auml;hrlicher Vorteil</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className={`hover:bg-[var(--muted-bg)] ${result.kindergeldBesser ? "bg-green-50" : ""}`}>
                      <td className="border border-[var(--card-border)] px-3 py-2 font-medium">
                        Kindergeld
                        {result.kindergeldBesser && <span className="ml-2 text-xs text-green-700 font-bold">BESSER</span>}
                      </td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right font-bold text-[var(--primary)]">
                        {fmtExact(result.jaehrlichesKindergeld)}
                      </td>
                    </tr>
                    <tr className={`hover:bg-[var(--muted-bg)] ${!result.kindergeldBesser ? "bg-green-50" : ""}`}>
                      <td className="border border-[var(--card-border)] px-3 py-2 font-medium">
                        Kinderfreibetrag ({fmt(GESAMT_FREIBETRAG)} &times; {result.berechtigteKinder})
                        {!result.kindergeldBesser && <span className="ml-2 text-xs text-green-700 font-bold">BESSER</span>}
                      </td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right font-bold">
                        {fmtExact(result.steuerersparnisEst)}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded text-sm">
                <strong>Hinweis zur G&uuml;nstigerpr&uuml;fung:</strong> Das Finanzamt pr&uuml;ft automatisch, ob Kindergeld
                oder der Kinderfreibetrag f&uuml;r Sie g&uuml;nstiger ist. Sie m&uuml;ssen nichts extra beantragen.
                Bei h&ouml;heren Einkommen (ab ca. &euro;75.000 bei einem Kind) lohnt sich der Freibetrag
                mehr als das Kindergeld. Die Differenz erhalten Sie &uuml;ber die Steuererkl&auml;rung zur&uuml;ck.
              </div>
            </div>

            {/* Kindergeld Details per Child */}
            <div className="tool-card mb-6">
              <h2 className="text-lg font-bold mb-4">Kindergeld pro Kind</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="bg-[var(--muted-bg)]">
                      <th className="border border-[var(--card-border)] px-3 py-2 text-left">Kind</th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-right">Alter</th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-right">Monatlich</th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-right">J&auml;hrlich</th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-left">Ende / Anmerkung</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.endAlter.map((ea, i) => {
                      const berechtigt = ea.grund.startsWith("Kein") ? false : true;
                      return (
                        <tr key={i} className="hover:bg-[var(--muted-bg)]">
                          <td className="border border-[var(--card-border)] px-3 py-2 font-medium">Kind {ea.kind}</td>
                          <td className="border border-[var(--card-border)] px-3 py-2 text-right">
                            {kinder[i]?.alter} Jahre
                          </td>
                          <td className="border border-[var(--card-border)] px-3 py-2 text-right">
                            {berechtigt ? fmtExact(KINDERGELD_PRO_KIND) : <span className="text-red-500">&euro;0,00</span>}
                          </td>
                          <td className="border border-[var(--card-border)] px-3 py-2 text-right">
                            {berechtigt ? fmtExact(KINDERGELD_PRO_KIND * 12) : <span className="text-red-500">&euro;0,00</span>}
                          </td>
                          <td className="border border-[var(--card-border)] px-3 py-2 text-xs">
                            {ea.grund}
                          </td>
                        </tr>
                      );
                    })}
                    <tr className="bg-blue-50 font-bold">
                      <td className="border border-[var(--card-border)] px-3 py-2" colSpan={2}>Gesamt</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right text-[var(--primary)]">
                        {fmtExact(result.monatlichesKindergeld)}
                      </td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right text-[var(--primary)]">
                        {fmtExact(result.jaehrlichesKindergeld)}
                      </td>
                      <td className="border border-[var(--card-border)] px-3 py-2"></td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Freibetrag Detail */}
            <div className="tool-card mb-6">
              <h2 className="text-lg font-bold mb-4">Kinderfreibetrag 2026 &mdash; Aufschl&uuml;sselung</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="bg-[var(--muted-bg)]">
                      <th className="border border-[var(--card-border)] px-3 py-2 text-left">Komponente</th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-right">Pro Kind</th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-right">Gesamt ({result.berechtigteKinder} Kinder)</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="hover:bg-[var(--muted-bg)]">
                      <td className="border border-[var(--card-border)] px-3 py-2">Kinderfreibetrag</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right">{fmt(KINDERFREIBETRAG)}</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right">{fmt(KINDERFREIBETRAG * result.berechtigteKinder)}</td>
                    </tr>
                    <tr className="hover:bg-[var(--muted-bg)]">
                      <td className="border border-[var(--card-border)] px-3 py-2">Betreuungsfreibetrag (BEA)</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right">{fmt(BETREUUNGSFREIBETRAG)}</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right">{fmt(BETREUUNGSFREIBETRAG * result.berechtigteKinder)}</td>
                    </tr>
                    <tr className="bg-blue-50 font-bold">
                      <td className="border border-[var(--card-border)] px-3 py-2">Gesamter Freibetrag</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right text-[var(--primary)]">{fmt(GESAMT_FREIBETRAG)}</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right text-[var(--primary)]">{fmt(result.freibetragGesamt)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p className="text-xs text-[var(--muted)] mt-2">
                Angaben f&uuml;r zusammenveranlagte Ehepartner. Bei Einzelveranlagung halbieren sich die Betr&auml;ge.
              </p>
            </div>

            {/* Age Limits */}
            <div className="tool-card mb-6">
              <h2 className="text-lg font-bold mb-4">Altersgrenzen f&uuml;r Kindergeld</h2>
              <div className="space-y-3">
                <div className="flex items-start gap-3 p-3 bg-[var(--muted-bg)] rounded">
                  <span className="text-xl">&#x1F476;</span>
                  <div>
                    <p className="font-semibold">Bis 18 Jahre &mdash; automatisch</p>
                    <p className="text-sm text-[var(--muted)]">
                      Jedes Kind erh&auml;lt Kindergeld von Geburt bis zum 18. Geburtstag, ohne
                      besondere Nachweise.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-3 bg-[var(--muted-bg)] rounded">
                  <span className="text-xl">&#x1F393;</span>
                  <div>
                    <p className="font-semibold">Bis 25 Jahre &mdash; in Ausbildung/Studium</p>
                    <p className="text-sm text-[var(--muted)]">
                      Wenn das Kind eine Berufsausbildung, ein Studium oder ein Freiwilliges Soziales/
                      &Ouml;kologisches Jahr absolviert, wird Kindergeld bis zum 25. Geburtstag gezahlt.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-3 bg-[var(--muted-bg)] rounded">
                  <span className="text-xl">&#x267F;</span>
                  <div>
                    <p className="font-semibold">Ohne Altersgrenze &mdash; bei Behinderung</p>
                    <p className="text-sm text-[var(--muted)]">
                      Kinder mit Behinderung, die sich nicht selbst unterhalten k&ouml;nnen, erhalten
                      Kindergeld ohne Altersgrenze, sofern die Behinderung vor dem 25. Lebensjahr
                      eingetreten ist.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Antrag Tips */}
            <div className="tool-card mb-6">
              <h2 className="text-lg font-bold mb-4">Kindergeld beantragen &mdash; Tipps</h2>
              <div className="space-y-3 text-sm">
                <div className="flex items-start gap-2">
                  <span className="font-bold text-[var(--primary)]">1.</span>
                  <p>
                    <strong>Zust&auml;ndige Stelle:</strong> Den Antrag stellen Sie bei der Familienkasse
                    der Bundesagentur f&uuml;r Arbeit. F&uuml;r Angeh&ouml;rige des &ouml;ffentlichen
                    Dienstes ist die Dienststelle des Arbeitgebers zust&auml;ndig.
                  </p>
                </div>
                <div className="flex items-start gap-2">
                  <span className="font-bold text-[var(--primary)]">2.</span>
                  <p>
                    <strong>Antragstellung:</strong> Online &uuml;ber &bdquo;Kindergeld Digital&ldquo;
                    (www.arbeitsagentur.de) oder per Post mit dem Formular KG 1.
                  </p>
                </div>
                <div className="flex items-start gap-2">
                  <span className="font-bold text-[var(--primary)]">3.</span>
                  <p>
                    <strong>Steuer-ID:</strong> Sie ben&ouml;tigen die Steuer-Identifikationsnummer
                    des Kindes und des antragstellenden Elternteils.
                  </p>
                </div>
                <div className="flex items-start gap-2">
                  <span className="font-bold text-[var(--primary)]">4.</span>
                  <p>
                    <strong>R&uuml;ckwirkend:</strong> Kindergeld kann maximal 6 Monate r&uuml;ckwirkend
                    beantragt werden. Stellen Sie den Antrag daher m&ouml;glichst zeitnah nach der Geburt.
                  </p>
                </div>
                <div className="flex items-start gap-2">
                  <span className="font-bold text-[var(--primary)]">5.</span>
                  <p>
                    <strong>Auszahlung:</strong> Das Kindergeld wird monatlich auf das angegebene Konto
                    &uuml;berwiesen. Die &Uuml;berweisungstermine h&auml;ngen von Ihrer Kindergeldnummer ab.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="ad-placeholder mb-8">Advertisement</div>

        {/* SEO Content */}
        <div className="seo-content tool-card">
          <h2>Was ist Kindergeld und wer hat Anspruch?</h2>
          <p>
            Das Kindergeld ist eine staatliche Leistung in Deutschland, die Familien finanziell unterst&uuml;tzen
            soll. Es wird an alle Eltern gezahlt, die ihren Wohnsitz oder gew&ouml;hnlichen Aufenthalt in
            Deutschland haben. Seit dem 1. Januar 2025 betr&auml;gt das Kindergeld einheitlich 250 Euro pro
            Kind pro Monat &mdash; unabh&auml;ngig von der Anzahl der Kinder. Zuvor gab es gestaffelte
            Betr&auml;ge, bei denen das dritte und vierte Kind h&ouml;here S&auml;tze erhielten. Diese Regelung
            gilt auch f&uuml;r das Jahr 2026 fort. Anspruch haben nicht nur leibliche Eltern, sondern auch
            Adoptiv-, Stief- und Pflegeeltern sowie Gro&szlig;eltern, wenn das Kind in ihrem Haushalt lebt.
            Der Kindergeld Rechner 2026 auf dieser Seite hilft Ihnen, Ihren Anspruch schnell und einfach
            zu berechnen und mit dem Kinderfreibetrag zu vergleichen.
          </p>

          <h2>Kindergeld 2026: H&ouml;he und &Auml;nderungen</h2>
          <p>
            Die Kindergeld H&ouml;he 2026 betr&auml;gt weiterhin 250 Euro monatlich f&uuml;r jedes Kind. Diese
            Vereinheitlichung wurde mit dem Inflationsausgleichsgesetz eingef&uuml;hrt und l&ouml;ste die
            bisherigen gestaffelten S&auml;tze ab. F&uuml;r eine Familie mit zwei Kindern bedeutet das 500 Euro
            pro Monat bzw. 6.000 Euro pro Jahr. Bei drei Kindern sind es 750 Euro monatlich und 9.000 Euro
            j&auml;hrlich. Das Kindergeld wird in der Regel von der Familienkasse der Bundesagentur f&uuml;r
            Arbeit ausgezahlt und ist steuerfrei. Es wird allerdings bei der Einkommensteuer mit dem
            Kinderfreibetrag verrechnet &mdash; das Finanzamt pr&uuml;ft automatisch, welche Variante f&uuml;r
            Sie g&uuml;nstiger ist (G&uuml;nstigerpr&uuml;fung).
          </p>

          <h2>Kinderfreibetrag 2026: Lohnt er sich f&uuml;r Sie?</h2>
          <p>
            Der Kinderfreibetrag ist eine Alternative zum Kindergeld und wird bei der Einkommensteuererkl&auml;rung
            ber&uuml;cksichtigt. Er besteht aus zwei Teilen: dem eigentlichen Kinderfreibetrag von 6.612 Euro
            und dem Freibetrag f&uuml;r Betreuungs-, Erziehungs- und Ausbildungsbedarf (BEA) von 2.928 Euro &mdash;
            zusammen also 9.540 Euro pro Kind f&uuml;r zusammenveranlagte Eltern. Das Finanzamt zieht bei der
            G&uuml;nstigerpr&uuml;fung das bereits gezahlte Kindergeld von der Steuerersparnis durch den
            Freibetrag ab. Erst wenn die Steuerersparnis h&ouml;her ist als das erhaltene Kindergeld, profitieren
            Sie vom Freibetrag. Dies ist typischerweise bei einem zu versteuernden Einkommen ab ca. 75.000 Euro
            (bei einem Kind) der Fall. Unser Kindergeld Rechner berechnet automatisch, welche Variante f&uuml;r
            Ihr Einkommen g&uuml;nstiger ist.
          </p>

          <h2>Kindergeld beantragen: So geht&rsquo;s</h2>
          <p>
            Der Antrag auf Kindergeld wird bei der zust&auml;ndigen Familienkasse gestellt. F&uuml;r die meisten
            Familien ist das die Familienkasse der Bundesagentur f&uuml;r Arbeit. Seit einigen Jahren k&ouml;nnen
            Sie den Antrag auch online &uuml;ber das Portal &bdquo;Kindergeld Digital&ldquo; einreichen. Ben&ouml;tigt
            werden die Steuer-Identifikationsnummern der Eltern und des Kindes sowie die Geburtsurkunde. Das
            Kindergeld wird r&uuml;ckwirkend f&uuml;r maximal sechs Monate vor Antragstellung gew&auml;hrt.
            Wichtig ist, dass Sie &Auml;nderungen (z. B. Umzug, Ausbildungsbeginn des Kindes) der Familienkasse
            zeitnah mitteilen. Bei volljahrigen Kindern in Ausbildung oder Studium m&uuml;ssen Sie regelm&auml;&szlig;ig
            Nachweise einreichen, damit das Kindergeld weiter gezahlt wird. F&uuml;r Kinder mit Behinderung
            gilt eine unbegrenzte Bezugsdauer, sofern die Behinderung vor dem 25. Lebensjahr eingetreten ist
            und das Kind sich nicht selbst unterhalten kann.
          </p>

          <h2>H&auml;ufige Fragen zum Kindergeld 2026</h2>
          <p>
            <strong>Wie hoch ist das Kindergeld 2026?</strong> Das Kindergeld betr&auml;gt 250 Euro pro Kind
            pro Monat, einheitlich f&uuml;r alle Kinder. <strong>Bis wann wird Kindergeld gezahlt?</strong> Grunds&auml;tzlich
            bis zum 18. Geburtstag, bei Ausbildung oder Studium bis zum 25. Geburtstag, und bei Behinderung
            (vor dem 25. Lebensjahr) ohne zeitliche Begrenzung. <strong>Was ist die G&uuml;nstigerpr&uuml;fung?</strong> Das
            Finanzamt vergleicht automatisch den Steuervorteil des Kinderfreibetrags mit dem erhaltenen Kindergeld.
            Ist der Freibetrag g&uuml;nstiger, erhalten Sie die Differenz &uuml;ber die Steuererkl&auml;rung.
            <strong> Wann lohnt sich der Kinderfreibetrag?</strong> Ab einem zu versteuernden Einkommen von
            ca. 75.000 Euro (bei einem Kind, zusammenveranlagt) ist der Freibetrag vorteilhafter als das
            Kindergeld. F&uuml;r Familien mit niedrigem oder mittlerem Einkommen ist das Kindergeld fast immer
            die bessere Option. Nutzen Sie unseren Kindergeld Rechner, um Ihren pers&ouml;nlichen Vorteil
            schnell und kostenlos zu berechnen.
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
            name: "Kindergeld Rechner 2026",
            description: META.description,
            url: `${SITE_URL}/tools/de-kindergeld`,
            applicationCategory: "FinanceApplication",
            operatingSystem: "Any",
            inLanguage: "de",
            offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" },
          }),
        }}
      />
    </>
  );
}
