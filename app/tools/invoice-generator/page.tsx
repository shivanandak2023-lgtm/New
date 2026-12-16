"use client";

import { useState, useRef, useEffect, useMemo } from "react";
import { SITE_NAME, SITE_URL } from "@/lib/constants";
import CurrencySelector from "@/components/CurrencySelector";
import { getCurrencyFromStorage, type Currency } from "@/lib/currency";

const META = {
  title: "Free Invoice Generator - Create & Download PDF Invoices",
  description:
    "Free online invoice generator with 5 professional templates. Create invoices with logo, accent colors, discounts, live preview, and download as PDF. No signup required.",
  keywords:
    "invoice generator, free invoice maker, create invoice online, invoice template, bill generator, pdf invoice, professional invoice, invoice with logo",
};

type TemplateId = "classic" | "modern" | "creative" | "minimal" | "professional";

const TEMPLATES: { id: TemplateId; name: string; colors: [string, string, string] }[] = [
  { id: "classic", name: "Classic", colors: ["#ffffff", "#000000", "#f5f5f5"] },
  { id: "modern", name: "Modern", colors: ["#2563eb", "#ffffff", "#eff6ff"] },
  { id: "creative", name: "Creative", colors: ["#e11d48", "#fbbf24", "#fef3c7"] },
  { id: "minimal", name: "Minimal", colors: ["#ffffff", "#d1d5db", "#f9fafb"] },
  { id: "professional", name: "Professional", colors: ["#1e293b", "#ffffff", "#f1f5f9"] },
];

const ACCENT_COLORS = [
  { name: "Blue", hex: "#2563eb" },
  { name: "Green", hex: "#16a34a" },
  { name: "Red", hex: "#dc2626" },
  { name: "Purple", hex: "#9333ea" },
  { name: "Orange", hex: "#ea580c" },
  { name: "Teal", hex: "#0d9488" },
];

const PAYMENT_METHODS = ["Bank Transfer", "PayPal", "Cash", "Credit Card", "Check", "Crypto", "Other"];

interface InvoiceItem {
  id: number;
  description: string;
  quantity: string;
  rate: string;
}

let nextItemId = 1;
function makeItem(): InvoiceItem {
  return { id: nextItemId++, description: "", quantity: "1", rate: "" };
}

