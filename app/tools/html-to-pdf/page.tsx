"use client";

import { useState, useRef, useCallback } from "react";
import { SITE_NAME, SITE_URL } from "@/lib/constants";

const META = {
  title: "HTML to PDF Converter - Save Webpage as PDF Online Free",
  description:
    "Convert HTML code or webpages to PDF. Paste HTML or a URL, preview the result, and save as PDF with custom paper size, orientation, and margins. Free online converter.",
  keywords:
    "html to pdf, webpage to pdf, url to pdf, convert website to pdf, save webpage as pdf, html to pdf converter",
};

type Mode = "html" | "url";
type PaperSize = "A4" | "Letter" | "Legal";
type Orientation = "portrait" | "landscape";
type MarginOption = "none" | "small" | "normal";

const PAPER_SIZES: Record<PaperSize, { width: string; height: string; label: string }> = {
  A4: { width: "210mm", height: "297mm", label: "A4 (210 x 297 mm)" },
  Letter: { width: "8.5in", height: "11in", label: "Letter (8.5 x 11 in)" },
  Legal: { width: "8.5in", height: "14in", label: "Legal (8.5 x 14 in)" },
};

const MARGIN_VALUES: Record<MarginOption, string> = {
  none: "0",
  small: "0.25in",
  normal: "0.75in",
};

