"use client";

import { useState, useRef } from "react";
import { SITE_NAME, SITE_URL } from "@/lib/constants";

const META = {
  title: "Online Zwischenablage — Text & Dateien zwischen Geräten teilen",
  description: "Teilen Sie Text, Code, PDFs und Dateien zwischen Geräten mit einem 4-stelligen Code. Kein Konto, keine App nötig. Kostenlose Online-Zwischenablage.",
  keywords: "online zwischenablage, text zwischen geräten teilen, datei teilen, clipboard teilen, zwischenablage online, datei mit code teilen",
};

const MAX_TEXT = 500000;
const MAX_FILE_MB = 4;

export default function DeClipboardSharePage() {
  const [activeTab, setActiveTab] = useState<"send" | "receive">("send");
  const [sendMode, setSendMode] = useState<"text" | "file">("text");

  // Send state
  const [text, setText] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [sending, setSending] = useState(false);
  const [code, setCode] = useState("");
  const [sendError, setSendError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Receive state
  const [inputCode, setInputCode] = useState("");
  const [receiving, setReceiving] = useState(false);
  const [receivedText, setReceivedText] = useState("");
  const [receivedFile, setReceivedFile] = useState<{ name: string; type: string; data: string; size: number } | null>(null);
  const [receiveError, setReceiveError] = useState("");
  const [copied, setCopied] = useState(false);

  const handleSendText = async () => {
    if (!text.trim()) return;
    setSending(true);
    setSendError("");
    setCode("");
    try {
      const res = await fetch("/api/clipboard", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "text", text: text.trim() }),
      });
      const data = await res.json();
      if (!res.ok) { setSendError(data.error); return; }
      setCode(data.code);
    } catch { setSendError("Netzwerkfehler."); }
    finally { setSending(false); }
  };

  const handleSendFile = async () => {
    if (!file) return;
    if (file.size > MAX_FILE_MB * 1024 * 1024) {
      setSendError(`Datei zu groß. Max: ${MAX_FILE_MB}MB`);
      return;
    }
    setSending(true);
    setSendError("");
    setCode("");
    try {
      const reader = new FileReader();
      const base64 = await new Promise<string>((resolve, reject) => {
        reader.onload = () => {
          const result = reader.result as string;
          resolve(result.split(",")[1]); // remove data:...;base64, prefix
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

      const res = await fetch("/api/clipboard", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "file",
          fileName: file.name,
          fileType: file.type,
          fileData: base64,
        }),
      });
      const data = await res.json();
      if (!res.ok) { setSendError(data.error); return; }
      setCode(data.code);
    } catch { setSendError("Datei konnte nicht hochgeladen werden."); }
    finally { setSending(false); }
  };

  const handleReceive = async () => {
    if (inputCode.length !== 4) return;
    setReceiving(true);
    setReceiveError("");
    setReceivedText("");
    setReceivedFile(null);
    try {
      const res = await fetch(`/api/clipboard?code=${inputCode}`);
      const data = await res.json();
      if (!res.ok) { setReceiveError(data.error); return; }
      if (data.type === "file") {
        setReceivedFile({ name: data.fileName, type: data.fileType, data: data.fileData, size: data.fileSize });
      } else {
        setReceivedText(data.text);
      }
    } catch { setReceiveError("Netzwerkfehler."); }
    finally { setReceiving(false); }
  };

  const downloadReceivedFile = () => {
    if (!receivedFile) return;
    const byteChars = atob(receivedFile.data);
    const byteNums = new Array(byteChars.length);
    for (let i = 0; i < byteChars.length; i++) byteNums[i] = byteChars.charCodeAt(i);
    const blob = new Blob([new Uint8Array(byteNums)], { type: receivedFile.type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = receivedFile.name;
    a.click();
    URL.revokeObjectURL(url);
  };

  const copyText = (txt: string) => {
    const el = document.createElement("textarea");
    el.value = txt;
    el.style.position = "fixed";
    el.style.opacity = "0";
    document.body.appendChild(el);
    el.select();
    document.execCommand("copy");
    document.body.removeChild(el);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <>
      <title>{META.title} | {SITE_NAME}</title>
      <meta name="description" content={META.description} />
      <meta name="keywords" content={META.keywords} />
      <link rel="canonical" href={`${SITE_URL}/tools/de-clipboard`} />
        <meta property="og:title" content={META.title} />
        <meta property="og:description" content={META.description} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={`/tools/de-clipboard`} />
        <meta name="twitter:card" content="summary" />
        <meta name="twitter:title" content={META.title} />
        <meta name="twitter:description" content={META.description} />

      <div className="max-w-2xl mx-auto px-4 py-8">
        <a href="/" className="text-[var(--primary)] hover:underline text-sm mb-4 inline-block">&larr; Alle Tools</a>

        <h1 className="text-3xl font-extrabold mb-2" style={{ color: "var(--foreground)" }}>
          Online Zwischenablage — Text & Dateien teilen
        </h1>
        <p style={{ color: "var(--muted)" }} className="mb-2">
          Teilen Sie Text, PDFs, Bilder und Dateien zwischen Geräten mit einem 4-stelligen Code. Kein Konto nötig.
        </p>
        <div className="flex gap-3 text-xs mb-6" style={{ color: "var(--muted)" }}>
          <span>&#128221; Text: bis zu 500K Zeichen</span>
          <span>&#128193; Dateien: bis zu {MAX_FILE_MB}MB</span>
          <span>&#9201;&#65039; Ablauf: 10 Min.</span>
        </div>

        <div className="ad-placeholder mb-6">Ad Space</div>

        {/* Main Tabs */}
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setActiveTab("send")}
            className={`flex-1 py-3.5 rounded-xl font-semibold transition-all ${
              activeTab === "send" ? "bg-[var(--primary)] text-white shadow-lg" : "bg-[var(--muted-bg)]"
            }`}
            style={activeTab !== "send" ? { color: "var(--foreground)" } : {}}
          >
            &#128228; Senden
          </button>
          <button
            onClick={() => setActiveTab("receive")}
            className={`flex-1 py-3.5 rounded-xl font-semibold transition-all ${
              activeTab === "receive" ? "bg-[var(--primary)] text-white shadow-lg" : "bg-[var(--muted-bg)]"
            }`}
            style={activeTab !== "receive" ? { color: "var(--foreground)" } : {}}
          >
            &#128229; Empfangen
          </button>
        </div>

        {/* SEND Tab */}
        {activeTab === "send" && (
          <div className="tool-card">
            {/* Text / File toggle */}
            <div className="flex gap-2 mb-4">
              <button
                onClick={() => setSendMode("text")}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all border ${
                  sendMode === "text" ? "bg-[var(--primary)] text-white border-[var(--primary)]" : "border-[var(--card-border)]"
                }`}
                style={sendMode !== "text" ? { color: "var(--foreground)" } : {}}
              >
                &#128221; Text
              </button>
              <button
                onClick={() => setSendMode("file")}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all border ${
                  sendMode === "file" ? "bg-[var(--primary)] text-white border-[var(--primary)]" : "border-[var(--card-border)]"
                }`}
                style={sendMode !== "file" ? { color: "var(--foreground)" } : {}}
              >
                &#128193; Datei (PDF, Bild, Dok)
              </button>
            </div>

            {sendMode === "text" ? (
              <>
                <textarea
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  rows={6}
                  className="input-field mb-2 resize-y"
                  placeholder="Text, Code, Links oder Notizen einfügen..."
                  maxLength={MAX_TEXT}
                  style={{ background: "var(--card)", color: "var(--foreground)", borderColor: "var(--card-border)" }}
                />
                <div className="flex justify-between text-xs mb-3" style={{ color: "var(--muted)" }}>
                  <span>{text.length.toLocaleString()} / {MAX_TEXT.toLocaleString()} Zeichen</span>
                  <span>{text.length > MAX_TEXT * 0.9 ? "&#9888;&#65039; Fast am Limit" : ""}</span>
                </div>
                <button onClick={handleSendText} disabled={!text.trim() || sending} className="btn-primary w-full py-3 flex items-center justify-center gap-2">
                  {sending ? "Wird gesendet..." : "&#128228; Senden & Code erhalten"}
                </button>
              </>
            ) : (
              <>
                <div
                  className="border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors hover:border-[var(--primary)]"
                  style={{ borderColor: "var(--card-border)" }}
                  onClick={() => fileInputRef.current?.click()}
                  onDragOver={(e) => { e.preventDefault(); e.currentTarget.style.borderColor = "var(--primary)"; }}
                  onDragLeave={(e) => { e.currentTarget.style.borderColor = "var(--card-border)"; }}
                  onDrop={(e) => {
                    e.preventDefault();
                    e.currentTarget.style.borderColor = "var(--card-border)";
                    if (e.dataTransfer.files[0]) setFile(e.dataTransfer.files[0]);
                  }}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    className="hidden"
                    accept=".pdf,.doc,.docx,.txt,.png,.jpg,.jpeg,.gif,.webp,.svg,.zip,.csv,.xlsx,.pptx,.mp3,.mp4"
                    onChange={(e) => { if (e.target.files?.[0]) setFile(e.target.files[0]); }}
                  />
                  {file ? (
                    <div>
                      <p className="text-3xl mb-2">{file.type.includes("pdf") ? "&#128196;" : file.type.includes("image") ? "&#128444;&#65039;" : "&#128193;"}</p>
                      <p className="font-semibold text-sm" style={{ color: "var(--foreground)" }}>{file.name}</p>
                      <p className="text-xs" style={{ color: "var(--muted)" }}>{formatSize(file.size)}</p>
                      {file.size > MAX_FILE_MB * 1024 * 1024 && (
                        <p className="text-red-500 text-xs mt-1">&#9888;&#65039; Datei überschreitet {MAX_FILE_MB}MB Grenze</p>
                      )}
                    </div>
                  ) : (
                    <div>
                      <p className="text-4xl mb-2">&#128194;</p>
                      <p className="font-medium text-sm" style={{ color: "var(--foreground)" }}>Klicken oder Datei hierher ziehen</p>
                      <p className="text-xs mt-1" style={{ color: "var(--muted)" }}>PDF, Bilder, Dokumente, ZIP — max {MAX_FILE_MB}MB</p>
                    </div>
                  )}
                </div>
                <button
                  onClick={handleSendFile}
                  disabled={!file || sending || (file && file.size > MAX_FILE_MB * 1024 * 1024)}
                  className="btn-primary w-full py-3 mt-3 flex items-center justify-center gap-2"
                >
                  {sending ? "Wird hochgeladen..." : "&#128228; Hochladen & Code erhalten"}
                </button>
              </>
            )}

            {sendError && (
              <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-red-700 text-sm mt-3">{sendError}</div>
            )}

            {/* Code Display */}
            {code && (
              <div className="text-center p-6 rounded-2xl mt-4" style={{ background: "var(--primary-light)", border: "2px solid var(--primary)" }}>
                <p className="text-sm font-medium mb-2" style={{ color: "var(--muted)" }}>Ihr 4-stelliger Code:</p>
                <div className="flex items-center justify-center gap-3 mb-3">
                  {code.split("").map((digit, i) => (
                    <span key={i} className="text-4xl font-mono font-black w-16 h-16 flex items-center justify-center rounded-xl"
                      style={{ background: "var(--card)", color: "var(--primary)", border: "2px solid var(--card-border)" }}>
                      {digit}
                    </span>
                  ))}
                </div>
                <button onClick={() => copyText(code)} className="btn-primary text-sm">
                  {copied ? "&#9989; Kopiert!" : "&#128203; Code kopieren"}
                </button>
                <p className="text-xs mt-3" style={{ color: "var(--muted)" }}>Teilen Sie diesen Code. Läuft in 10 Minuten ab.</p>
              </div>
            )}
          </div>
        )}

        {/* RECEIVE Tab */}
        {activeTab === "receive" && (
          <div className="tool-card">
            <h2 className="font-bold text-lg mb-4" style={{ color: "var(--foreground)" }}>4-stelligen Code eingeben</h2>
            <div className="flex items-center justify-center gap-3 mb-4">
              {[0, 1, 2, 3].map((i) => (
                <input
                  key={i}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={inputCode[i] || ""}
                  onChange={(e) => {
                    const val = e.target.value.replace(/[^0-9]/g, "");
                    const arr = inputCode.split("");
                    arr[i] = val;
                    setInputCode(arr.join("").slice(0, 4));
                    if (val && i < 3) {
                      const next = e.target.parentElement?.children[i + 1] as HTMLInputElement;
                      next?.focus();
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Backspace" && !inputCode[i] && i > 0) {
                      const prev = (e.target as HTMLElement).parentElement?.children[i - 1] as HTMLInputElement;
                      prev?.focus();
                    }
                    if (e.key === "Enter" && inputCode.length === 4) handleReceive();
                  }}
                  className="w-16 h-16 text-center text-3xl font-mono font-bold rounded-xl border-2 outline-none focus:border-[var(--primary)] focus:ring-4 focus:ring-[var(--primary)]/10 transition-all"
                  style={{ background: "var(--card)", color: "var(--foreground)", borderColor: "var(--card-border)" }}
                />
              ))}
            </div>

            <button onClick={handleReceive} disabled={inputCode.length !== 4 || receiving}
              className="btn-primary w-full py-3 flex items-center justify-center gap-2">
              {receiving ? "Wird abgerufen..." : "&#128229; Abrufen"}
            </button>

            {receiveError && (
              <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-red-700 text-sm mt-4">{receiveError}</div>
            )}

            {/* Received Text */}
            {receivedText && (
              <div className="mt-4">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-semibold text-sm" style={{ color: "var(--foreground)" }}>&#128221; Empfangener Text:</h3>
                  <button onClick={() => copyText(receivedText)} className="btn-primary text-sm py-1 px-3">
                    {copied ? "&#9989; Kopiert!" : "&#128203; Kopieren"}
                  </button>
                </div>
                <div className="p-4 rounded-xl text-sm font-mono whitespace-pre-wrap break-all max-h-80 overflow-y-auto"
                  style={{ background: "var(--muted-bg)", color: "var(--foreground)", border: "1px solid var(--card-border)" }}>
                  {receivedText}
                </div>
              </div>
            )}

            {/* Received File */}
            {receivedFile && (
              <div className="mt-4 p-5 rounded-xl text-center" style={{ background: "var(--primary-light)", border: "1px solid var(--card-border)" }}>
                <p className="text-4xl mb-2">
                  {receivedFile.type.includes("pdf") ? "&#128196;" : receivedFile.type.includes("image") ? "&#128444;&#65039;" : "&#128193;"}
                </p>
                <p className="font-bold" style={{ color: "var(--foreground)" }}>{receivedFile.name}</p>
                <p className="text-xs mb-3" style={{ color: "var(--muted)" }}>{formatSize(receivedFile.size)}</p>

                {/* Preview for images */}
                {receivedFile.type.startsWith("image/") && (
                  <img
                    src={`data:${receivedFile.type};base64,${receivedFile.data}`}
                    alt={receivedFile.name}
                    className="max-w-full max-h-60 mx-auto rounded-lg mb-3 border"
                    style={{ borderColor: "var(--card-border)" }}
                  />
                )}

                <button onClick={downloadReceivedFile} className="btn-primary py-2.5 px-6">
                  &#11015;&#65039; Herunterladen {receivedFile.name}
                </button>
              </div>
            )}
          </div>
        )}

        {/* How It Works */}
        <div className="tool-card mt-6">
          <h2 className="font-bold text-lg mb-4" style={{ color: "var(--foreground)" }}>So funktioniert&apos;s</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
            <div>
              <div className="text-3xl mb-2">&#128221;</div>
              <h3 className="font-semibold text-sm" style={{ color: "var(--foreground)" }}>1. Einfügen oder Hochladen</h3>
              <p className="text-xs" style={{ color: "var(--muted)" }}>Text, PDF, Bilder, Dokumente — alles bis {MAX_FILE_MB}MB</p>
            </div>
            <div>
              <div className="text-3xl mb-2">&#128290;</div>
              <h3 className="font-semibold text-sm" style={{ color: "var(--foreground)" }}>2. 4-stelligen Code erhalten</h3>
              <p className="text-xs" style={{ color: "var(--muted)" }}>Teilen Sie den Code mit anderen</p>
            </div>
            <div>
              <div className="text-3xl mb-2">&#128241;</div>
              <h3 className="font-semibold text-sm" style={{ color: "var(--foreground)" }}>3. Abrufen & Herunterladen</h3>
              <p className="text-xs" style={{ color: "var(--muted)" }}>Code auf beliebigem Gerät eingeben</p>
            </div>
          </div>
        </div>

        {/* Limits Info */}
        <div className="tool-card mt-4">
          <h3 className="font-bold mb-3" style={{ color: "var(--foreground)" }}>Einschränkungen</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr style={{ background: "var(--muted-bg)" }}>
                  <th className="text-left px-3 py-2 font-semibold" style={{ borderColor: "var(--card-border)", borderBottom: "1px solid" }}>Funktion</th>
                  <th className="text-left px-3 py-2 font-semibold" style={{ borderColor: "var(--card-border)", borderBottom: "1px solid" }}>Grenze</th>
                </tr>
              </thead>
              <tbody style={{ color: "var(--muted)" }}>
                <tr><td className="px-3 py-2 border-b" style={{ borderColor: "var(--card-border)" }}>Text</td><td className="px-3 py-2 border-b" style={{ borderColor: "var(--card-border)" }}>500.000 Zeichen (~500KB)</td></tr>
                <tr><td className="px-3 py-2 border-b" style={{ borderColor: "var(--card-border)" }}>Dateien</td><td className="px-3 py-2 border-b" style={{ borderColor: "var(--card-border)" }}>{MAX_FILE_MB}MB pro Datei</td></tr>
                <tr><td className="px-3 py-2 border-b" style={{ borderColor: "var(--card-border)" }}>Unterstützte Dateien</td><td className="px-3 py-2 border-b" style={{ borderColor: "var(--card-border)" }}>PDF, PNG, JPG, DOC, XLSX, ZIP, MP3, etc.</td></tr>
                <tr><td className="px-3 py-2 border-b" style={{ borderColor: "var(--card-border)" }}>Ablauf</td><td className="px-3 py-2 border-b" style={{ borderColor: "var(--card-border)" }}>10 Minuten (automatisch gelöscht)</td></tr>
                <tr><td className="px-3 py-2">Codes</td><td className="px-3 py-2">4-stellige Zahl (1000-9999)</td></tr>
              </tbody>
            </table>
          </div>
        </div>

        <div className="ad-placeholder my-6">Ad Space</div>

        <div className="seo-content tool-card">
          <h2>Kostenlose Online-Zwischenablage — Text & Dateien zwischen Geräten teilen</h2>
          <p>
            Müssen Sie schnell eine Datei oder einen Text von Ihrem Handy auf Ihren Laptop übertragen? Unsere Online-Zwischenablage
            ermöglicht es Ihnen, beliebige Inhalte zwischen Geräten zu teilen — mit einem einfachen 4-stelligen Code. Keine App,
            keine Anmeldung, keine E-Mail erforderlich. Öffnen Sie einfach diese Seite auf beiden Geräten, und der Austausch
            funktioniert sofort.
          </p>
          <h3>Was können Sie teilen?</h3>
          <ul>
            <li><strong>Text</strong> — Code-Snippets, URLs, Passwörter, Notizen (bis zu 500.000 Zeichen)</li>
            <li><strong>PDF-Dokumente</strong> — Teilen Sie PDFs sofort zwischen Handy und Computer</li>
            <li><strong>Bilder</strong> — PNG, JPG, WebP, GIF (bis zu {MAX_FILE_MB}MB)</li>
            <li><strong>Dokumente</strong> — Word-, Excel- und PowerPoint-Dateien</li>
            <li><strong>Weitere Dateien</strong> — ZIP, CSV, TXT, MP3 und mehr</li>
          </ul>
          <h3>Datenschutz & Sicherheit</h3>
          <p>
            Alle geteilten Inhalte werden nur vorübergehend im Speicher gehalten und nach 10 Minuten automatisch gelöscht.
            Nichts wird auf der Festplatte gespeichert oder protokolliert. Für vertrauliche Dateien empfehlen wir
            verschlüsselte Übertragungsdienste.
          </p>
          <h3>Typische Anwendungsfälle</h3>
          <p>
            Die Online-Zwischenablage ist ideal für viele Alltagssituationen: Senden Sie einen Link von Ihrem Smartphone
            an Ihren Desktop-Computer, teilen Sie ein Foto mit einem Freund ohne Messenger-App, oder übertragen Sie
            ein wichtiges Dokument zwischen Arbeits- und Privatgerät. Auch im Büro ist das Tool nützlich — etwa wenn
            Sie schnell einen Code-Schnipsel oder eine Notiz an einen Kollegen senden möchten, ohne eine E-Mail
            schreiben zu müssen.
          </p>
          <h3>So einfach geht&apos;s</h3>
          <p>
            Der Ablauf ist denkbar einfach: Fügen Sie Ihren Text ein oder laden Sie eine Datei hoch, und Sie erhalten
            sofort einen 4-stelligen Code. Diesen Code geben Sie auf dem Zielgerät ein — fertig. Die Daten werden
            direkt übertragen und sind nur für kurze Zeit verfügbar, was für zusätzliche Sicherheit sorgt. Es spielt
            keine Rolle, ob Sie Windows, macOS, Android oder iOS verwenden — die Zwischenablage funktioniert in
            jedem modernen Browser.
          </p>
          <h3>Warum unsere Online-Zwischenablage?</h3>
          <p>
            Im Gegensatz zu anderen Diensten benötigen Sie bei uns kein Benutzerkonto, keine Installation und keine
            Registrierung. Alles funktioniert direkt im Browser. Die Bedienung ist intuitiv und auf das Wesentliche
            reduziert. Ob Sie Student, Berufstätiger oder Privatperson sind — mit unserer kostenlosen
            Online-Zwischenablage teilen Sie Inhalte in Sekunden. Der 4-stellige Code macht es besonders einfach,
            Daten zwischen verschiedenen Geräten auszutauschen, ohne komplizierte Einrichtung oder Kopplung.
            Probieren Sie es jetzt aus und erleben Sie, wie mühelos der Datenaustausch zwischen Geräten sein kann.
          </p>
        </div>

        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
          "@context": "https://schema.org", "@type": "WebApplication",
          name: META.title, description: META.description,
          url: `${SITE_URL}/tools/de-clipboard`,
          applicationCategory: "UtilityApplication", operatingSystem: "Any",
          inLanguage: "de",
          offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        }) }} />
      </div>
    </>
  );
}
