"use client";

import { useState, useRef } from "react";
import { SITE_NAME, SITE_URL } from "@/lib/constants";

const META = {
  title: "オンラインクリップボード — テキスト＆ファイル共有",
  description: "4桁のコードでデバイス間でテキスト、PDF、画像を簡単共有。登録不要、無料。",
  keywords: "オンラインクリップボード, テキスト共有, ファイル共有, デバイス間共有, クリップボード共有, テキスト転送, ファイル転送, コード共有",
};

const MAX_TEXT = 500000;
const MAX_FILE_MB = 4;

export default function JpClipboardSharePage() {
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
    } catch { setSendError("ネットワークエラー"); }
    finally { setSending(false); }
  };

  const handleSendFile = async () => {
    if (!file) return;
    if (file.size > MAX_FILE_MB * 1024 * 1024) {
      setSendError(`ファイルが大きすぎます。最大: ${MAX_FILE_MB}MB`);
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
    } catch { setSendError("ファイルのアップロードに失敗しました。"); }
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
    } catch { setReceiveError("ネットワークエラー"); }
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
      <link rel="canonical" href={`${SITE_URL}/tools/jp-clipboard`} />
        <meta property="og:title" content={META.title} />
        <meta property="og:description" content={META.description} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={`/tools/jp-clipboard`} />
        <meta name="twitter:card" content="summary" />
        <meta name="twitter:title" content={META.title} />
        <meta name="twitter:description" content={META.description} />

      <div className="max-w-2xl mx-auto px-4 py-8">
        <a href="/" className="text-[var(--primary)] hover:underline text-sm mb-4 inline-block">&larr; すべてのツール</a>

        <h1 className="text-3xl font-extrabold mb-2" style={{ color: "var(--foreground)" }}>
          オンラインクリップボード — テキスト＆ファイル共有
        </h1>
        <p style={{ color: "var(--muted)" }} className="mb-2">
          4桁のコードでデバイス間でテキスト、PDF、画像、ドキュメントを共有。登録不要。
        </p>
        <div className="flex gap-3 text-xs mb-6" style={{ color: "var(--muted)" }}>
          <span>テキスト: 最大50万文字</span>
          <span>ファイル: 最大{MAX_FILE_MB}MB</span>
          <span>有効期限: 10分</span>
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
            送信
          </button>
          <button
            onClick={() => setActiveTab("receive")}
            className={`flex-1 py-3.5 rounded-xl font-semibold transition-all ${
              activeTab === "receive" ? "bg-[var(--primary)] text-white shadow-lg" : "bg-[var(--muted-bg)]"
            }`}
            style={activeTab !== "receive" ? { color: "var(--foreground)" } : {}}
          >
            受信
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
                テキスト
              </button>
              <button
                onClick={() => setSendMode("file")}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all border ${
                  sendMode === "file" ? "bg-[var(--primary)] text-white border-[var(--primary)]" : "border-[var(--card-border)]"
                }`}
                style={sendMode !== "file" ? { color: "var(--foreground)" } : {}}
              >
                ファイル（PDF、画像、ドキュメント）
              </button>
            </div>

            {sendMode === "text" ? (
              <>
                <textarea
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  rows={6}
                  className="input-field mb-2 resize-y"
                  placeholder="テキスト、コード、リンク、メモを貼り付け..."
                  maxLength={MAX_TEXT}
                  style={{ background: "var(--card)", color: "var(--foreground)", borderColor: "var(--card-border)" }}
                />
                <div className="flex justify-between text-xs mb-3" style={{ color: "var(--muted)" }}>
                  <span>{text.length.toLocaleString()} / {MAX_TEXT.toLocaleString()} 文字</span>
                  <span>{text.length > MAX_TEXT * 0.9 ? "制限に近づいています" : ""}</span>
                </div>
                <button onClick={handleSendText} disabled={!text.trim() || sending} className="btn-primary w-full py-3 flex items-center justify-center gap-2">
                  {sending ? "送信中..." : "送信してコードを取得"}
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
                      <p className="text-3xl mb-2">{file.type.includes("pdf") ? "📄" : file.type.includes("image") ? "🖼️" : "📁"}</p>
                      <p className="font-semibold text-sm" style={{ color: "var(--foreground)" }}>{file.name}</p>
                      <p className="text-xs" style={{ color: "var(--muted)" }}>{formatSize(file.size)}</p>
                      {file.size > MAX_FILE_MB * 1024 * 1024 && (
                        <p className="text-red-500 text-xs mt-1">ファイルが大きすぎます（最大{MAX_FILE_MB}MB）</p>
                      )}
                    </div>
                  ) : (
                    <div>
                      <p className="text-4xl mb-2">📂</p>
                      <p className="font-medium text-sm" style={{ color: "var(--foreground)" }}>クリックまたはファイルをドラッグ＆ドロップ</p>
                      <p className="text-xs mt-1" style={{ color: "var(--muted)" }}>PDF、画像、ドキュメント、ZIP — 最大{MAX_FILE_MB}MB</p>
                    </div>
                  )}
                </div>
                <button
                  onClick={handleSendFile}
                  disabled={!file || sending || (file && file.size > MAX_FILE_MB * 1024 * 1024)}
                  className="btn-primary w-full py-3 mt-3 flex items-center justify-center gap-2"
                >
                  {sending ? "アップロード中..." : "アップロードしてコードを取得"}
                </button>
              </>
            )}

            {sendError && (
              <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-red-700 text-sm mt-3">{sendError}</div>
            )}

            {/* Code Display */}
            {code && (
              <div className="text-center p-6 rounded-2xl mt-4" style={{ background: "var(--primary-light)", border: "2px solid var(--primary)" }}>
                <p className="text-sm font-medium mb-2" style={{ color: "var(--muted)" }}>4桁のコード：</p>
                <div className="flex items-center justify-center gap-3 mb-3">
                  {code.split("").map((digit, i) => (
                    <span key={i} className="text-4xl font-mono font-black w-16 h-16 flex items-center justify-center rounded-xl"
                      style={{ background: "var(--card)", color: "var(--primary)", border: "2px solid var(--card-border)" }}>
                      {digit}
                    </span>
                  ))}
                </div>
                <button onClick={() => copyText(code)} className="btn-primary text-sm">
                  {copied ? "コピーしました！" : "コードをコピー"}
                </button>
                <p className="text-xs mt-3" style={{ color: "var(--muted)" }}>このコードを共有してください。10分後に期限切れになります。</p>
              </div>
            )}
          </div>
        )}

        {/* RECEIVE Tab */}
        {activeTab === "receive" && (
          <div className="tool-card">
            <h2 className="font-bold text-lg mb-4" style={{ color: "var(--foreground)" }}>4桁のコードを入力</h2>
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
              {receiving ? "取得中..." : "取得する"}
            </button>

            {receiveError && (
              <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-red-700 text-sm mt-4">{receiveError}</div>
            )}

            {/* Received Text */}
            {receivedText && (
              <div className="mt-4">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-semibold text-sm" style={{ color: "var(--foreground)" }}>受信したテキスト：</h3>
                  <button onClick={() => copyText(receivedText)} className="btn-primary text-sm py-1 px-3">
                    {copied ? "コピーしました！" : "コピー"}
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
                  {receivedFile.type.includes("pdf") ? "📄" : receivedFile.type.includes("image") ? "🖼️" : "📁"}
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
                  ダウンロード {receivedFile.name}
                </button>
              </div>
            )}
          </div>
        )}

        {/* How It Works */}
        <div className="tool-card mt-6">
          <h2 className="font-bold text-lg mb-4" style={{ color: "var(--foreground)" }}>使い方</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
            <div>
              <div className="text-3xl mb-2">📝</div>
              <h3 className="font-semibold text-sm" style={{ color: "var(--foreground)" }}>1. 貼り付けまたはアップロード</h3>
              <p className="text-xs" style={{ color: "var(--muted)" }}>テキスト、PDF、画像、ドキュメント — 最大{MAX_FILE_MB}MB</p>
            </div>
            <div>
              <div className="text-3xl mb-2">🔢</div>
              <h3 className="font-semibold text-sm" style={{ color: "var(--foreground)" }}>2. 4桁のコードを取得</h3>
              <p className="text-xs" style={{ color: "var(--muted)" }}>コードを相手と共有</p>
            </div>
            <div>
              <div className="text-3xl mb-2">📱</div>
              <h3 className="font-semibold text-sm" style={{ color: "var(--foreground)" }}>3. 取得＆ダウンロード</h3>
              <p className="text-xs" style={{ color: "var(--muted)" }}>任意のデバイスでコードを入力して取得</p>
            </div>
          </div>
        </div>

        {/* Limits Info */}
        <div className="tool-card mt-4">
          <h3 className="font-bold mb-3" style={{ color: "var(--foreground)" }}>制限事項</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr style={{ background: "var(--muted-bg)" }}>
                  <th className="text-left px-3 py-2 font-semibold" style={{ borderColor: "var(--card-border)", borderBottom: "1px solid" }}>機能</th>
                  <th className="text-left px-3 py-2 font-semibold" style={{ borderColor: "var(--card-border)", borderBottom: "1px solid" }}>制限</th>
                </tr>
              </thead>
              <tbody style={{ color: "var(--muted)" }}>
                <tr><td className="px-3 py-2 border-b" style={{ borderColor: "var(--card-border)" }}>テキスト</td><td className="px-3 py-2 border-b" style={{ borderColor: "var(--card-border)" }}>500,000文字（約500KB）</td></tr>
                <tr><td className="px-3 py-2 border-b" style={{ borderColor: "var(--card-border)" }}>ファイル</td><td className="px-3 py-2 border-b" style={{ borderColor: "var(--card-border)" }}>1ファイルあたり最大{MAX_FILE_MB}MB</td></tr>
                <tr><td className="px-3 py-2 border-b" style={{ borderColor: "var(--card-border)" }}>対応ファイル</td><td className="px-3 py-2 border-b" style={{ borderColor: "var(--card-border)" }}>PDF、PNG、JPG、DOC、XLSX、ZIP、MP3など</td></tr>
                <tr><td className="px-3 py-2 border-b" style={{ borderColor: "var(--card-border)" }}>有効期限</td><td className="px-3 py-2 border-b" style={{ borderColor: "var(--card-border)" }}>10分（自動削除）</td></tr>
                <tr><td className="px-3 py-2">コード</td><td className="px-3 py-2">4桁の数字（1000〜9999）</td></tr>
              </tbody>
            </table>
          </div>
        </div>

        <div className="ad-placeholder my-6">Ad Space</div>

        <div className="seo-content tool-card">
          <h2>無料オンラインクリップボード — デバイス間でテキスト＆ファイルを共有</h2>
          <p>
            スマートフォンからパソコンにファイルやテキストをすばやく送りたいときはありませんか？当サイトのオンラインクリップボードツールを使えば、
            シンプルな4桁のコードでデバイス間のデータ共有が簡単にできます。アプリのインストールも会員登録もメールアドレスも不要です。
            職場、学校、自宅など、どこにいてもブラウザさえあれば利用可能です。
          </p>
          <h3>共有できるもの</h3>
          <ul>
            <li><strong>テキスト</strong> — コードスニペット、URL、パスワード、メモ（最大50万文字）</li>
            <li><strong>PDF文書</strong> — スマートフォンとパソコン間でPDFを即座に共有</li>
            <li><strong>画像</strong> — PNG、JPG、WebP、GIF（最大{MAX_FILE_MB}MB）</li>
            <li><strong>ドキュメント</strong> — Word、Excel、PowerPointファイル</li>
            <li><strong>その他のファイル</strong> — ZIP、CSV、TXT、MP3など</li>
          </ul>
          <h3>プライバシーとセキュリティ</h3>
          <p>
            共有されたすべてのコンテンツは一時的にメモリに保存され、10分後に自動的に削除されます。
            ディスクへの保存やログの記録は一切行いません。機密性の高いファイルについては、暗号化された転送サービスのご利用をお勧めします。
            個人情報や重要なデータを安全に共有するための配慮をしています。
          </p>
          <h3>オンラインクリップボードの使い方</h3>
          <p>
            使い方はとても簡単です。まず「送信」タブを選択し、テキストを入力するかファイルをアップロードします。
            送信ボタンを押すと4桁のコードが発行されます。受信側のデバイスで「受信」タブを開き、
            そのコードを入力するだけでデータを取得できます。コードは10分間有効です。
          </p>
          <h3>どんな場面で使える？</h3>
          <p>
            このオンラインクリップボードは、さまざまな場面で活用できます。例えば、会議中にスマートフォンで撮影した写真をパソコンに送りたいとき、
            友人にURLやテキストをすばやく共有したいとき、学校のレポートファイルを自宅のパソコンから学校のパソコンに転送したいときなどに便利です。
            Bluetooth接続やケーブル、クラウドストレージの設定は不要で、ブラウザだけで完結します。
          </p>
          <h3>対応デバイスとブラウザ</h3>
          <p>
            このツールはすべての最新ブラウザ（Chrome、Firefox、Safari、Edge）で動作し、
            Windows、Mac、Linux、iOS、Androidなど、あらゆるOSに対応しています。
            インターネット接続があれば、どのデバイスからでもアクセスできます。
            アプリのダウンロードやインストールは一切不要です。完全無料で、回数制限もありません。
          </p>
        </div>

        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
          "@context": "https://schema.org", "@type": "WebApplication",
          name: META.title, description: META.description,
          url: `${SITE_URL}/tools/jp-clipboard`,
          applicationCategory: "UtilityApplication", operatingSystem: "Any",
          inLanguage: "ja",
          offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        }) }} />
      </div>
    </>
  );
}
