"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { SITE_NAME, SITE_URL } from "@/lib/constants";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface RedactionRect {
  id: string;
  page: number; // 1-based
  x: number; // CSS px relative to page canvas
  y: number;
  width: number;
  height: number;
}

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

const uid = () => Math.random().toString(36).slice(2, 10);

const ZOOM_LEVELS = [0.5, 0.75, 1, 1.25, 1.5, 2];

const META = {
  title: "Redact PDF - Black Out Sensitive Text Free",
  description:
    "Permanently redact sensitive information from PDF documents. Draw black boxes to remove text, images, or data. Free online PDF redaction tool — everything runs in your browser.",
  keywords:
    "redact pdf, black out text in pdf, pdf redaction tool, censor pdf, remove sensitive information pdf, pdf blackout tool",
};

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function RedactPdfPage() {
  /* ----- File / PDF state ----- */
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [pdfBytes, setPdfBytes] = useState<ArrayBuffer | null>(null);
  const [numPages, setNumPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [renderScale] = useState(2); // retina

  /* ----- Redaction state ----- */
  const [redactions, setRedactions] = useState<RedactionRect[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [redactColor, setRedactColor] = useState<"black" | "white">("black");
  const [zoom, setZoom] = useState(1);
  const [downloading, setDownloading] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  /* ----- Refs ----- */
  const canvasRefs = useRef<Map<number, HTMLCanvasElement>>(new Map());
  const fileInputRef = useRef<HTMLInputElement>(null);
  const pageDims = useRef<Map<number, { w: number; h: number }>>(new Map());

  /* Drawing ref */
  const drawRef = useRef<{
    page: number;
    startX: number;
    startY: number;
    currentX: number;
    currentY: number;
  } | null>(null);
  const [activeDrawRect, setActiveDrawRect] = useState<{
    page: number;
    x: number;
    y: number;
    width: number;
    height: number;
  } | null>(null);

  /* ---------------------------------------------------------------- */
  /*  PDF Loading & Rendering                                          */
  /* ---------------------------------------------------------------- */

  const renderPdf = useCallback(
    async (data: ArrayBuffer) => {
      try {
        setLoading(true);
        setError("");
        const pdfjs = await import("pdfjs-dist");
        pdfjs.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.mjs`;

        const pdf = await pdfjs.getDocument({ data: data.slice(0) }).promise;
        setNumPages(pdf.numPages);

        // Wait a tick for canvases to mount
        await new Promise((r) => setTimeout(r, 50));

        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i);
          const viewport = page.getViewport({ scale: renderScale });

          const canvas = canvasRefs.current.get(i);
          if (!canvas) continue;
          canvas.width = viewport.width;
          canvas.height = viewport.height;
          canvas.style.width = `${viewport.width / renderScale}px`;
          canvas.style.height = `${viewport.height / renderScale}px`;

          pageDims.current.set(i, {
            w: viewport.width / renderScale,
            h: viewport.height / renderScale,
          });

          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          await page.render({ canvas, viewport } as any).promise;
        }

        setCurrentPage(1);
      } catch (e) {
        setError(
          `Failed to load PDF: ${e instanceof Error ? e.message : "Unknown error"}`
        );
      } finally {
        setLoading(false);
      }
    },
    [renderScale]
  );

  /* Re-render when numPages changes (canvases might not be mounted on first try) */
  useEffect(() => {
    if (pdfBytes && numPages > 0) {
      const timer = setTimeout(() => renderPdf(pdfBytes), 60);
      return () => clearTimeout(timer);
    }
  }, [numPages]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ---------------------------------------------------------------- */
  /*  File handling                                                     */
  /* ---------------------------------------------------------------- */

  const handleFile = useCallback(
    async (file: File) => {
      if (file.type !== "application/pdf") {
        setError("Please select a valid PDF file.");
        return;
      }
      if (file.size > 100 * 1024 * 1024) {
        setError("File too large. Maximum 100 MB.");
        return;
      }
      setPdfFile(file);
      setRedactions([]);
      setSelectedId(null);
      setCurrentPage(1);
      setError("");

      const buffer = await file.arrayBuffer();
      setPdfBytes(buffer);
      await renderPdf(buffer);
    },
    [renderPdf]
  );

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) handleFile(f);
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const f = e.dataTransfer.files?.[0];
    if (f) handleFile(f);
  };

  /* ---------------------------------------------------------------- */
  /*  Drawing redaction rectangles                                      */
  /* ---------------------------------------------------------------- */

  const getRelativePos = (
    e: React.MouseEvent,
    pageNum: number
  ): { x: number; y: number } | null => {
    const canvas = canvasRefs.current.get(pageNum);
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left) / zoom,
      y: (e.clientY - rect.top) / zoom,
    };
  };

  const onMouseDown = (e: React.MouseEvent, pageNum: number) => {
    // Don't start drawing if clicking on an existing redaction
    const target = e.target as HTMLElement;
    if (target.dataset.redaction) {
      return;
    }
    setSelectedId(null);
    const pos = getRelativePos(e, pageNum);
    if (!pos) return;
    drawRef.current = {
      page: pageNum,
      startX: pos.x,
      startY: pos.y,
      currentX: pos.x,
      currentY: pos.y,
    };
  };

  const onMouseMove = (e: React.MouseEvent, pageNum: number) => {
    if (!drawRef.current || drawRef.current.page !== pageNum) return;
    const pos = getRelativePos(e, pageNum);
    if (!pos) return;
    drawRef.current.currentX = pos.x;
    drawRef.current.currentY = pos.y;

    const { startX, startY, currentX, currentY } = drawRef.current;
    setActiveDrawRect({
      page: pageNum,
      x: Math.min(startX, currentX),
      y: Math.min(startY, currentY),
      width: Math.abs(currentX - startX),
      height: Math.abs(currentY - startY),
    });
  };

  const onMouseUp = () => {
    if (!drawRef.current) return;
    const { page, startX, startY, currentX, currentY } = drawRef.current;
    const width = Math.abs(currentX - startX);
    const height = Math.abs(currentY - startY);

    // Only create rectangle if it's big enough
    if (width > 5 && height > 5) {
      const newRect: RedactionRect = {
        id: uid(),
        page,
        x: Math.min(startX, currentX),
        y: Math.min(startY, currentY),
        width,
        height,
      };
      setRedactions((prev) => [...prev, newRect]);
    }

    drawRef.current = null;
    setActiveDrawRect(null);
  };

  /* ---------------------------------------------------------------- */
  /*  Delete redaction                                                  */
  /* ---------------------------------------------------------------- */

  const deleteRedaction = (id: string) => {
    setRedactions((prev) => prev.filter((r) => r.id !== id));
    if (selectedId === id) setSelectedId(null);
  };

  const deleteAllOnPage = () => {
    setRedactions((prev) => prev.filter((r) => r.page !== currentPage));
    setSelectedId(null);
  };

  const deleteAll = () => {
    setRedactions([]);
    setSelectedId(null);
  };

  /* ---------------------------------------------------------------- */
  /*  Keyboard shortcuts                                                */
  /* ---------------------------------------------------------------- */

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Delete" || e.key === "Backspace") {
        if (selectedId) {
          e.preventDefault();
          deleteRedaction(selectedId);
        }
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [selectedId]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ---------------------------------------------------------------- */
  /*  Redact & Download                                                 */
  /* ---------------------------------------------------------------- */

  const handleRedactAndDownload = async () => {
    if (!pdfBytes || redactions.length === 0) return;
    setDownloading(true);

    try {
      const pdfjs = await import("pdfjs-dist");
      pdfjs.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.mjs`;
      const { PDFDocument, rgb } = await import("pdf-lib");

      const colorVal = redactColor === "black" ? rgb(0, 0, 0) : rgb(1, 1, 1);

      // Load source PDF with pdfjs to render pages as images
      const srcPdf = await pdfjs.getDocument({ data: pdfBytes.slice(0) }).promise;
      const totalPages = srcPdf.numPages;

      // Create a new PDF
      const newPdfDoc = await PDFDocument.create();

      for (let i = 1; i <= totalPages; i++) {
        const page = await srcPdf.getPage(i);
        const viewport = page.getViewport({ scale: 2 }); // high quality

        // Render page to canvas
        const offCanvas = document.createElement("canvas");
        offCanvas.width = viewport.width;
        offCanvas.height = viewport.height;
        const ctx = offCanvas.getContext("2d")!;

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        await page.render({
          canvasContext: ctx,
          viewport,
        } as any).promise;

        // Draw redaction rectangles on canvas (to truly remove text)
        const pageRedactions = redactions.filter((r) => r.page === i);
        const dims = pageDims.current.get(i);

        if (pageRedactions.length > 0 && dims) {
          const scaleX = viewport.width / dims.w;
          const scaleY = viewport.height / dims.h;

          ctx.fillStyle = redactColor === "black" ? "#000000" : "#ffffff";
          for (const rect of pageRedactions) {
            ctx.fillRect(
              rect.x * scaleX,
              rect.y * scaleY,
              rect.width * scaleX,
              rect.height * scaleY
            );
          }
        }

        // Convert canvas to PNG and embed in new PDF
        const imgDataUrl = offCanvas.toDataURL("image/png");
        const imgBytes = Uint8Array.from(
          atob(imgDataUrl.split(",")[1]),
          (c) => c.charCodeAt(0)
        );
        const pngImage = await newPdfDoc.embedPng(imgBytes);

        // Get original page dimensions
        const origViewport = page.getViewport({ scale: 1 });
        const newPage = newPdfDoc.addPage([
          origViewport.width,
          origViewport.height,
        ]);

        newPage.drawImage(pngImage, {
          x: 0,
          y: 0,
          width: origViewport.width,
          height: origViewport.height,
        });

        // Also draw opaque rectangles on top (belt and suspenders)
        if (pageRedactions.length > 0 && dims) {
          const pdfScaleX = origViewport.width / dims.w;
          const pdfScaleY = origViewport.height / dims.h;

          for (const rect of pageRedactions) {
            // PDF Y is bottom-up, screen Y is top-down
            const pdfX = rect.x * pdfScaleX;
            const pdfY =
              origViewport.height -
              (rect.y + rect.height) * pdfScaleY;
            const pdfW = rect.width * pdfScaleX;
            const pdfH = rect.height * pdfScaleY;

            newPage.drawRectangle({
              x: pdfX,
              y: pdfY,
              width: pdfW,
              height: pdfH,
              color: colorVal,
            });
          }
        }
      }

      const finalBytes = await newPdfDoc.save();
      const blob = new Blob([new Uint8Array(finalBytes)], {
        type: "application/pdf",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = pdfFile
        ? pdfFile.name.replace(/\.pdf$/i, "_redacted.pdf")
        : "redacted.pdf";
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      setError(
        `Redaction failed: ${e instanceof Error ? e.message : "Unknown error"}`
      );
    } finally {
      setDownloading(false);
    }
  };

  /* ---------------------------------------------------------------- */
  /*  Render                                                            */
  /* ---------------------------------------------------------------- */

  const pageRedactions = redactions.filter((r) => r.page === currentPage);
  const totalRedactions = redactions.length;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* JSON-LD */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebApplication",
            name: `${META.title} | ${SITE_NAME}`,
            url: `${SITE_URL}/tools/redact-pdf`,
            description: META.description,
            applicationCategory: "UtilityApplication",
            operatingSystem: "Any",
            offers: {
              "@type": "Offer",
              price: "0",
              priceCurrency: "USD",
            },
            featureList: [
              "Draw redaction boxes over PDF text",
              "Permanently remove underlying text",
              "Black or white redaction color",
              "Page navigation and zoom",
              "Client-side processing",
              "Free with no signup",
            ],
          }),
        }}
      />

      {/* Header */}
      <h1 className="text-3xl font-bold mb-2">
        Redact PDF <span className="text-lg font-normal text-gray-500">- Black Out Sensitive Text Free</span>
      </h1>
      <p className="text-gray-600 mb-6">
        Draw rectangles over text you want to redact. The underlying content is permanently removed from the downloaded PDF.
      </p>

      {/* Upload area */}
      {!pdfFile ? (
        <div
          className={`tool-card border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition-colors ${
            dragOver
              ? "border-blue-500 bg-blue-50"
              : "border-gray-300 hover:border-blue-400"
          }`}
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={onDrop}
          onClick={() => fileInputRef.current?.click()}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,application/pdf"
            onChange={onFileChange}
            className="hidden"
          />
          <div className="text-5xl mb-4">█</div>
          <p className="text-lg font-semibold mb-2">
            Drop a PDF here or click to upload
          </p>
          <p className="text-sm text-gray-500">Maximum file size: 100 MB</p>
        </div>
      ) : (
        <>
          {/* Toolbar */}
          <div className="tool-card mb-4">
            <div className="flex flex-wrap items-center gap-3">
              {/* File info */}
              <div className="flex items-center gap-2 mr-auto">
                <span className="text-sm font-medium truncate max-w-[200px]">
                  {pdfFile.name}
                </span>
                <button
                  className="text-xs text-red-600 hover:underline"
                  onClick={() => {
                    setPdfFile(null);
                    setPdfBytes(null);
                    setNumPages(0);
                    setRedactions([]);
                    setSelectedId(null);
                    setError("");
                  }}
                >
                  Remove
                </button>
              </div>

              {/* Redaction color */}
              <div className="flex items-center gap-2">
                <label className="text-sm font-medium">Color:</label>
                <button
                  className={`w-7 h-7 rounded border-2 ${
                    redactColor === "black"
                      ? "border-blue-500 ring-2 ring-blue-200"
                      : "border-gray-300"
                  }`}
                  style={{ backgroundColor: "#000" }}
                  onClick={() => setRedactColor("black")}
                  title="Black"
                />
                <button
                  className={`w-7 h-7 rounded border-2 ${
                    redactColor === "white"
                      ? "border-blue-500 ring-2 ring-blue-200"
                      : "border-gray-300"
                  }`}
                  style={{ backgroundColor: "#fff" }}
                  onClick={() => setRedactColor("white")}
                  title="White"
                />
              </div>

              {/* Zoom controls */}
              <div className="flex items-center gap-1">
                <button
                  className="btn-primary !py-1 !px-2 text-sm"
                  onClick={() => {
                    const idx = ZOOM_LEVELS.indexOf(zoom);
                    if (idx > 0) setZoom(ZOOM_LEVELS[idx - 1]);
                  }}
                  disabled={zoom === ZOOM_LEVELS[0]}
                >
                  -
                </button>
                <span className="text-sm font-medium w-14 text-center">
                  {Math.round(zoom * 100)}%
                </span>
                <button
                  className="btn-primary !py-1 !px-2 text-sm"
                  onClick={() => {
                    const idx = ZOOM_LEVELS.indexOf(zoom);
                    if (idx < ZOOM_LEVELS.length - 1)
                      setZoom(ZOOM_LEVELS[idx + 1]);
                  }}
                  disabled={zoom === ZOOM_LEVELS[ZOOM_LEVELS.length - 1]}
                >
                  +
                </button>
              </div>

              {/* Page navigation */}
              {numPages > 1 && (
                <div className="flex items-center gap-1">
                  <button
                    className="btn-primary !py-1 !px-2 text-sm"
                    onClick={() =>
                      setCurrentPage((p) => Math.max(1, p - 1))
                    }
                    disabled={currentPage <= 1}
                  >
                    Prev
                  </button>
                  <span className="text-sm font-medium w-20 text-center">
                    {currentPage} / {numPages}
                  </span>
                  <button
                    className="btn-primary !py-1 !px-2 text-sm"
                    onClick={() =>
                      setCurrentPage((p) => Math.min(numPages, p + 1))
                    }
                    disabled={currentPage >= numPages}
                  >
                    Next
                  </button>
                </div>
              )}

              {/* Clear actions */}
              {totalRedactions > 0 && (
                <div className="flex items-center gap-2">
                  <button
                    className="text-xs text-gray-600 hover:text-red-600 hover:underline"
                    onClick={deleteAllOnPage}
                    title="Remove all redactions on this page"
                  >
                    Clear page
                  </button>
                  <button
                    className="text-xs text-gray-600 hover:text-red-600 hover:underline"
                    onClick={deleteAll}
                    title="Remove all redactions"
                  >
                    Clear all
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Warning banner */}
          <div className="bg-amber-50 border border-amber-300 rounded-lg p-3 mb-4 text-sm text-amber-800">
            <strong>Warning:</strong> Redaction is permanent. The original text
            will be removed from the downloaded PDF. The document is re-rendered
            as images so no hidden text remains underneath.
          </div>

          {/* Instruction */}
          <p className="text-sm text-gray-500 mb-3">
            Click and drag on the page to draw redaction rectangles.
            Click a rectangle to select it, then press <kbd className="px-1 py-0.5 bg-gray-100 rounded text-xs">Delete</kbd> to remove.
          </p>

          {/* PDF canvas area */}
          {loading ? (
            <div className="text-center py-16 text-gray-500">
              Loading PDF...
            </div>
          ) : error ? (
            <div className="text-center py-8 text-red-600">{error}</div>
          ) : (
            <div className="overflow-auto border rounded-lg bg-gray-100 p-4 mb-4">
              {Array.from({ length: numPages }, (_, i) => i + 1).map(
                (pageNum) => (
                  <div
                    key={pageNum}
                    className="relative mx-auto mb-4 shadow-lg bg-white inline-block"
                    style={{
                      display: pageNum === currentPage ? "block" : "none",
                      transformOrigin: "top left",
                      transform: `scale(${zoom})`,
                    }}
                    onMouseDown={(e) => onMouseDown(e, pageNum)}
                    onMouseMove={(e) => onMouseMove(e, pageNum)}
                    onMouseUp={onMouseUp}
                    onMouseLeave={onMouseUp}
                  >
                    <canvas
                      ref={(el) => {
                        if (el) canvasRefs.current.set(pageNum, el);
                      }}
                      className="block"
                    />

                    {/* Overlay for redaction rectangles */}
                    <div className="absolute inset-0" style={{ cursor: "crosshair" }}>
                      {/* Existing redactions on this page */}
                      {redactions
                        .filter((r) => r.page === pageNum)
                        .map((r) => (
                          <div
                            key={r.id}
                            data-redaction="true"
                            className={`absolute ${
                              selectedId === r.id
                                ? "ring-2 ring-blue-500 ring-offset-1"
                                : ""
                            }`}
                            style={{
                              left: r.x,
                              top: r.y,
                              width: r.width,
                              height: r.height,
                              backgroundColor:
                                redactColor === "black" ? "#000" : "#fff",
                              opacity: 0.85,
                              cursor: "pointer",
                            }}
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedId(
                                selectedId === r.id ? null : r.id
                              );
                            }}
                            title="Click to select, then press Delete to remove"
                          >
                            {selectedId === r.id && (
                              <button
                                className="absolute -top-3 -right-3 w-6 h-6 bg-red-500 text-white rounded-full text-xs flex items-center justify-center hover:bg-red-600 shadow"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  deleteRedaction(r.id);
                                }}
                                title="Delete redaction"
                              >
                                X
                              </button>
                            )}
                          </div>
                        ))}

                      {/* Active drawing rectangle */}
                      {activeDrawRect &&
                        activeDrawRect.page === pageNum && (
                          <div
                            className="absolute border-2 border-dashed"
                            style={{
                              left: activeDrawRect.x,
                              top: activeDrawRect.y,
                              width: activeDrawRect.width,
                              height: activeDrawRect.height,
                              borderColor:
                                redactColor === "black"
                                  ? "#000"
                                  : "#999",
                              backgroundColor:
                                redactColor === "black"
                                  ? "rgba(0,0,0,0.3)"
                                  : "rgba(255,255,255,0.5)",
                              pointerEvents: "none",
                            }}
                          />
                        )}
                    </div>
                  </div>
                )
              )}
            </div>
          )}

          {/* Redaction summary & download */}
          {totalRedactions > 0 && (
            <div className="result-card">
              <h3 className="font-semibold mb-2">
                Redaction Summary
              </h3>
              <p className="text-sm text-gray-600 mb-3">
                {totalRedactions} redaction{totalRedactions !== 1 ? "s" : ""}{" "}
                across{" "}
                {new Set(redactions.map((r) => r.page)).size} page
                {new Set(redactions.map((r) => r.page)).size !== 1
                  ? "s"
                  : ""}
              </p>
              <div className="flex flex-wrap gap-2 mb-3">
                {Array.from(new Set(redactions.map((r) => r.page)))
                  .sort((a, b) => a - b)
                  .map((p) => (
                    <span
                      key={p}
                      className="text-xs bg-gray-100 px-2 py-1 rounded cursor-pointer hover:bg-gray-200"
                      onClick={() => setCurrentPage(p)}
                    >
                      Page {p}:{" "}
                      {redactions.filter((r) => r.page === p).length}{" "}
                      redaction
                      {redactions.filter((r) => r.page === p).length !== 1
                        ? "s"
                        : ""}
                    </span>
                  ))}
              </div>
              <button
                className="btn-primary"
                onClick={handleRedactAndDownload}
                disabled={downloading}
              >
                {downloading
                  ? "Processing..."
                  : `Redact & Download (${totalRedactions} area${totalRedactions !== 1 ? "s" : ""})`}
              </button>
            </div>
          )}
        </>
      )}

      {/* SEO Content */}
      <div className="tool-card mt-10 prose prose-gray max-w-none">
        <h2 className="text-2xl font-bold mb-4">
          Free Online PDF Redaction Tool
        </h2>
        <p>
          PDF redaction is the process of permanently removing sensitive
          information from a document. Unlike simply placing a black box over
          text in a word processor, true redaction ensures the underlying data is
          completely eliminated -- it cannot be copied, searched, or extracted by
          anyone who opens the file. Our free PDF redaction tool runs entirely in
          your browser, meaning your documents never leave your device. No files
          are uploaded to any server, ensuring complete privacy.
        </p>

        <h3 className="text-xl font-semibold mt-6 mb-3">
          Why PDF Redaction Matters
        </h3>
        <p>
          Organizations, law firms, healthcare providers, and government
          agencies handle sensitive documents daily. Social security numbers,
          financial data, medical records, proprietary business information, and
          personal identifiers must be properly redacted before documents are
          shared or made public. Failing to redact correctly can lead to data
          breaches, identity theft, and violations of privacy regulations such
          as GDPR, HIPAA, and CCPA.
        </p>
        <p>
          Many high-profile data leaks have occurred because someone simply drew
          a black box over text in a PDF without actually removing the
          underlying content. The text remained selectable and extractable
          underneath the visual cover. Our tool avoids this critical mistake by
          re-rendering each page as an image with the redacted areas permanently
          blacked out, then reconstructing the PDF. The original text layer is
          completely destroyed in the redacted regions.
        </p>

        <h3 className="text-xl font-semibold mt-6 mb-3">
          How This Tool Works
        </h3>
        <p>
          Upload your PDF document using the file picker or drag and drop. The
          pages are rendered locally in your browser using the same technology
          that powers the Firefox PDF viewer. Navigate between pages and use
          zoom controls to find the exact areas you need to redact. Click and
          drag to draw redaction rectangles over sensitive content. You can
          choose between black and white redaction colors to match your needs.
        </p>
        <p>
          When you click &quot;Redact &amp; Download,&quot; each page is rendered to a
          high-resolution canvas, the redaction rectangles are painted over the
          content, and the result is embedded as an image in a new PDF document.
          This two-step process -- canvas rendering plus pdf-lib rectangle
          overlay -- guarantees that no text data remains underneath the
          redacted areas. The resulting file is a clean PDF with pages that look
          identical to the original, minus the redacted content.
        </p>

        <h3 className="text-xl font-semibold mt-6 mb-3">
          GDPR, HIPAA &amp; Privacy Compliance
        </h3>
        <p>
          Under the General Data Protection Regulation (GDPR), organizations
          must protect personal data and can face fines up to 4% of annual
          global turnover for non-compliance. HIPAA in the United States imposes
          strict requirements on the handling of protected health information
          (PHI). Proper PDF redaction is a critical part of meeting these
          requirements when sharing documents internally or externally.
        </p>
        <p>
          Because this tool processes everything client-side, your sensitive
          documents are never transmitted over the internet. There are no
          third-party servers involved, no temporary storage, and no cloud
          processing. This makes it ideal for handling documents that contain
          PII (personally identifiable information), financial records, legal
          documents, or medical data. The entire redaction workflow happens
          within your browser tab and the processed file is downloaded directly
          to your device.
        </p>

        <h3 className="text-xl font-semibold mt-6 mb-3">
          Tips for Effective PDF Redaction
        </h3>
        <ul className="list-disc pl-6 space-y-2">
          <li>
            Always verify redacted documents by trying to select or search for
            the redacted text in the downloaded file. With this tool, the text
            is permanently removed, but it is good practice to double-check.
          </li>
          <li>
            Redact all instances of sensitive data, not just the first
            occurrence. Use your browser&apos;s search function on the original
            document to find every mention.
          </li>
          <li>
            Consider redacting metadata as well. Document properties, author
            names, and creation dates can contain sensitive information. This
            tool creates a fresh PDF, so original metadata is not carried over.
          </li>
          <li>
            Keep an unredacted copy in a secure location before performing
            redaction, in case you need to reference the original content later.
          </li>
          <li>
            Use white redaction when you want the redacted areas to blend with
            the page background, or black redaction when you want to clearly
            indicate that content has been removed.
          </li>
        </ul>

        <h3 className="text-xl font-semibold mt-6 mb-3">
          Common Use Cases
        </h3>
        <p>
          Legal professionals use PDF redaction to prepare court documents for
          public filing, removing privileged communications, witness identities,
          and confidential business information. HR departments redact salary
          details and personal information from employment records. Healthcare
          organizations redact patient names and medical record numbers from
          research documents. Real estate agents redact financial details from
          property documents. Government agencies redact classified information
          from FOIA (Freedom of Information Act) responses.
        </p>
        <p>
          Whether you need to censor a single line of text or black out entire
          sections across a multi-page document, this free online PDF redaction
          tool gives you precise control with a simple click-and-drag interface.
          No software installation required, no account needed, and your
          documents remain completely private.
        </p>
      </div>
    </div>
  );
}
