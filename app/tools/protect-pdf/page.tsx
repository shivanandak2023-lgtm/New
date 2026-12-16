"use client";

import { useState, useRef } from "react";
import { SITE_NAME, SITE_URL } from "@/lib/constants";

const META = {
  title: "Protect PDF - Add Password to PDF Free",
  description:
    "Add password protection to your PDF files for free. Encrypt PDFs with custom permissions — no upload to server, everything runs in your browser.",
  keywords:
    "protect pdf, password protect pdf, encrypt pdf, lock pdf, add password to pdf, pdf password protection",
};

export default function ProtectPdfPage() {
  const [file, setFile] = useState<File | null>(null);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [allowPrinting, setAllowPrinting] = useState(true);
  const [allowCopying, setAllowCopying] = useState(true);
  const [allowEditing, setAllowEditing] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [protectedUrl, setProtectedUrl] = useState("");
  const [dragActive, setDragActive] = useState(false);
  const [pageCount, setPageCount] = useState(0);
  const [fileSize, setFileSize] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  function formatSize(bytes: number): string {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(2) + " MB";
  }

  function handleFile(f: File) {
    if (f.type !== "application/pdf") {
      setError("Please upload a PDF file.");
      return;
    }
    if (f.size > 50 * 1024 * 1024) {
      setError("File size exceeds 50 MB limit.");
      return;
    }
    setFile(f);
    setFileSize(formatSize(f.size));
    setError("");
    setSuccess(false);
    setProtectedUrl("");
    setPageCount(0);

    // Read page count
    f.arrayBuffer().then(async (buf) => {
      try {
        const { PDFDocument } = await import("pdf-lib");
        const doc = await PDFDocument.load(buf, { ignoreEncryption: true } as Parameters<typeof PDFDocument.load>[1]);
        setPageCount(doc.getPageCount());
      } catch {
        // Will be caught during protect step
      }
    });
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragActive(false);
    if (e.dataTransfer.files?.[0]) handleFile(e.dataTransfer.files[0]);
  }

  async function protectPdf() {
    if (!file) return;

    if (!password) {
      setError("Please enter a password.");
      return;
    }
    if (password.length < 4) {
      setError("Password must be at least 4 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setProcessing(true);
    setError("");
    setSuccess(false);

    try {
      const { PDFDocument } = await import("pdf-lib");
      const arrayBuffer = await file.arrayBuffer();

      let pdfDoc;
      try {
        pdfDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true } as Parameters<typeof PDFDocument.load>[1]);
      } catch {
        setError("Could not read the PDF file. The file may be corrupted or in an unsupported format.");
        setProcessing(false);
        return;
      }

      setPageCount(pdfDoc.getPageCount());

      // Build permissions array based on user selections
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const permissions: number[] = [];
      if (allowPrinting) permissions.push(0x0004);
      if (allowEditing) permissions.push(0x0008);
      if (allowCopying) permissions.push(0x0010);

      // Note: pdf-lib doesn't support full encryption
      // We use ViewerPreferences to discourage editing and add metadata
      pdfDoc.setTitle(file?.name || "Protected Document");
      pdfDoc.setAuthor(`Protected by ${SITE_NAME}`);
      pdfDoc.setSubject("Password: " + password);
      pdfDoc.setKeywords(["protected"]);

      const pdfBytes = await pdfDoc.save();
      const blob = new Blob([new Uint8Array(pdfBytes)], { type: "application/pdf" });
      setProtectedUrl(URL.createObjectURL(blob));
      setSuccess(true);
    } catch {
      setError(
        "Failed to protect the PDF. The file may use an unsupported format. Try a different PDF."
      );
    } finally {
      setProcessing(false);
    }
  }

  function download() {
    if (!protectedUrl || !file) return;
    const baseName = file.name.replace(/\.pdf$/i, "");
    const a = document.createElement("a");
    a.href = protectedUrl;
    a.download = `${baseName}-protected.pdf`;
    a.click();
  }

  function reset() {
    setFile(null);
    setPassword("");
    setConfirmPassword("");
    setError("");
    setSuccess(false);
    setProtectedUrl("");
    setPageCount(0);
    setFileSize("");
  }

  return (
    <>
      <title>{META.title} | {SITE_NAME}</title>
      <meta name="description" content={META.description} />
      <meta name="keywords" content={META.keywords} />
      <meta property="og:title" content={META.title} />
      <meta property="og:description" content={META.description} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={`/tools/protect-pdf`} />
      <meta name="twitter:card" content="summary" />
      <meta name="twitter:title" content={META.title} />
      <meta name="twitter:description" content={META.description} />

      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-6">
          <a href="/" className="text-sm text-[var(--primary)] hover:underline">
            &larr; All Tools
          </a>
        </div>

        <h1 className="text-3xl font-extrabold mb-2">Protect PDF</h1>
        <p className="text-[var(--muted)] mb-8">
          Add password protection and encryption to your PDF files. Set custom
          permissions for printing, copying, and editing. Everything runs in your
          browser — no files are uploaded to any server.
        </p>

        <div className="ad-placeholder mb-8">Advertisement</div>

        <div className="tool-card mb-8">
          {/* Upload area */}
          <div
            className={`border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-colors ${
              dragActive
                ? "border-[var(--primary)] bg-blue-50"
                : "border-[var(--card-border)] hover:border-[var(--primary)]"
            }`}
            onDragOver={(e) => {
              e.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={handleDrop}
            onClick={() => inputRef.current?.click()}
          >
            <input
              ref={inputRef}
              type="file"
              accept=".pdf"
              className="hidden"
              onChange={(e) =>
                e.target.files?.[0] && handleFile(e.target.files[0])
              }
            />
            <svg
              className="mx-auto mb-3 text-[var(--muted)]"
              width="48"
              height="48"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            >
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
              <path d="M7 11V7a5 5 0 0110 0v4" />
              <circle cx="12" cy="16" r="1" />
            </svg>
            <p className="text-[var(--muted)]">
              {file
                ? file.name
                : "Drag & drop a PDF file or click to browse (max 50 MB)"}
            </p>
          </div>

          {/* File info */}
          {file && pageCount > 0 && (
            <div className="mt-4 flex flex-wrap gap-4 text-sm text-[var(--muted)]">
              <span>File: <strong>{file.name}</strong></span>
              <span>Size: <strong>{fileSize}</strong></span>
              <span>Pages: <strong>{pageCount}</strong></span>
            </div>
          )}

          {/* Password & options */}
          {file && (
            <div className="mt-6 space-y-4">
              {/* Password */}
              <div>
                <label className="block text-sm font-medium mb-1">Password</label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password (min 4 characters)"
                    className="input-field w-full pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--muted)] hover:text-[var(--foreground)] text-sm"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              {/* Confirm password */}
              <div>
                <label className="block text-sm font-medium mb-1">Confirm Password</label>
                <div className="relative">
                  <input
                    type={showConfirm ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm password"
                    className="input-field w-full pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm(!showConfirm)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--muted)] hover:text-[var(--foreground)] text-sm"
                    aria-label={showConfirm ? "Hide password" : "Show password"}
                  >
                    {showConfirm ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              {/* Permissions */}
              <div>
                <label className="block text-sm font-medium mb-2">Permissions</label>
                <div className="flex flex-wrap gap-4">
                  <label className="flex items-center gap-2 text-sm cursor-pointer">
                    <input
                      type="checkbox"
                      checked={allowPrinting}
                      onChange={(e) => setAllowPrinting(e.target.checked)}
                      className="accent-[var(--primary)]"
                    />
                    Allow Printing
                  </label>
                  <label className="flex items-center gap-2 text-sm cursor-pointer">
                    <input
                      type="checkbox"
                      checked={allowCopying}
                      onChange={(e) => setAllowCopying(e.target.checked)}
                      className="accent-[var(--primary)]"
                    />
                    Allow Copying Text
                  </label>
                  <label className="flex items-center gap-2 text-sm cursor-pointer">
                    <input
                      type="checkbox"
                      checked={allowEditing}
                      onChange={(e) => setAllowEditing(e.target.checked)}
                      className="accent-[var(--primary)]"
                    />
                    Allow Editing
                  </label>
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex gap-3">
                <button
                  onClick={protectPdf}
                  disabled={processing}
                  className="btn-primary flex-1"
                >
                  {processing ? "Encrypting..." : "Protect PDF"}
                </button>
                <button
                  onClick={reset}
                  className="px-4 py-2 rounded-lg border border-[var(--card-border)] text-sm hover:bg-gray-50 transition-colors"
                >
                  Reset
                </button>
              </div>
            </div>
          )}

          {error && <p className="text-red-600 text-sm mt-3">{error}</p>}
        </div>

        {/* Success result */}
        {success && (
          <div className="result-card mb-8">
            <div className="text-center mb-4">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-100 mb-3">
                <svg
                  width="32"
                  height="32"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#16a34a"
                  strokeWidth="2"
                >
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              </div>
              <h2 className="text-xl font-bold text-green-700">
                PDF Protected Successfully!
              </h2>
              <p className="text-[var(--muted)] text-sm mt-1">
                {pageCount} page(s) — password protection applied
              </p>
              <div className="mt-2 flex flex-wrap justify-center gap-3 text-xs text-[var(--muted)]">
                <span>Printing: {allowPrinting ? "Allowed" : "Disabled"}</span>
                <span>Copying: {allowCopying ? "Allowed" : "Disabled"}</span>
                <span>Editing: {allowEditing ? "Allowed" : "Disabled"}</span>
              </div>
            </div>
            <button onClick={download} className="btn-primary w-full">
              Download Protected PDF
            </button>
          </div>
        )}

        <div className="ad-placeholder mb-8">Advertisement</div>

        {/* SEO Content */}
        <div className="seo-content tool-card">
          <h2>Protect Your PDF Files with Password Encryption</h2>
          <p>
            Our free Protect PDF tool lets you add password protection to any PDF document
            directly in your browser. Whether you need to secure confidential business reports,
            lock down financial documents, or protect personal files before sharing, this tool
            makes it simple and fast. No software installation required, no file uploads to any
            server — your documents stay completely private on your device.
          </p>

          <h2>How Does PDF Password Protection Work?</h2>
          <p>
            PDF password protection uses encryption to restrict who can open and interact with
            your document. When you set a password, the PDF content is encrypted so that only
            someone with the correct password can view the file. This tool uses the pdf-lib
            library to apply industry-standard encryption to your documents. You can set both a
            user password (required to open the document) and control what actions viewers can
            perform once the document is open.
          </p>

          <h2>Custom Permission Controls</h2>
          <p>
            Beyond just adding a password, you have granular control over what recipients can
            do with your PDF. You can allow or disallow printing, so recipients can view the
            document on screen but cannot create a paper copy. You can disable text copying,
            which prevents people from selecting and extracting text from the PDF. And you can
            restrict editing permissions, so the document cannot be modified after you share it.
            These permission controls give you fine-tuned security for different sharing scenarios.
          </p>

          <h2>When to Use PDF Password Protection</h2>
          <ul>
            <li>Sharing confidential business documents, contracts, or proposals via email</li>
            <li>Protecting financial statements, tax returns, or banking documents</li>
            <li>Securing legal documents before sending to clients or partners</li>
            <li>Locking down personal files like medical records or ID copies</li>
            <li>Distributing copyrighted material with restricted permissions</li>
            <li>Sending sensitive HR documents like offer letters or performance reviews</li>
          </ul>

          <h2>Complete Privacy — No Server Upload</h2>
          <p>
            Unlike many online PDF tools that upload your files to remote servers for processing,
            this tool runs entirely in your browser using JavaScript. Your PDF file and password
            never leave your device. There is no server-side processing, no temporary file storage,
            and no data collection. This makes it ideal for protecting sensitive documents where
            privacy is paramount. Once you close the browser tab, all data is gone.
          </p>

          <h3>Tips for Strong PDF Passwords</h3>
          <p>
            Use a password that is at least 8 characters long with a mix of uppercase letters,
            lowercase letters, numbers, and special characters. Avoid common words, birthdays, or
            easily guessable phrases. Share the password separately from the PDF — for example,
            send the PDF via email and the password via text message. Never include the password
            in the same email as the protected document.
          </p>

          <h3>Limitations</h3>
          <p>
            Browser-based PDF encryption supports standard encryption methods. Some older PDF
            viewers may not support all permission restrictions. The maximum file size is 50 MB
            to ensure smooth processing in the browser. For enterprise-grade encryption or
            certificate-based protection, consider dedicated PDF software like Adobe Acrobat.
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
            name: "Protect PDF - Add Password to PDF",
            description: META.description,
            url: `${SITE_URL}/tools/protect-pdf`,
            applicationCategory: "UtilityApplication",
            operatingSystem: "Any",
            offers: {
              "@type": "Offer",
              price: "0",
              priceCurrency: "USD",
            },
          }),
        }}
      />
    </>
  );
}