export default function HtmlToPdfPage() {
  const [mode, setMode] = useState<Mode>("html");
  const [htmlCode, setHtmlCode] = useState<string>("");
  const [url, setUrl] = useState<string>("");
  const [urlLoaded, setUrlLoaded] = useState<boolean>(false);
  const [urlError, setUrlError] = useState<string>("");
  const [paperSize, setPaperSize] = useState<PaperSize>("A4");
  const [orientation, setOrientation] = useState<Orientation>("portrait");
  const [margin, setMargin] = useState<MarginOption>("normal");
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const handleLoadUrl = useCallback(() => {
    if (!url.trim()) return;
    let finalUrl = url.trim();
    if (!/^https?:\/\//i.test(finalUrl)) {
      finalUrl = "https://" + finalUrl;
    }
    try {
      new URL(finalUrl);
    } catch {
      setUrlError("Please enter a valid URL.");
      return;
    }
    setUrl(finalUrl);
    setUrlError("");
    setUrlLoaded(false);

    if (iframeRef.current) {
      iframeRef.current.src = finalUrl;
    }
  }, [url]);

  const handleIframeLoad = useCallback(() => {
    if (mode === "url" && url.trim()) {
      setUrlLoaded(true);
    }
  }, [mode, url]);

  const handleIframeError = useCallback(() => {
    setUrlError(
      "Could not load the page. The website may block iframe embedding due to CORS/X-Frame-Options."
    );
    setUrlLoaded(false);
  }, []);

  function generatePDF() {
    const paper = PAPER_SIZES[paperSize];
    const marginValue = MARGIN_VALUES[margin];
    const isLandscape = orientation === "landscape";
    const sizeWidth = isLandscape ? paper.height : paper.width;
    const sizeHeight = isLandscape ? paper.width : paper.height;

    if (mode === "html") {
      if (!htmlCode.trim()) return;

      const printWindow = window.open("", "_blank");
      if (!printWindow) {
        alert("Please allow pop-ups to generate the PDF.");
        return;
      }

      const isFullHtml = /^\s*<!doctype|^\s*<html/i.test(htmlCode.trim());

      let printContent: string;
      if (isFullHtml) {
        // Inject @page styles into the existing HTML
        const pageStyle = `<style>@page { size: ${sizeWidth} ${sizeHeight}; margin: ${marginValue}; }</style>`;
        const printScript = `<script>window.onload=function(){window.print();window.onafterprint=function(){window.close();};};<\/script>`;

        if (htmlCode.includes("</head>")) {
          printContent = htmlCode.replace("</head>", pageStyle + "</head>") + printScript;
        } else if (htmlCode.includes("<html")) {
          printContent = htmlCode.replace(/<html([^>]*)>/i, `<html$1><head>${pageStyle}</head>`) + printScript;
        } else {
          printContent = pageStyle + htmlCode + printScript;
        }
      } else {
        printContent = `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>HTML to PDF</title>
  <style>
    @page {
      size: ${sizeWidth} ${sizeHeight};
      margin: ${marginValue};
    }
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 14px; line-height: 1.6; color: #1a1a1a; }
  </style>
</head>
<body>
  ${htmlCode}
  <script>
    window.onload = function() {
      window.print();
      window.onafterprint = function() { window.close(); };
    };
  <\/script>
</body>
</html>`;
      }

      printWindow.document.write(printContent);
      printWindow.document.close();
    } else {
      // URL mode: try to print the iframe content or open in new window
      if (iframeRef.current) {
        try {
          iframeRef.current.contentWindow?.print();
        } catch {
          // Cross-origin: open the URL in a new window and trigger print
          const printWindow = window.open(url, "_blank");
          if (printWindow) {
            printWindow.addEventListener("load", () => {
              setTimeout(() => printWindow.print(), 500);
            });
          } else {
            alert("Please allow pop-ups to generate the PDF.");
          }
        }
      }
    }
  }

  const canGenerate = mode === "html" ? htmlCode.trim().length > 0 : url.trim().length > 0;

  return (
    <>
      <title>{META.title} | {SITE_NAME}</title>
      <meta name="description" content={META.description} />
      <meta name="keywords" content={META.keywords} />
      <meta property="og:title" content={META.title} />
      <meta property="og:description" content={META.description} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content="/tools/html-to-pdf" />
      <meta name="twitter:card" content="summary" />
      <meta name="twitter:title" content={META.title} />
      <meta name="twitter:description" content={META.description} />

      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-6">
          <a href="/" className="text-sm text-[var(--primary)] hover:underline">
            &larr; All Tools
          </a>
        </div>

        <h1 className="text-3xl font-extrabold mb-2">HTML to PDF Converter</h1>
        <p className="text-[var(--muted)] mb-8">
          Convert HTML code or webpages to PDF. Paste HTML or enter a URL, preview, and save as PDF.
        </p>

        <div className="ad-placeholder mb-8">Advertisement</div>

        {/* Mode Selector */}
        <div className="tool-card mb-6">
          <div className="flex gap-2 mb-6">
            <button
              onClick={() => setMode("html")}
              className={`px-4 py-2 rounded-lg font-medium text-sm transition-colors ${
                mode === "html"
                  ? "bg-[var(--primary)] text-white"
                  : "bg-[var(--muted-bg)] hover:bg-[var(--muted-bg)]"
              }`}
            >
              Paste HTML Code
            </button>
            <button
              onClick={() => setMode("url")}
              className={`px-4 py-2 rounded-lg font-medium text-sm transition-colors ${
                mode === "url"
                  ? "bg-[var(--primary)] text-white"
                  : "bg-[var(--muted-bg)] hover:bg-[var(--muted-bg)]"
              }`}
            >
              Enter URL
            </button>
          </div>

          {/* HTML Mode */}
          {mode === "html" && (
            <div className="mb-4">
              <label className="block text-sm font-medium mb-1">
                HTML Code
              </label>
              <textarea
                value={htmlCode}
                onChange={(e) => setHtmlCode(e.target.value)}
                rows={14}
                className="input-field w-full font-mono text-sm resize-y"
                placeholder={`Paste your HTML code here...\n\nExample:\n<h1>Hello World</h1>\n<p>This is a sample paragraph.</p>\n<ul>\n  <li>Item one</li>\n  <li>Item two</li>\n</ul>`}
              />
              <div className="text-xs text-[var(--muted)] mt-1">
                {htmlCode.length} characters
              </div>
            </div>
          )}

          {/* URL Mode */}
          {mode === "url" && (
            <div className="mb-4">
              <label className="block text-sm font-medium mb-1">
                Website URL
              </label>
              <div className="flex gap-2">
                <input
                  type="url"
                  value={url}
                  onChange={(e) => {
                    setUrl(e.target.value);
                    setUrlLoaded(false);
                    setUrlError("");
                  }}
                  onKeyDown={(e) => e.key === "Enter" && handleLoadUrl()}
                  className="input-field flex-1"
                  placeholder="https://example.com"
                />
                <button
                  onClick={handleLoadUrl}
                  disabled={!url.trim()}
                  className="btn-primary px-6 disabled:opacity-50"
                >
                  Load
                </button>
              </div>
              {urlError && (
                <p className="text-red-500 text-sm mt-2">{urlError}</p>
              )}
              <p className="text-xs text-[var(--muted)] mt-2">
                Note: Due to browser security (CORS), some websites may not load
                in the preview. For best results, paste the page&apos;s HTML
                source code directly using the &quot;Paste HTML Code&quot; tab.
              </p>
            </div>
          )}

          {/* Options */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
            <div>
              <label className="block text-sm font-medium mb-1">
                Paper Size
              </label>
              <select
                value={paperSize}
                onChange={(e) => setPaperSize(e.target.value as PaperSize)}
                className="input-field w-full"
              >
                {Object.entries(PAPER_SIZES).map(([key, val]) => (
                  <option key={key} value={key}>
                    {val.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Orientation
              </label>
              <select
                value={orientation}
                onChange={(e) => setOrientation(e.target.value as Orientation)}
                className="input-field w-full"
              >
                <option value="portrait">Portrait</option>
                <option value="landscape">Landscape</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Margins
              </label>
              <select
                value={margin}
                onChange={(e) => setMargin(e.target.value as MarginOption)}
                className="input-field w-full"
              >
                <option value="none">None</option>
                <option value="small">Small (0.25in)</option>
                <option value="normal">Normal (0.75in)</option>
              </select>
            </div>
          </div>

          <button
            onClick={generatePDF}
            disabled={!canGenerate}
            className="btn-primary w-full disabled:opacity-50"
          >
            Save as PDF
          </button>

          <p className="text-xs text-[var(--muted)] mt-3 text-center">
            Your browser&apos;s print dialog will open. Select &quot;Save as
            PDF&quot; as the destination to download.
          </p>
        </div>

        {/* Preview */}
        {mode === "html" && htmlCode.trim() && (
          <div className="result-card mb-8">
            <h2 className="text-lg font-bold mb-4">Preview</h2>
            <div className="border rounded-lg overflow-hidden bg-white" style={{ height: "500px" }}>
              <iframe
                srcDoc={htmlCode}
                className="w-full h-full"
                title="HTML Preview"
                sandbox="allow-same-origin"
              />
            </div>
          </div>
        )}

        {mode === "url" && url.trim() && (
          <div className="result-card mb-8">
            <h2 className="text-lg font-bold mb-4">
              Preview
              {urlLoaded && (
                <span className="text-sm font-normal text-green-600 ml-2">
                  Loaded
                </span>
              )}
            </h2>
            <div className="border rounded-lg overflow-hidden bg-white" style={{ height: "500px" }}>
              <iframe
                ref={iframeRef}
                className="w-full h-full"
                title="URL Preview"
                onLoad={handleIframeLoad}
                onError={handleIframeError}
                sandbox="allow-same-origin allow-scripts"
              />
            </div>
          </div>
        )}

        <div className="ad-placeholder mb-8">Advertisement</div>

        {/* SEO Content */}
        <div className="seo-content tool-card">
          <h2>Free Online HTML to PDF Converter</h2>
          <p>
            This free HTML to PDF converter lets you transform HTML code or any webpage into a
            downloadable PDF document directly in your browser. Whether you need to save a
            webpage for offline reading, archive a web article, generate a report from HTML,
            or convert a custom-designed HTML template into a shareable PDF, this tool handles
            it all with no server uploads and complete privacy.
          </p>

          <h2>Two Conversion Modes</h2>
          <p>
            The converter offers two flexible modes. In <strong>HTML mode</strong>, you paste
            raw HTML code into the editor. The tool renders a live preview in an iframe so you
            can see exactly how your content will appear. This is ideal for developers building
            HTML email templates, invoice layouts, resumes coded in HTML/CSS, or any custom
            markup. Full HTML documents with <code>&lt;!DOCTYPE&gt;</code> and <code>&lt;head&gt;</code>
            tags are supported, as well as HTML snippets and fragments.
          </p>
          <p>
            In <strong>URL mode</strong>, you enter the web address of any publicly accessible
            webpage. The tool loads it in an embedded iframe so you can preview the page before
            saving. Click &quot;Save as PDF&quot; to trigger the browser&apos;s native print
            dialog with the page ready to download. Note that some websites restrict iframe
            embedding due to CORS and X-Frame-Options headers. If a page does not load in the
            preview, right-click the page in your browser, select &quot;View Page Source&quot;,
            copy the HTML, and paste it in HTML mode instead.
          </p>

          <h2>Customizable PDF Output</h2>
          <p>
            Tailor your PDF output with three settings. <strong>Paper size</strong> supports A4
            (210 x 297 mm), US Letter (8.5 x 11 in), and Legal (8.5 x 14 in).
            <strong> Orientation</strong> can be set to portrait or landscape depending on your
            content layout. <strong>Margins</strong> offer three levels: none for edge-to-edge
            printing, small (0.25 inch) for compact documents, and normal (0.75 inch) for
            standard readability. These settings are injected via CSS <code>@page</code> rules
            so your browser&apos;s print engine applies them automatically.
          </p>

          <h2>How It Works</h2>
          <p>
            When you click &quot;Save as PDF&quot;, the tool opens a new browser window
            containing your rendered HTML with the appropriate page styles applied. The
            browser&apos;s built-in print dialog is triggered automatically. Simply select
            &quot;Save as PDF&quot; (or &quot;Microsoft Print to PDF&quot; on Windows) as
            the destination and click Save. The entire conversion happens locally in your
            browser. No data is uploaded to any server, making this completely private and
            secure.
          </p>

          <h3>Tips for Best Results</h3>
          <ul>
            <li>Allow pop-ups for this site so the print window can open</li>
            <li>In the print dialog, disable &quot;Headers and footers&quot; for a cleaner PDF</li>
            <li>Use &quot;Background graphics&quot; option in the print dialog to include background colors and images</li>
            <li>For complex web pages that do not load via URL, use View Source and paste in HTML mode</li>
            <li>Include inline CSS or <code>&lt;style&gt;</code> tags in your HTML for styled output</li>
            <li>Test with a simple HTML snippet first, then try more complex layouts</li>
          </ul>

          <h2>Common Use Cases</h2>
          <ul>
            <li><strong>Save articles for offline reading:</strong> Convert blog posts and news articles to PDF</li>
            <li><strong>Archive web pages:</strong> Create permanent PDF snapshots of web content</li>
            <li><strong>HTML invoices and reports:</strong> Generate PDF invoices from HTML templates</li>
            <li><strong>Print web receipts:</strong> Save online order confirmations and receipts</li>
            <li><strong>Developer testing:</strong> Preview how HTML renders and check print layouts</li>
            <li><strong>Convert email templates:</strong> Turn HTML email designs into PDF proofs</li>
          </ul>

          <h2>Supported Content</h2>
          <p>
            The converter supports standard HTML5 elements including headings, paragraphs,
            lists, tables, images (with absolute URLs or data URIs), links, forms, and
            semantic elements. CSS styling works via inline styles, embedded
            <code>&lt;style&gt;</code> blocks, and external stylesheets (when using full HTML
            documents). JavaScript is sandboxed in the preview but runs normally in the print
            window for dynamic content. Media queries including <code>@media print</code> are
            respected, allowing you to define print-specific styles.
          </p>

          <h3>Privacy and Security</h3>
          <p>
            All processing happens entirely in your browser using iframes and the native
            print API. Your HTML code and URLs are never sent to any external server. No
            cookies are stored, no analytics track your content, and nothing is logged.
            This makes the tool safe for converting sensitive documents, internal reports,
            and confidential HTML content.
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
            name: "HTML to PDF Converter",
            description: META.description,
            url: `${SITE_URL}/tools/html-to-pdf`,
            applicationCategory: "UtilityApplication",
            operatingSystem: "Any",
            offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
          }),
        }}
      />
    </>
  );
}