function esc(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

/* ---- Template CSS generators ---- */
function getTemplateCSS(t: TemplateId, accent: string): string {
  const shared = `* { margin:0; padding:0; box-sizing:border-box; } body { padding:40px; max-width:800px; margin:0 auto; color:#1e293b; } .amount { text-align:right; } .totals { display:flex; justify-content:flex-end; margin-bottom:30px; } .totals table { width:280px; } .totals td { border:none; padding:6px 12px; } .notes { padding:16px; border-radius:8px; font-size:13px; color:#64748b; } .notes h4 { font-size:12px; text-transform:uppercase; letter-spacing:1px; margin-bottom:8px; } .logo { max-height:60px; max-width:180px; object-fit:contain; margin-bottom:8px; } .payment-info { font-size:13px; color:#64748b; margin-bottom:20px; } @media print { body { padding:20px; } }`;

  if (t === "classic") return `${shared}
body { font-family:Georgia,'Times New Roman',serif; }
.header { display:flex; justify-content:space-between; margin-bottom:40px; border-bottom:2px solid #000; padding-bottom:16px; }
.header h1 { font-size:32px; letter-spacing:4px; }
.header .info p { margin-bottom:4px; font-size:14px; } .header .info { text-align:right; }
.parties { display:flex; justify-content:space-between; margin-bottom:30px; }
.parties .party { width:45%; } .parties .party h3 { font-size:12px; text-transform:uppercase; letter-spacing:1px; color:#666; margin-bottom:8px; }
.parties .party p { font-size:14px; margin-bottom:2px; } .parties .party .name { font-weight:700; font-size:16px; }
table { width:100%; border-collapse:collapse; margin-bottom:20px; }
th { text-align:left; padding:10px; font-size:12px; text-transform:uppercase; border-top:1px solid #000; border-bottom:1px solid #000; }
td { padding:10px; border-bottom:1px solid #ccc; font-size:14px; }
.totals .total-row { font-size:18px; font-weight:700; border-top:2px solid #000; }
.notes { background:#f9f9f9; }
.discount-row { color:#666; }`;

  if (t === "modern") return `${shared}
body { font-family:system-ui,-apple-system,'Segoe UI',sans-serif; }
.header { background:linear-gradient(135deg,${accent},${accent}dd); color:#fff; padding:30px; border-radius:12px; margin-bottom:30px; display:flex; justify-content:space-between; align-items:flex-start; }
.header h1 { font-size:28px; } .header .info { text-align:right; } .header .info p { margin-bottom:4px; font-size:14px; opacity:0.9; } .header .info strong { color:#fff; }
.header .logo { filter:brightness(0) invert(1); }
.parties { display:flex; justify-content:space-between; margin-bottom:30px; background:#f8fafc; padding:20px; border-radius:10px; }
.parties .party { width:45%; } .parties .party h3 { font-size:12px; text-transform:uppercase; letter-spacing:1px; color:${accent}; margin-bottom:8px; }
.parties .party p { font-size:14px; margin-bottom:2px; } .parties .party .name { font-weight:600; font-size:16px; }
table { width:100%; border-collapse:collapse; margin-bottom:20px; }
thead { background:${accent}; color:#fff; } th { padding:12px; font-size:12px; text-transform:uppercase; letter-spacing:0.5px; text-align:left; }
td { padding:12px; border-bottom:1px solid #e2e8f0; font-size:14px; }
.totals .total-row { font-size:18px; font-weight:700; color:${accent}; border-top:2px solid ${accent}; }
.notes { background:#eff6ff; border-radius:10px; }
.discount-row { color:${accent}; }`;

  if (t === "creative") return `${shared}
body { font-family:'Segoe UI',system-ui,sans-serif; }
.header { position:relative; background:${accent}; color:#fff; padding:30px 30px 30px 30px; margin-bottom:30px; overflow:hidden; }
.header::after { content:''; position:absolute; top:0; right:-50px; width:200px; height:100%; background:rgba(255,255,255,0.1); transform:skewX(-15deg); }
.header h1 { font-size:30px; font-weight:900; } .header .info { text-align:right; position:relative; z-index:1; } .header .info p { margin-bottom:4px; font-size:14px; opacity:0.9; } .header .info strong { color:#fff; }
.header { display:flex; justify-content:space-between; align-items:flex-start; }
.parties { display:flex; justify-content:space-between; margin-bottom:30px; }
.parties .party { width:45%; padding:16px; background:#fef3c7; border-radius:8px; }
.parties .party h3 { font-size:12px; text-transform:uppercase; color:${accent}; letter-spacing:1px; margin-bottom:8px; }
.parties .party p { font-size:14px; margin-bottom:2px; } .parties .party .name { font-weight:700; font-size:16px; }
table { width:100%; border-collapse:collapse; margin-bottom:20px; }
th { text-align:left; padding:12px; font-size:12px; text-transform:uppercase; background:${accent}; color:#fff; }
td { padding:12px; font-size:14px; }
tr:nth-child(even) td { background:#fef9ee; }
tr:nth-child(odd) td { background:#fff; }
.totals .total-row { font-size:20px; font-weight:800; color:${accent}; border-top:3px solid ${accent}; }
.notes { background:#fef3c7; border-left:4px solid ${accent}; border-radius:0 8px 8px 0; }
.discount-row { color:${accent}; }`;

  if (t === "minimal") return `${shared}
body { font-family:system-ui,-apple-system,sans-serif; color:#374151; }
.header { display:flex; justify-content:space-between; margin-bottom:50px; padding-bottom:20px; }
.header h1 { font-size:22px; font-weight:300; letter-spacing:6px; color:#9ca3af; text-transform:uppercase; }
.header .info { text-align:right; } .header .info p { margin-bottom:4px; font-size:13px; color:#9ca3af; } .header .info strong { color:#374151; font-weight:500; }
.parties { display:flex; justify-content:space-between; margin-bottom:40px; }
.parties .party { width:45%; } .parties .party h3 { font-size:11px; text-transform:uppercase; letter-spacing:2px; color:#d1d5db; margin-bottom:10px; font-weight:400; }
.parties .party p { font-size:14px; margin-bottom:2px; color:#6b7280; } .parties .party .name { font-weight:500; font-size:15px; color:#374151; }
table { width:100%; border-collapse:collapse; margin-bottom:20px; }
th { text-align:left; padding:12px 8px; font-size:11px; text-transform:uppercase; letter-spacing:1.5px; color:#d1d5db; border-bottom:1px solid #e5e7eb; font-weight:400; }
td { padding:14px 8px; font-size:14px; border-bottom:1px solid #f3f4f6; }
.totals td { padding:8px; }
.totals .total-row { font-size:16px; font-weight:500; color:${accent}; border-top:1px solid #e5e7eb; }
.notes { background:#f9fafb; }
.discount-row { color:#9ca3af; }`;

  /* professional */
  return `${shared}
body { font-family:'Segoe UI',system-ui,sans-serif; }
.header { background:${accent.length > 0 ? '#1e293b' : '#1e293b'}; color:#fff; padding:30px; display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:30px; }
.header h1 { font-size:26px; font-weight:700; } .header .info { text-align:right; } .header .info p { margin-bottom:4px; font-size:14px; opacity:0.8; } .header .info strong { color:#fff; }
.header .logo { filter:brightness(0) invert(1); }
.parties { display:flex; justify-content:space-between; margin-bottom:30px; border:1px solid #e2e8f0; padding:20px; }
.parties .party { width:45%; } .parties .party h3 { font-size:12px; text-transform:uppercase; letter-spacing:1px; color:${accent}; margin-bottom:8px; border-bottom:2px solid ${accent}; display:inline-block; padding-bottom:4px; }
.parties .party p { font-size:14px; margin-bottom:2px; } .parties .party .name { font-weight:600; font-size:16px; }
table { width:100%; border-collapse:collapse; margin-bottom:20px; border:1px solid #e2e8f0; }
thead { background:#1e293b; color:#fff; } th { padding:12px; font-size:12px; text-transform:uppercase; text-align:left; letter-spacing:0.5px; }
td { padding:12px; border-bottom:1px solid #e2e8f0; font-size:14px; }
.totals .total-row { font-size:18px; font-weight:700; color:${accent}; border-top:2px solid #1e293b; }
.notes { background:#f1f5f9; border:1px solid #e2e8f0; }
.discount-row { color:${accent}; }`;
}

export default function InvoiceGeneratorPage() {
  /* existing state */
  const [businessName, setBusinessName] = useState("");
  const [businessAddress, setBusinessAddress] = useState("");
  const [clientName, setClientName] = useState("");
  const [clientAddress, setClientAddress] = useState("");
  const [invoiceNumber, setInvoiceNumber] = useState("INV-001");
  const [invoiceDate, setInvoiceDate] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [items, setItems] = useState<InvoiceItem[]>([makeItem()]);
  const [taxRate, setTaxRate] = useState("0");
  const [notes, setNotes] = useState("");
  const [currency, setCurrency] = useState("$");
  const printRef = useRef<HTMLDivElement>(null);

  /* new state */
  const [template, setTemplate] = useState<TemplateId>("modern");
  const [accentColor, setAccentColor] = useState("#2563eb");
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [businessEmail, setBusinessEmail] = useState("");
  const [businessPhone, setBusinessPhone] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("Bank Transfer");
  const [discount, setDiscount] = useState("");
  const [discountType, setDiscountType] = useState<"percent" | "fixed">("percent");

  // Custom fields
  interface CustomField { id: number; label: string; value: string }
  const [customFields, setCustomFields] = useState<CustomField[]>([]);
  let nextFieldId = useRef(1);
  const addCustomField = () => {
    setCustomFields((prev) => [...prev, { id: nextFieldId.current++, label: "", value: "" }]);
  };
  const updateCustomField = (id: number, key: "label" | "value", val: string) => {
    setCustomFields((prev) => prev.map((f) => (f.id === id ? { ...f, [key]: val } : f)));
  };
  const removeCustomField = (id: number) => {
    setCustomFields((prev) => prev.filter((f) => f.id !== id));
  };

  useEffect(() => {
    setInvoiceDate(new Date().toISOString().split("T")[0]);
  }, []);

  const handleCurrencyChange = (c: Currency) => setCurrency(c.symbol);

  function updateItem(id: number, field: keyof InvoiceItem, value: string) {
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, [field]: value } : item)));
  }
  function addItem() { setItems((prev) => [...prev, makeItem()]); }
  function removeItem(id: number) { if (items.length <= 1) return; setItems((prev) => prev.filter((item) => item.id !== id)); }
  function getItemTotal(item: InvoiceItem) { return (parseFloat(item.quantity) || 0) * (parseFloat(item.rate) || 0); }

  const subtotal = items.reduce((sum, item) => sum + getItemTotal(item), 0);
  const discountAmount = discountType === "percent" ? subtotal * (parseFloat(discount) || 0) / 100 : (parseFloat(discount) || 0);
  const afterDiscount = Math.max(0, subtotal - discountAmount);
  const tax = afterDiscount * (parseFloat(taxRate) || 0) / 100;
  const total = afterDiscount + tax;

  function handleLogoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setLogoUrl(reader.result as string);
    reader.readAsDataURL(file);
  }

  /* Build the invoice HTML used for both preview and print */
  function buildInvoiceHTML(forPrint: boolean): string {
    const css = getTemplateCSS(template, accentColor);
    const logoTag = logoUrl ? `<img class="logo" src="${logoUrl}" alt="Logo" />` : "";
    const contactLines = [businessEmail, businessPhone].filter(Boolean).map((v) => `<p style="font-size:12px;opacity:0.85">${esc(v)}</p>`).join("");
    const clientEmailLine = clientEmail ? `<p style="font-size:13px;color:#64748b">${esc(clientEmail)}</p>` : "";

    const itemsHTML = items.map((item) => `<tr>
      <td>${esc(item.description) || "\u2014"}</td>
      <td class="amount">${item.quantity}</td>
      <td class="amount">${currency}${(parseFloat(item.rate || "0")).toFixed(2)}</td>
      <td class="amount">${currency}${getItemTotal(item).toFixed(2)}</td>
    </tr>`).join("");

    const discountRow = (parseFloat(discount) || 0) > 0
      ? `<tr class="discount-row"><td>Discount${discountType === "percent" ? ` (${discount}%)` : ""}</td><td class="amount">-${currency}${discountAmount.toFixed(2)}</td></tr>` : "";
    const taxRow = parseFloat(taxRate) > 0
      ? `<tr><td>Tax (${taxRate}%)</td><td class="amount">${currency}${tax.toFixed(2)}</td></tr>` : "";
    const paymentLine = paymentMethod ? `<div class="payment-info"><strong>Payment Method:</strong> ${esc(paymentMethod)}</div>` : "";
    const notesBlock = notes ? `<div class="notes"><h4>Notes</h4><p>${esc(notes)}</p></div>` : "";

    return `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Invoice ${esc(invoiceNumber)}</title>
<style>${css}</style></head><body>
<div class="header">
  <div>${logoTag}<h1>INVOICE</h1><p style="margin-top:4px;opacity:0.85">${esc(businessName || "Your Business Name")}</p>
  <p style="font-size:13px;white-space:pre-line;opacity:0.75">${esc(businessAddress)}</p>${contactLines}</div>
  <div class="info"><p>Invoice # <strong>${esc(invoiceNumber)}</strong></p><p>Date: <strong>${invoiceDate}</strong></p>${dueDate ? `<p>Due: <strong>${dueDate}</strong></p>` : ""}</div>
</div>
<div class="parties">
  <div class="party"><h3>Bill To</h3><p class="name">${esc(clientName || "Client Name")}</p>
  <p style="white-space:pre-line;font-size:13px;color:#64748b">${esc(clientAddress)}</p>${clientEmailLine}</div>
  <div class="party"><h3>From</h3><p class="name">${esc(businessName || "Your Business")}</p>
  <p style="white-space:pre-line;font-size:13px;color:#64748b">${esc(businessAddress)}</p></div>
</div>
${customFields.length > 0 ? `<div style="margin-bottom:20px;display:flex;flex-wrap:wrap;gap:16px;font-size:14px">${customFields.filter(f => f.label && f.value).map(f => `<div><span style="color:#64748b">${esc(f.label)}:</span> <strong>${esc(f.value)}</strong></div>`).join("")}</div>` : ""}
<table><thead><tr><th>Description</th><th class="amount">Qty</th><th class="amount">Rate</th><th class="amount">Amount</th></tr></thead>
<tbody>${itemsHTML}</tbody></table>
<div class="totals"><table>
  <tr><td>Subtotal</td><td class="amount">${currency}${subtotal.toFixed(2)}</td></tr>
  ${discountRow}${taxRow}
  <tr class="total-row"><td>Total</td><td class="amount">${currency}${total.toFixed(2)}</td></tr>
</table></div>
${paymentLine}${notesBlock}
</body></html>`;
  }

  const previewHTML = useMemo(() => buildInvoiceHTML(false),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [template, accentColor, logoUrl, businessName, businessAddress, businessEmail, businessPhone,
     clientName, clientAddress, clientEmail, invoiceNumber, invoiceDate, dueDate,
     items, taxRate, discount, discountType, notes, currency, paymentMethod, customFields]);

  function handlePrint() {
    const w = window.open("", "_blank");
    if (!w) return;
    w.document.write(buildInvoiceHTML(true));
    w.document.close();
    setTimeout(() => w.print(), 300);
  }

  return (
    <>
      <title>{META.title} | {SITE_NAME}</title>
      <meta name="description" content={META.description} />
      <meta name="keywords" content={META.keywords} />
      <meta property="og:title" content={META.title} />
      <meta property="og:description" content={META.description} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={`/tools/invoice-generator`} />
      <meta name="twitter:card" content="summary" />
      <meta name="twitter:title" content={META.title} />
      <meta name="twitter:description" content={META.description} />

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-6">
          <a href="/" className="text-sm text-[var(--primary)] hover:underline">&larr; All Tools</a>
        </div>

        <h1 className="text-3xl font-extrabold mb-2">Invoice Generator</h1>
        <p style={{ color: "var(--muted)" }} className="mb-6">
          Create professional invoices with 5 templates, custom colors, and live preview.
        </p>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_420px] gap-6">
        {/* LEFT: Form */}
        <div>

        {/* Template Selector */}
        <div className="tool-card mb-6">
          <h2 className="font-bold text-lg mb-3">Choose Template</h2>
          <div className="flex gap-3 overflow-x-auto pb-2">
            {TEMPLATES.map((t) => (
              <button
                key={t.id}
                onClick={() => setTemplate(t.id)}
                className={`flex-shrink-0 w-28 rounded-lg border-2 p-2 cursor-pointer transition-all ${
                  template === t.id ? "border-[var(--primary)] shadow-lg scale-105" : "border-[var(--card-border)] hover:border-[var(--primary)] opacity-75 hover:opacity-100"
                }`}
              >
                {/* Mini preview thumbnail */}
                <div className="rounded overflow-hidden mb-1" style={{ height: 56, background: t.colors[2] }}>
                  <div style={{ background: t.colors[0], height: 16, borderBottom: `2px solid ${t.colors[1]}` }} />
                  <div className="px-1 mt-1">
                    <div style={{ background: t.colors[1], height: 3, width: "60%", borderRadius: 2, opacity: 0.5 }} />
                    <div style={{ background: t.colors[1], height: 2, width: "80%", borderRadius: 2, opacity: 0.3, marginTop: 3 }} />
                    <div style={{ background: t.colors[1], height: 2, width: "40%", borderRadius: 2, opacity: 0.3, marginTop: 3 }} />
                  </div>
                </div>
                <span className="text-xs font-semibold block text-center" style={{ color: "var(--foreground)" }}>{t.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Accent Color Picker */}
        <div className="tool-card mb-6">
          <h2 className="font-bold text-lg mb-3">Accent Color</h2>
          <div className="flex gap-3 flex-wrap">
            {ACCENT_COLORS.map((c) => (
              <button
                key={c.hex}
                onClick={() => setAccentColor(c.hex)}
                className={`w-10 h-10 rounded-full border-2 cursor-pointer transition-transform ${
                  accentColor === c.hex ? "scale-110 border-[var(--foreground)] shadow-lg" : "border-transparent hover:scale-105"
                }`}
                style={{ background: c.hex }}
                title={c.name}
              />
            ))}
          </div>
        </div>

        {/* Logo Upload */}
        <div className="tool-card mb-6">
          <h2 className="font-bold text-lg mb-3">Business Logo</h2>
          <div className="flex items-center gap-4">
            <label className="btn-secondary text-sm cursor-pointer inline-block">
              Upload Logo
              <input type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={handleLogoUpload} />
            </label>
            {logoUrl && (
              <>
                <img src={logoUrl} alt="Logo preview" className="h-10 object-contain" />
                <button onClick={() => setLogoUrl(null)} className="text-red-500 text-sm hover:underline cursor-pointer">Remove</button>
              </>
            )}
            {!logoUrl && <span className="text-sm" style={{ color: "var(--muted)" }}>PNG or JPG, displayed in invoice header</span>}
          </div>
        </div>

        {/* Business & Client Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div className="tool-card">
            <h2 className="font-bold text-lg mb-4">Your Business</h2>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium mb-1">Business Name</label>
                <input type="text" value={businessName} onChange={(e) => setBusinessName(e.target.value)} className="input-field" placeholder="Your Business Name" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Address</label>
                <textarea value={businessAddress} onChange={(e) => setBusinessAddress(e.target.value)} className="input-field resize-none" placeholder="Street, City, State, ZIP" rows={2} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium mb-1">Email</label>
                  <input type="email" value={businessEmail} onChange={(e) => setBusinessEmail(e.target.value)} className="input-field" placeholder="you@business.com" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Phone</label>
                  <input type="tel" value={businessPhone} onChange={(e) => setBusinessPhone(e.target.value)} className="input-field" placeholder="+1 234 567 890" />
                </div>
              </div>
            </div>
          </div>

          <div className="tool-card">
            <h2 className="font-bold text-lg mb-4">Bill To</h2>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium mb-1">Client Name</label>
                <input type="text" value={clientName} onChange={(e) => setClientName(e.target.value)} className="input-field" placeholder="Client or Company Name" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Client Address</label>
                <textarea value={clientAddress} onChange={(e) => setClientAddress(e.target.value)} className="input-field resize-none" placeholder="Street, City, State, ZIP" rows={2} />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Client Email</label>
                <input type="email" value={clientEmail} onChange={(e) => setClientEmail(e.target.value)} className="input-field" placeholder="client@example.com" />
              </div>
            </div>
          </div>
        </div>

        {/* Invoice Details */}
        <div className="tool-card mb-6">
          <h2 className="font-bold text-lg mb-4">Invoice Details</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Invoice #</label>
              <input type="text" value={invoiceNumber} onChange={(e) => setInvoiceNumber(e.target.value)} className="input-field" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Date</label>
              <input type="date" value={invoiceDate} onChange={(e) => setInvoiceDate(e.target.value)} className="input-field" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Due Date</label>
              <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className="input-field" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Currency</label>
              <CurrencySelector onChange={handleCurrencyChange} className="mb-0" />
            </div>
          </div>
        </div>

        {/* Items */}
        <div className="tool-card mb-6">
          <h2 className="font-bold text-lg mb-4">Items</h2>
          <div className="hidden sm:grid sm:grid-cols-[1fr_80px_100px_100px_40px] gap-3 mb-2 text-sm font-medium" style={{ color: "var(--muted)" }}>
            <span>Description</span><span>Qty</span><span>Rate</span><span>Amount</span><span></span>
          </div>
          {items.map((item) => (
            <div key={item.id} className="grid grid-cols-1 sm:grid-cols-[1fr_80px_100px_100px_40px] gap-3 mb-3 items-center">
              <input type="text" value={item.description} onChange={(e) => updateItem(item.id, "description", e.target.value)} className="input-field" placeholder="Item description" />
              <input type="number" value={item.quantity} onChange={(e) => updateItem(item.id, "quantity", e.target.value)} className="input-field text-center" placeholder="Qty" min="0" />
              <input type="number" value={item.rate} onChange={(e) => updateItem(item.id, "rate", e.target.value)} className="input-field" placeholder="Rate" min="0" step="0.01" />
              <div className="input-field bg-[var(--muted-bg)] text-center font-medium">{currency}{getItemTotal(item).toFixed(2)}</div>
              <button onClick={() => removeItem(item.id)} className="text-red-500 hover:text-red-700 text-xl font-bold cursor-pointer" title="Remove item">&times;</button>
            </div>
          ))}
          <button onClick={addItem} className="btn-secondary text-sm mt-2">+ Add Item</button>
        </div>

        {/* Tax, Discount, Payment & Notes */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div className="tool-card">
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium mb-1">Tax Rate (%)</label>
                <input type="number" value={taxRate} onChange={(e) => setTaxRate(e.target.value)} className="input-field w-32" min="0" max="100" step="0.1" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Discount</label>
                <div className="flex gap-2">
                  <input type="number" value={discount} onChange={(e) => setDiscount(e.target.value)} className="input-field w-32" min="0" step="0.01" placeholder="0" />
                  <select value={discountType} onChange={(e) => setDiscountType(e.target.value as "percent" | "fixed")} className="input-field w-28">
                    <option value="percent">Percent (%)</option>
                    <option value="fixed">Fixed ({currency})</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Payment Method</label>
                <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)} className="input-field">
                  {PAYMENT_METHODS.map((m) => <option key={m} value={m}>{m}</option>)}
                </select>
              </div>
            </div>
          </div>
          <div className="tool-card">
            <label className="block text-sm font-medium mb-1">Notes / Payment Terms</label>
            <textarea value={notes} onChange={(e) => setNotes(e.target.value)} className="input-field resize-none" rows={5} placeholder="e.g., Payment due within 30 days. Bank details..." />
          </div>
        </div>

        {/* Custom Fields */}
        <div className="tool-card mb-6">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-bold text-lg">Custom Fields</h2>
            <button onClick={addCustomField} className="btn-secondary text-sm">+ Add Field</button>
          </div>
          {customFields.length === 0 && (
            <p className="text-sm" style={{ color: "var(--muted)" }}>Add custom fields like PO Number, Project Name, Tax ID, etc.</p>
          )}
          {customFields.map((f) => (
            <div key={f.id} className="grid grid-cols-[1fr_1fr_40px] gap-3 mb-2 items-center">
              <input
                type="text" value={f.label} onChange={(e) => updateCustomField(f.id, "label", e.target.value)}
                className="input-field" placeholder="Field name (e.g., PO Number)"
              />
              <input
                type="text" value={f.value} onChange={(e) => updateCustomField(f.id, "value", e.target.value)}
                className="input-field" placeholder="Value"
              />
              <button onClick={() => removeCustomField(f.id)} className="text-red-500 hover:text-red-700 text-xl font-bold cursor-pointer" title="Remove">&times;</button>
            </div>
          ))}
        </div>

        {/* Totals */}
        <div className="tool-card mb-8">
          <div className="flex justify-end">
            <div className="w-full max-w-xs space-y-2 text-sm">
              <div className="flex justify-between">
                <span style={{ color: "var(--muted)" }}>Subtotal</span>
                <span className="font-medium">{currency}{subtotal.toFixed(2)}</span>
              </div>
              {(parseFloat(discount) || 0) > 0 && (
                <div className="flex justify-between">
                  <span style={{ color: "var(--muted)" }}>Discount{discountType === "percent" ? ` (${discount}%)` : ""}</span>
                  <span className="font-medium text-red-500">-{currency}{discountAmount.toFixed(2)}</span>
                </div>
              )}
              {parseFloat(taxRate) > 0 && (
                <div className="flex justify-between">
                  <span style={{ color: "var(--muted)" }}>Tax ({taxRate}%)</span>
                  <span className="font-medium">{currency}{tax.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between pt-2 border-t border-[var(--card-border)] text-xl font-bold" style={{ color: accentColor }}>
                <span>Total</span>
                <span>{currency}{total.toFixed(2)}</span>
              </div>
            </div>
          </div>

          <div className="text-center mt-6">
            <button onClick={handlePrint} className="btn-primary px-8 py-3 text-lg">Download as PDF</button>
            <p className="text-xs mt-2" style={{ color: "var(--muted)" }}>Opens a print dialog &mdash; choose &quot;Save as PDF&quot;</p>
          </div>
        </div>

        <div ref={printRef} className="hidden" />
        </div>{/* END LEFT */}

        {/* RIGHT: Live Preview (sticky) */}
        <div className="hidden lg:block">
          <div className="sticky top-20">
            <div className="tool-card">
              <h2 className="font-bold text-lg mb-3">Live Preview</h2>
              <div className="border border-[var(--card-border)] rounded-lg overflow-hidden" style={{ background: "#fff" }}>
                <iframe
                  srcDoc={previewHTML}
                  title="Invoice Preview"
                  className="w-full border-0"
                  style={{ height: 560, pointerEvents: "none" }}
                />
              </div>
              <div className="text-center mt-3">
                <button onClick={handlePrint} className="btn-primary px-6 py-2 text-sm w-full">Download as PDF</button>
              </div>
            </div>
          </div>
        </div>

        {/* Mobile preview (below form) */}
        <div className="lg:hidden tool-card mb-8">
          <h2 className="font-bold text-lg mb-3">Live Preview</h2>
          <div className="border border-[var(--card-border)] rounded-lg overflow-hidden" style={{ background: "#fff" }}>
            <iframe
              srcDoc={previewHTML}
              title="Invoice Preview"
              className="w-full border-0"
              style={{ height: 500, pointerEvents: "none" }}
            />
          </div>
        </div>

        </div>{/* END grid */}

        {/* SEO Content */}
        <div className="seo-content tool-card">
          <h2>Free Invoice Generator with Professional Templates</h2>
          <p>
            Create polished, professional invoices in minutes with our free online invoice generator. Whether you are a freelancer
            sending your first invoice, a small business owner managing multiple clients, or a contractor billing for project
            milestones, this tool gives you everything you need to create and download clean PDF invoices without any signup,
            subscription, or software installation.
          </p>

          <h2>Five Professionally Designed Templates</h2>
          <p>
            Choose from five distinct invoice templates, each designed for different business contexts. The <strong>Classic</strong> template
            uses traditional serif typography with clean black-and-white styling, perfect for law firms, consultancies, and established
            businesses. The <strong>Modern</strong> template features gradient headers, rounded corners, and a contemporary sans-serif font,
            ideal for tech companies and startups. The <strong>Creative</strong> template uses bold diagonal accents and vibrant colors,
            well-suited for designers, photographers, and creative agencies. The <strong>Minimal</strong> template strips away visual
            clutter with generous whitespace and ultra-thin separators, great for premium brands. The <strong>Professional</strong> template
            employs a formal dark header with structured borders, making it the go-to choice for corporate billing and enterprise invoices.
          </p>

          <h2>Customization and Branding</h2>
          <p>
            Personalize every invoice with your business logo, choose from six accent colors to match your brand, and include your
            business email and phone number for a complete professional look. Upload your logo as a PNG or JPG file and it appears
            directly in the invoice header. The accent color system lets you pick from blue, green, red, purple, orange, or teal,
            ensuring your invoices align with your company branding across all communications.
          </p>

          <h2>What to Include in an Invoice</h2>
          <ul>
            <li><strong>Invoice number:</strong> A unique identifier for tracking and record-keeping</li>
            <li><strong>Date and due date:</strong> When the invoice was issued and when payment is expected</li>
            <li><strong>Business details:</strong> Your company name, address, email, and phone number</li>
            <li><strong>Client details:</strong> The recipient&apos;s name, address, and email</li>
            <li><strong>Line items:</strong> Description, quantity, and rate for each product or service</li>
            <li><strong>Discounts:</strong> Percentage or fixed-amount discounts applied before tax</li>
            <li><strong>Tax:</strong> Applicable tax rates and calculated amounts</li>
            <li><strong>Total:</strong> The final amount due including all taxes and discounts</li>
            <li><strong>Payment method:</strong> Bank transfer, PayPal, cash, credit card, or other accepted methods</li>
            <li><strong>Payment terms:</strong> Net-30, net-60, or custom notes about when and how to pay</li>
          </ul>

          <h2>Tips for Getting Paid Faster</h2>
          <ul>
            <li>Send invoices promptly after completing work or delivering products</li>
            <li>Include clear payment terms and specific due dates rather than vague timelines</li>
            <li>Provide multiple payment options to reduce friction for your clients</li>
            <li>Add early payment discounts as an incentive for prompt settlement</li>
            <li>Follow up on overdue invoices professionally with reminder emails</li>
            <li>Use sequential invoice numbers for easy tracking and audit compliance</li>
            <li>Always include your contact information so clients can reach you with questions</li>
          </ul>
        </div>
      </div>

      <script
        type="application/ld+json"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebApplication",
            name: "Invoice Generator",
            description: META.description,
            url: `${SITE_URL}/tools/invoice-generator`,
            applicationCategory: "UtilityApplication",
            operatingSystem: "Any",
            offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
          }),
        }}
      />
    </>
  );
}
