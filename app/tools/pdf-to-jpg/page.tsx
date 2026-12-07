"use client";

import { useState, useRef } from "react";
import { SITE_NAME, SITE_URL } from "@/lib/constants";

const META = {
  title: "PDF to JPG Converter - Convert PDF Pages to Images Free Online",
  description:
    "Convert PDF to JPG images online for free. High quality conversion with adjustable quality. No upload needed — works 100% in your browser. Fast, private, unlimited.",
  keywords:
    "pdf to jpg, pdf to image, convert pdf to jpg, pdf converter, pdf to jpeg online free, pdf to png, pdf page to image",
};

export default function PdfToJpgPage() {
  const [file, setFile] = useState<File | null>(null);
  const [converting, setConverting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [pages, setPages] = useState<{ url: string; pageNum: number }[]>([]);
  const [error, setError] = useState("");
  const [quality, setQuality] = useState(90);
  const [scale, setScale] = useState(2);
  const fileRef = useRef<HTMLInputElement>(null);

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const handleFile = (f: File) => {
    if (f.type !== "application/pdf" && !f.name.endsWith(".pdf")) {
      setError("Please upload a PDF file.");
      return;
    }
    setFile(f);
    setPages([]);
    setError("");
    setProgress(0);
  };

  const convert = async () => {
    if (!file) return;
    setConverting(true);
    setProgress(5);
    setError("");
    setPages([]);

    try {
      const pdfjs = await import("pdfjs-dist");
      pdfjs.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.mjs`;

      const arrayBuffer = await file.arrayBuffer();
      setProgress(15);

      const pdf = await pdfjs.getDocument({ data: arrayBuffer }).promise;
      const totalPages = pdf.numPages;
      const results: { url: string; pageNum: number }[] = [];

      for (let i = 1; i <= totalPages; i++) {
        const page = await pdf.getPage(i);
        const viewport = page.getViewport({ scale });

        const canvas = document.createElement("canvas");
        canvas.width = viewport.width;
        canvas.height = viewport.height;

        // pdfjs-dist v6 requires the canvas parameter
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        await page.render({ canvas, viewport } as any).promise;

        const url = canvas.toDataURL("image/jpeg", quality / 100);
        results.push({ url, pageNum: i });

        setProgress(15 + Math.round((i / totalPages) * 80));
      }

      setPages(results);
      setProgress(100);
    } catch (err) {
      setError(
        `Conversion failed: ${err instanceof Error ? err.message : "Unknown error"}. Make sure the PDF is not password-protected.`
      );
    } finally {
      setConverting(false);
    }
  };

  const downloadAll = async () => {
    if (pages.length === 0) return;

    if (pages.length === 1) {
      const a = document.createElement("a");
      a.href = pages[0].url;
      a.download = `${file?.name.replace(/\.pdf$/i, "")}_page_1.jpg`;
      a.click();
      return;
    }

    try {
      const JSZip = (await import("jszip")).default;
      const zip = new JSZip();
      const baseName = file?.name.replace(/\.pdf$/i, "") || "pdf";

      for (const page of pages) {
        const res = await fetch(page.url);
        const blob = await res.blob();
        zip.file(`${baseName}_page_${page.pageNum}.jpg`, blob);
      }

      const content = await zip.generateAsync({ type: "blob" });
      const url = URL.createObjectURL(content);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${baseName}_images.zip`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      setError("Failed to create ZIP. Try downloading pages individually.");
    }
  };

  const downloadPage = (page: { url: string; pageNum: number }) => {
    const a = document.createElement("a");
    a.href = page.url;
    a.download = `${file?.name.replace(/\.pdf$/i, "")}_page_${page.pageNum}.jpg`;
    a.click();
  };

  return (
    <>
      <title>
        {META.title} | {SITE_NAME}
      </title>
      <meta name="description" content={META.description} />
      <meta name="keywords" content={META.keywords} />
      <link rel="canonical" href={`${SITE_URL}/tools/pdf-to-jpg`} />
      <meta property="og:title" content={META.title} />
      <meta property="og:description" content={META.description} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={`${SITE_URL}/tools/pdf-to-jpg`} />
      <meta name="twitter:card" content="summary" />
      <meta name="twitter:title" content={META.title} />
      <meta name="twitter:description" content={META.description} />

      <div className="max-w-4xl mx-auto px-4 py-8">
        <a href="/" className="text-[var(--primary)] hover:underline text-sm mb-4 inline-block">
          &larr; All Tools
        </a>

        <h1 className="text-3xl font-extrabold mb-2" style={{ color: "var(--foreground)" }}>
          PDF to JPG Converter
        </h1>
        <p style={{ color: "var(--muted)" }} className="mb-6">
          Convert PDF pages to high-quality JPG images. 100% free, works in your browser. No upload to any server.
        </p>

        <div className="tool-card mb-6">
          {/* File Upload */}
          <div
            className="border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-colors hover:border-[var(--primary)]"
            style={{ borderColor: "var(--card-border)" }}
            onClick={() => fileRef.current?.click()}
            onDragOver={(e) => {
              e.preventDefault();
              e.currentTarget.style.borderColor = "var(--primary)";
            }}
            onDragLeave={(e) => {
              e.currentTarget.style.borderColor = "var(--card-border)";
            }}
            onDrop={(e) => {
              e.preventDefault();
              e.currentTarget.style.borderColor = "var(--card-border)";
              if (e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]);
            }}
          >
            <input
              ref={fileRef}
              type="file"
              className="hidden"
              accept=".pdf,application/pdf"
              onChange={(e) => {
                if (e.target.files?.[0]) handleFile(e.target.files[0]);
              }}
            />
            {file ? (
              <div>
                <p className="text-3xl mb-2">📄</p>
                <p className="font-semibold" style={{ color: "var(--foreground)" }}>
                  {file.name}
                </p>
                <p className="text-sm" style={{ color: "var(--muted)" }}>
                  {formatSize(file.size)}
                </p>
              </div>
            ) : (
              <div>
                <p className="text-4xl mb-3">📄</p>
                <p className="font-semibold" style={{ color: "var(--foreground)" }}>
                  Drop a PDF file or click to upload
                </p>
                <p className="text-sm mt-1" style={{ color: "var(--muted)" }}>
                  Supports any PDF file
                </p>
              </div>
            )}
          </div>

          {/* Options */}
          {file && pages.length === 0 && (
            <div className="grid grid-cols-2 gap-4 mt-4">
              <div>
                <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                  JPG Quality: {quality}%
                </label>
                <input
                  type="range"
                  min="1"
                  max="100"
                  value={quality}
                  onChange={(e) => setQuality(Number(e.target.value))}
                  className="w-full"
                />
                <div className="flex justify-between text-xs" style={{ color: "var(--muted)" }}>
                  <span>Smaller file</span>
                  <span>Best quality</span>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                  Resolution Scale
                </label>
                <select
                  value={scale}
                  onChange={(e) => setScale(Number(e.target.value))}
                  className="input-field"
                >
                  <option value="1">1x (Fast, smaller)</option>
                  <option value="2">2x (Recommended)</option>
                  <option value="3">3x (High resolution)</option>
                </select>
              </div>
            </div>
          )}

          {/* Convert Button */}
          {file && pages.length === 0 && (
            <button
              onClick={convert}
              disabled={converting}
              className="btn-primary w-full mt-4 py-3 flex items-center justify-center gap-2"
            >
              {converting ? (
                <>
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Converting... {progress}%
                </>
              ) : (
                "Convert PDF to JPG"
              )}
            </button>
          )}

          {/* Progress */}
          {converting && (
            <div className="mt-3 h-2 rounded-full overflow-hidden" style={{ background: "var(--muted-bg)" }}>
              <div
                className="h-full rounded-full bg-[var(--primary)] transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="mt-4 bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-red-700 text-sm">
              {error}
            </div>
          )}

          {/* Results */}
          {pages.length > 0 && (
            <div className="mt-6">
              <div className="flex items-center justify-between mb-4">
                <p className="font-bold" style={{ color: "var(--foreground)" }}>
                  {pages.length} page{pages.length !== 1 ? "s" : ""} converted
                </p>
                <div className="flex gap-2">
                  <button onClick={downloadAll} className="btn-primary py-2 px-4 text-sm">
                    {pages.length > 1 ? "Download All (ZIP)" : "Download JPG"}
                  </button>
                  <button
                    onClick={() => {
                      setFile(null);
                      setPages([]);
                      setProgress(0);
                    }}
                    className="py-2 px-4 text-sm rounded-lg border cursor-pointer"
                    style={{ borderColor: "var(--card-border)", color: "var(--foreground)" }}
                  >
                    Convert Another
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {pages.map((page) => (
                  <div
                    key={page.pageNum}
                    className="rounded-lg overflow-hidden border cursor-pointer hover:shadow-lg transition-shadow"
                    style={{ borderColor: "var(--card-border)" }}
                    onClick={() => downloadPage(page)}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={page.url}
                      alt={`Page ${page.pageNum}`}
                      className="w-full h-auto"
                    />
                    <div className="p-2 text-center text-sm" style={{ color: "var(--muted)" }}>
                      Page {page.pageNum} — Click to download
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* SEO Content */}
        <div className="seo-content tool-card">
          <h2>Free PDF to JPG Converter Online</h2>
          <p>
            Our PDF to JPG converter is a powerful, free online tool that transforms each page of your
            PDF document into a high-quality JPEG image. Whether you need to extract images from a
            presentation, convert a scanned document for sharing, or turn individual pages into photos,
            this tool handles it all with ease. Each page of your PDF is converted into a separate JPG
            image that you can download individually or as a ZIP archive. No software to install, no
            file uploads to external servers — your PDF stays on your device throughout the entire
            conversion process, ensuring complete privacy and security.
          </p>

          <h2>How to Convert PDF to JPG</h2>
          <p>
            Converting your PDF files to JPG images takes just a few simple steps. First, drag and drop
            your PDF file onto the upload area, or click to browse and select a file from your computer.
            Next, adjust the JPG quality slider to control the balance between image quality and file
            size. A higher quality setting produces sharper images but larger files. You can also choose
            the resolution scale to increase the output DPI for print-quality results. Finally, click the
            convert button and watch as each page is rendered into a crisp JPG image with a real-time
            progress indicator.
          </p>
          <ul>
            <li>Upload or drag &amp; drop your PDF file into the converter</li>
            <li>Adjust the JPG quality slider (1-100%, higher quality = larger file size)</li>
            <li>Choose the resolution scale (2x recommended for most uses)</li>
            <li>Click &quot;Convert PDF to JPG&quot; and wait for the conversion</li>
            <li>Preview the converted pages and download them individually or as a ZIP</li>
          </ul>

          <h2>Key Features</h2>
          <ul>
            <li><strong>100% Client-Side Processing:</strong> Your PDF never leaves your computer. All rendering and conversion happens in the browser using pdf.js technology, the same engine used by Firefox.</li>
            <li><strong>Adjustable JPG Quality:</strong> Fine-tune the output quality from 1% to 100% with a simple slider. Lower quality means smaller file sizes, while higher quality preserves detail.</li>
            <li><strong>Resolution Scale Control:</strong> Choose from 1x to 3x resolution scaling. The 2x default works great for most uses, while 3x is ideal for printing and high-DPI displays.</li>
            <li><strong>Thumbnail Previews:</strong> See a visual grid of all converted pages before downloading. Click any thumbnail to download that individual page.</li>
            <li><strong>ZIP Download:</strong> Download all converted pages at once as a convenient ZIP archive using JSZip, with each image named sequentially for easy organization.</li>
            <li><strong>Progress Tracking:</strong> A real-time progress bar shows exactly how far along the conversion is, so you always know the status.</li>
            <li><strong>Drag and Drop:</strong> Simply drag a PDF from your file explorer and drop it onto the upload area for instant loading.</li>
          </ul>

          <h2>High Quality Conversion</h2>
          <p>
            Unlike many online PDF converters that produce blurry, low-resolution images, our tool
            renders each PDF page at up to 3x resolution for crystal-clear output. The quality slider
            lets you control the JPEG compression level — set it to 100% for maximum quality or lower
            it for smaller file sizes. This makes our converter ideal for presentations, printing,
            social media sharing, or any use case where image quality matters.
          </p>

          <h2>When to Use PDF to JPG Conversion</h2>
          <p>
            There are many practical reasons to convert PDF pages to JPG images. Social media platforms
            like Instagram, Twitter, and Facebook accept JPG uploads but not PDFs, making this tool
            perfect for sharing document content online. If you need to include a page from a PDF in a
            PowerPoint presentation or Word document, converting it to JPG first ensures maximum
            compatibility. Web developers often convert PDF content to images for embedding in websites,
            since JPG files load faster and display universally across all browsers without requiring a
            PDF plugin. Other common use cases include creating document thumbnails, printing individual
            pages, archiving content in a universally viewable format, and using pages in image editing
            software.
          </p>

          <h2>Privacy and Security</h2>
          <p>
            Your PDF files are processed entirely in your browser using PDF.js. No data is sent to any
            server, no account is required, and there are no file size limits beyond your device&apos;s
            memory. This makes it the most secure way to convert sensitive documents like contracts,
            financial statements, medical records, or personal files. Once you close or refresh the page,
            all data is cleared from memory automatically. Unlike server-based converters, there is zero
            risk of your documents being stored, shared, or accessed by third parties.
          </p>

          <h3>Supported PDF Types</h3>
          <p>
            This converter works with standard PDF documents including text-based PDFs, scanned documents,
            presentations exported to PDF, and multi-page reports. Password-protected PDFs must be
            unlocked first before conversion. For best results with scanned documents, use a higher
            resolution scale (3x) to capture fine details and ensure text remains legible in the
            converted images.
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
            name: "PDF to JPG Converter",
            description: META.description,
            url: `${SITE_URL}/tools/pdf-to-jpg`,
            applicationCategory: "MultimediaApplication",
            operatingSystem: "Any",
            offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
          }),
        }}
      />
    </>
  );
}
