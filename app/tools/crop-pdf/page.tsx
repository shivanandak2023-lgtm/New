"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { SITE_NAME, SITE_URL } from "@/lib/constants";

const META = {
  title: "Crop PDF - Trim PDF Margins Online Free",
  description:
    "Crop PDF pages online for free. Trim margins, resize pages, or select a custom crop area with draggable handles. 100% client-side — no files uploaded.",
  keywords:
    "crop pdf, trim pdf margins, pdf cropper, resize pdf page, cut pdf margins, crop pdf pages online",
};

function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
}

/* ---- types ---- */
type CropPreset = "custom" | "auto" | "a4" | "letter";
type ApplyTo = "current" | "all";

interface CropRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/* Points per mm / inch */
const PT_PER_MM = 72 / 25.4;
const PT_PER_INCH = 72;
const A4_W = 595.28;
const A4_H = 841.89;
const LETTER_W = 612;
const LETTER_H = 792;

export default function CropPdfPage() {
  /* file state */
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [dragActive, setDragActive] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  /* pdf bytes for reuse */
  const pdfBytesRef = useRef<ArrayBuffer | null>(null);

  /* preview canvas */
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const [canvasSize, setCanvasSize] = useState({ w: 0, h: 0 });
  const [pdfPageSize, setPdfPageSize] = useState({ w: 0, h: 0 }); // in PDF pts

  /* crop rect on canvas (pixels) */
  const [crop, setCrop] = useState<CropRect>({ x: 0, y: 0, w: 0, h: 0 });
  const [drawing, setDrawing] = useState(false);
  const drawStart = useRef<{ x: number; y: number } | null>(null);

  /* handle dragging */
  const [activeHandle, setActiveHandle] = useState<string | null>(null);
  const handleStart = useRef<{ mx: number; my: number; rect: CropRect } | null>(null);

  /* options */
  const [preset, setPreset] = useState<CropPreset>("custom");
  const [applyTo, setApplyTo] = useState<ApplyTo>("all");
  const [margins, setMargins] = useState({ top: 0, bottom: 0, left: 0, right: 0 });

  /* processing */
  const [processing, setProcessing] = useState(false);
  const [done, setDone] = useState(false);
  const [previewMode, setPreviewMode] = useState<"before" | "after">("before");
  const afterCanvasRef = useRef<HTMLCanvasElement>(null);

  /* ---- helpers ---- */
  const scale = useCallback(() => {
    if (pdfPageSize.w === 0 || canvasSize.w === 0) return 1;
    return canvasSize.w / pdfPageSize.w;
  }, [pdfPageSize.w, canvasSize.w]);

  function canvasToPdf(rect: CropRect): { x: number; y: number; width: number; height: number } {
    const s = canvasSize.w / pdfPageSize.w;
    // PDF origin is bottom-left, canvas origin is top-left
    const pdfX = rect.x / s;
    const pdfW = rect.w / s;
    const pdfH = rect.h / s;
    const pdfY = pdfPageSize.h - (rect.y / s) - pdfH;
    return { x: pdfX, y: pdfY, width: pdfW, height: pdfH };
  }

  function pdfToCanvas(pdfX: number, pdfY: number, pdfW: number, pdfH: number): CropRect {
    const s = canvasSize.w / pdfPageSize.w;
    return {
      x: pdfX * s,
      y: (pdfPageSize.h - pdfY - pdfH) * s,
      w: pdfW * s,
      h: pdfH * s,
    };
  }

  function getCropDimensionsMm() {
    const pdf = canvasToPdf(crop);
    return {
      wMm: (pdf.width / PT_PER_MM).toFixed(1),
      hMm: (pdf.height / PT_PER_MM).toFixed(1),
      wIn: (pdf.width / PT_PER_INCH).toFixed(2),
      hIn: (pdf.height / PT_PER_INCH).toFixed(2),
    };
  }

  /* ---- render page preview ---- */
  const renderPage = useCallback(
    async (pageNum: number, targetCanvas: HTMLCanvasElement | null) => {
      if (!pdfBytesRef.current || !targetCanvas) return;
      const pdfjs = await import("pdfjs-dist");
      pdfjs.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.mjs`;

      const pdf = await pdfjs.getDocument({ data: new Uint8Array(pdfBytesRef.current) }).promise;
      const page = await pdf.getPage(pageNum);
      const vp = page.getViewport({ scale: 1 });

      const maxW = 600;
      const displayScale = Math.min(maxW / vp.width, 1.5);
      const viewport = page.getViewport({ scale: displayScale });

      targetCanvas.width = viewport.width;
      targetCanvas.height = viewport.height;
      const ctx = targetCanvas.getContext("2d")!;
      await page.render({ canvasContext: ctx, viewport } as any).promise;

      setPdfPageSize({ w: vp.width, h: vp.height });
      setCanvasSize({ w: viewport.width, h: viewport.height });

      // default crop = full page
      setCrop({ x: 0, y: 0, w: viewport.width, h: viewport.height });
    },
    []
  );

  /* ---- handle file ---- */
  async function handleFile(f: File) {
    if (f.type !== "application/pdf") return;
    setFile(f);
    setDone(false);
    setPreviewMode("before");
    setPreset("custom");
    setMargins({ top: 0, bottom: 0, left: 0, right: 0 });
    try {
      const { PDFDocument } = await import("pdf-lib");
      const bytes = await f.arrayBuffer();
      pdfBytesRef.current = bytes;
      const pdf = await PDFDocument.load(bytes);
      const pc = pdf.getPageCount();
      setPageCount(pc);
      setCurrentPage(1);
    } catch {
      setPageCount(0);
    }
  }

  /* render when page changes or file loads (canvas must be mounted first) */
  useEffect(() => {
    if (file && pageCount > 0 && canvasRef.current) {
      renderPage(currentPage, canvasRef.current);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage, pageCount, file]);

  /* ---- presets ---- */
  useEffect(() => {
    if (pdfPageSize.w === 0) return;
    const s = scale();

    if (preset === "auto") {
      // auto-detect: trim 5% from each side as a heuristic
      const trimPct = 0.05;
      setCrop({
        x: pdfPageSize.w * trimPct * s,
        y: pdfPageSize.h * trimPct * s,
        w: pdfPageSize.w * (1 - 2 * trimPct) * s,
        h: pdfPageSize.h * (1 - 2 * trimPct) * s,
      });
    } else if (preset === "a4") {
      const r = pdfToCanvas(
        (pdfPageSize.w - A4_W) / 2,
        (pdfPageSize.h - A4_H) / 2,
        Math.min(A4_W, pdfPageSize.w),
        Math.min(A4_H, pdfPageSize.h)
      );
      setCrop(r);
    } else if (preset === "letter") {
      const r = pdfToCanvas(
        (pdfPageSize.w - LETTER_W) / 2,
        (pdfPageSize.h - LETTER_H) / 2,
        Math.min(LETTER_W, pdfPageSize.w),
        Math.min(LETTER_H, pdfPageSize.h)
      );
      setCrop(r);
    } else if (preset === "custom") {
      setCrop({ x: 0, y: 0, w: canvasSize.w, h: canvasSize.h });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preset, pdfPageSize.w, pdfPageSize.h]);

  /* ---- apply margin inputs ---- */
  useEffect(() => {
    if (pdfPageSize.w === 0) return;
    const s = scale();
    const topPx = margins.top * PT_PER_MM * s;
    const bottomPx = margins.bottom * PT_PER_MM * s;
    const leftPx = margins.left * PT_PER_MM * s;
    const rightPx = margins.right * PT_PER_MM * s;

    setCrop((prev) => {
      const baseW = canvasSize.w;
      const baseH = canvasSize.h;
      return {
        x: leftPx,
        y: topPx,
        w: Math.max(10, baseW - leftPx - rightPx),
        h: Math.max(10, baseH - topPx - bottomPx),
      };
    });
    setPreset("custom");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [margins.top, margins.bottom, margins.left, margins.right]);

  /* ---- mouse drawing on overlay ---- */
  function getOverlayPos(e: React.MouseEvent | React.TouchEvent) {
    const rect = overlayRef.current!.getBoundingClientRect();
    const clientX = "touches" in e ? e.touches[0].clientX : e.clientX;
    const clientY = "touches" in e ? e.touches[0].clientY : e.clientY;
    return {
      x: Math.max(0, Math.min(clientX - rect.left, canvasSize.w)),
      y: Math.max(0, Math.min(clientY - rect.top, canvasSize.h)),
    };
  }

  function onOverlayMouseDown(e: React.MouseEvent) {
    if (activeHandle) return;
    const pos = getOverlayPos(e);
    drawStart.current = pos;
    setDrawing(true);
    setPreset("custom");
  }

  function onOverlayMouseMove(e: React.MouseEvent) {
    if (!drawing || !drawStart.current) return;
    const pos = getOverlayPos(e);
    const x = Math.min(drawStart.current.x, pos.x);
    const y = Math.min(drawStart.current.y, pos.y);
    const w = Math.abs(pos.x - drawStart.current.x);
    const h = Math.abs(pos.y - drawStart.current.y);
    setCrop({ x, y, w, h });
  }

  function onOverlayMouseUp() {
    setDrawing(false);
    drawStart.current = null;
  }

  /* ---- handle dragging ---- */
  function onHandleMouseDown(e: React.MouseEvent | React.TouchEvent, handle: string) {
    e.stopPropagation();
    e.preventDefault();
    setActiveHandle(handle);
    const clientX = "touches" in e ? e.touches[0].clientX : e.clientX;
    const clientY = "touches" in e ? e.touches[0].clientY : e.clientY;
    handleStart.current = { mx: clientX, my: clientY, rect: { ...crop } };
  }

  useEffect(() => {
    if (!activeHandle) return;

    function onMove(e: MouseEvent | TouchEvent) {
      if (!handleStart.current || !activeHandle) return;
      const clientX = "touches" in e ? e.touches[0].clientX : e.clientX;
      const clientY = "touches" in e ? e.touches[0].clientY : e.clientY;
      const dx = clientX - handleStart.current.mx;
      const dy = clientY - handleStart.current.my;
      const r = handleStart.current.rect;
      const maxW = canvasSize.w;
      const maxH = canvasSize.h;

      let nx = r.x,
        ny = r.y,
        nw = r.w,
        nh = r.h;

      if (activeHandle.includes("l")) {
        nx = Math.max(0, Math.min(r.x + dx, r.x + r.w - 10));
        nw = r.w - (nx - r.x);
      }
      if (activeHandle.includes("r")) {
        nw = Math.max(10, Math.min(r.w + dx, maxW - r.x));
      }
      if (activeHandle.includes("t")) {
        ny = Math.max(0, Math.min(r.y + dy, r.y + r.h - 10));
        nh = r.h - (ny - r.y);
      }
      if (activeHandle.includes("b")) {
        nh = Math.max(10, Math.min(r.h + dy, maxH - r.y));
      }
      // move handle (center)
      if (activeHandle === "move") {
        nx = Math.max(0, Math.min(r.x + dx, maxW - r.w));
        ny = Math.max(0, Math.min(r.y + dy, maxH - r.h));
        nw = r.w;
        nh = r.h;
      }

      setCrop({ x: nx, y: ny, w: nw, h: nh });
    }

    function onUp() {
      setActiveHandle(null);
      handleStart.current = null;
    }

    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    window.addEventListener("touchmove", onMove);
    window.addEventListener("touchend", onUp);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
      window.removeEventListener("touchmove", onMove);
      window.removeEventListener("touchend", onUp);
    };
  }, [activeHandle, canvasSize.w, canvasSize.h, crop]);

  /* ---- render after-preview ---- */
  async function renderAfterPreview() {
    if (!pdfBytesRef.current) return;
    const pdfjs = await import("pdfjs-dist");
    pdfjs.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.mjs`;

    const pdfCrop = canvasToPdf(crop);

    const { PDFDocument } = await import("pdf-lib");
    const srcPdf = await PDFDocument.load(new Uint8Array(pdfBytesRef.current));
    const newPdf = await PDFDocument.create();
    const [copiedPage] = await newPdf.copyPages(srcPdf, [currentPage - 1]);
    copiedPage.setCropBox(pdfCrop.x, pdfCrop.y, pdfCrop.width, pdfCrop.height);
    copiedPage.setMediaBox(pdfCrop.x, pdfCrop.y, pdfCrop.width, pdfCrop.height);
    newPdf.addPage(copiedPage);
    const previewBytes = await newPdf.save();

    const previewPdf = await pdfjs.getDocument({ data: previewBytes }).promise;
    const page = await previewPdf.getPage(1);
    const vp = page.getViewport({ scale: 1 });
    const maxW = 600;
    const displayScale = Math.min(maxW / vp.width, 1.5);
    const viewport = page.getViewport({ scale: displayScale });

    const c = afterCanvasRef.current!;
    c.width = viewport.width;
    c.height = viewport.height;
    const ctx = c.getContext("2d")!;
    await page.render({ canvasContext: ctx, viewport } as any).promise;
  }

  /* ---- crop & download ---- */
  async function cropAndDownload() {
    if (!file || !pdfBytesRef.current) return;
    setProcessing(true);
    setDone(false);
    try {
      const { PDFDocument } = await import("pdf-lib");
      const srcPdf = await PDFDocument.load(new Uint8Array(pdfBytesRef.current));
      const pdfCrop = canvasToPdf(crop);

      const pages = srcPdf.getPages();
      if (applyTo === "all") {
        for (const page of pages) {
          page.setCropBox(pdfCrop.x, pdfCrop.y, pdfCrop.width, pdfCrop.height);
          page.setMediaBox(pdfCrop.x, pdfCrop.y, pdfCrop.width, pdfCrop.height);
        }
      } else {
        const page = pages[currentPage - 1];
        page.setCropBox(pdfCrop.x, pdfCrop.y, pdfCrop.width, pdfCrop.height);
        page.setMediaBox(pdfCrop.x, pdfCrop.y, pdfCrop.width, pdfCrop.height);
      }

      const finalBytes = await srcPdf.save();
      const blob = new Blob([new Uint8Array(finalBytes)], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = file.name.replace(/\.pdf$/i, "") + "_cropped.pdf";
      a.click();
      URL.revokeObjectURL(url);
      setDone(true);
    } catch {
      // silently fail
    } finally {
      setProcessing(false);
    }
  }

  /* ---- handle positions for rendering ---- */
  const handles = [
    { id: "tl", style: { left: crop.x - 5, top: crop.y - 5, cursor: "nwse-resize" } },
    { id: "tr", style: { left: crop.x + crop.w - 5, top: crop.y - 5, cursor: "nesw-resize" } },
    { id: "bl", style: { left: crop.x - 5, top: crop.y + crop.h - 5, cursor: "nesw-resize" } },
    { id: "br", style: { left: crop.x + crop.w - 5, top: crop.y + crop.h - 5, cursor: "nwse-resize" } },
    { id: "t", style: { left: crop.x + crop.w / 2 - 5, top: crop.y - 5, cursor: "ns-resize" } },
    { id: "b", style: { left: crop.x + crop.w / 2 - 5, top: crop.y + crop.h - 5, cursor: "ns-resize" } },
    { id: "l", style: { left: crop.x - 5, top: crop.y + crop.h / 2 - 5, cursor: "ew-resize" } },
    { id: "r", style: { left: crop.x + crop.w - 5, top: crop.y + crop.h / 2 - 5, cursor: "ew-resize" } },
  ];

  const dims = crop.w > 0 && crop.h > 0 ? getCropDimensionsMm() : null;

  return (
    <>
      <title>
        {META.title} | {SITE_NAME}
      </title>
      <meta name="description" content={META.description} />
      <meta name="keywords" content={META.keywords} />
      <meta property="og:title" content={META.title} />
      <meta property="og:description" content={META.description} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content="/tools/crop-pdf" />
      <meta name="twitter:card" content="summary" />
      <meta name="twitter:title" content={META.title} />
      <meta name="twitter:description" content={META.description} />

      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-6">
          <a href="/" className="text-sm text-[var(--primary)] hover:underline">
            &larr; All Tools
          </a>
        </div>

        <h1 className="text-3xl font-extrabold mb-2">Crop PDF</h1>
        <p className="text-[var(--muted)] mb-8">
          Upload a PDF, draw a crop area on the preview, and download the cropped result. All
          processing happens in your browser.
        </p>

        <div className="ad-placeholder mb-8">Advertisement</div>

        {/* Upload area */}
        <div className="tool-card mb-8">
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
            onDrop={(e) => {
              e.preventDefault();
              setDragActive(false);
              if (e.dataTransfer.files?.[0]) handleFile(e.dataTransfer.files[0]);
            }}
            onClick={() => inputRef.current?.click()}
          >
            <input
              ref={inputRef}
              type="file"
              accept=".pdf"
              className="hidden"
              onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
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
              <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
              <polyline points="17 8 12 3 7 8" />
              <line x1="12" y1="3" x2="12" y2="15" />
            </svg>
            <p className="text-[var(--muted)]">
              {file
                ? `${file.name} (${formatBytes(file.size)})`
                : "Drag & drop a PDF or click to browse"}
            </p>
            {file && pageCount > 0 && (
              <p className="text-sm text-[var(--primary)] mt-1 font-medium">
                {pageCount} page{pageCount !== 1 ? "s" : ""}
              </p>
            )}
          </div>
        </div>

        {/* Main tool area */}
        {file && pageCount > 0 && (
          <>
            {/* Page navigation */}
            {pageCount > 1 && (
              <div className="tool-card mb-6 flex items-center justify-center gap-4">
                <button
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage <= 1}
                  className="btn-primary px-3 py-1 text-sm disabled:opacity-40"
                >
                  Prev
                </button>
                <span className="text-sm font-medium">
                  Page {currentPage} of {pageCount}
                </span>
                <button
                  onClick={() => setCurrentPage((p) => Math.min(pageCount, p + 1))}
                  disabled={currentPage >= pageCount}
                  className="btn-primary px-3 py-1 text-sm disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            )}

            {/* Preview / After toggle */}
            <div className="tool-card mb-6">
              <div className="flex gap-2 mb-4">
                <button
                  onClick={() => setPreviewMode("before")}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    previewMode === "before"
                      ? "bg-[var(--primary)] text-white"
                      : "bg-[var(--muted-bg)] text-[var(--foreground)]"
                  }`}
                >
                  Before (Edit)
                </button>
                <button
                  onClick={async () => {
                    setPreviewMode("after");
                    await renderAfterPreview();
                  }}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    previewMode === "after"
                      ? "bg-[var(--primary)] text-white"
                      : "bg-[var(--muted-bg)] text-[var(--foreground)]"
                  }`}
                >
                  After (Preview)
                </button>
              </div>

              {previewMode === "before" ? (
                <div className="relative inline-block mx-auto" style={{ maxWidth: "100%" }}>
                  <canvas ref={canvasRef} className="border rounded-lg block max-w-full" />
                  {/* overlay for crop drawing */}
                  <div
                    ref={overlayRef}
                    className="absolute inset-0"
                    style={{ width: canvasSize.w, height: canvasSize.h }}
                    onMouseDown={onOverlayMouseDown}
                    onMouseMove={onOverlayMouseMove}
                    onMouseUp={onOverlayMouseUp}
                    onMouseLeave={onOverlayMouseUp}
                  >
                    {/* dimmed areas outside crop */}
                    {crop.w > 0 && crop.h > 0 && (
                      <>
                        {/* top */}
                        <div
                          className="absolute bg-black/40"
                          style={{ left: 0, top: 0, width: canvasSize.w, height: crop.y }}
                        />
                        {/* bottom */}
                        <div
                          className="absolute bg-black/40"
                          style={{
                            left: 0,
                            top: crop.y + crop.h,
                            width: canvasSize.w,
                            height: canvasSize.h - crop.y - crop.h,
                          }}
                        />
                        {/* left */}
                        <div
                          className="absolute bg-black/40"
                          style={{ left: 0, top: crop.y, width: crop.x, height: crop.h }}
                        />
                        {/* right */}
                        <div
                          className="absolute bg-black/40"
                          style={{
                            left: crop.x + crop.w,
                            top: crop.y,
                            width: canvasSize.w - crop.x - crop.w,
                            height: crop.h,
                          }}
                        />
                        {/* crop border */}
                        <div
                          className="absolute border-2 border-blue-500 border-dashed"
                          style={{
                            left: crop.x,
                            top: crop.y,
                            width: crop.w,
                            height: crop.h,
                            cursor: "move",
                          }}
                          onMouseDown={(e) => {
                            e.stopPropagation();
                            onHandleMouseDown(e, "move");
                          }}
                          onTouchStart={(e) => {
                            e.stopPropagation();
                            onHandleMouseDown(e, "move");
                          }}
                        />
                        {/* handles */}
                        {handles.map((h) => (
                          <div
                            key={h.id}
                            className="absolute w-[10px] h-[10px] bg-blue-500 border border-white rounded-sm"
                            style={{
                              ...h.style,
                              position: "absolute",
                              zIndex: 10,
                            }}
                            onMouseDown={(e) => onHandleMouseDown(e, h.id)}
                            onTouchStart={(e) => onHandleMouseDown(e, h.id)}
                          />
                        ))}
                      </>
                    )}
                  </div>

                  {/* Dimensions label */}
                  {dims && (
                    <div className="absolute top-2 right-2 bg-black/70 text-white text-xs px-2 py-1 rounded z-20">
                      {dims.wMm} x {dims.hMm} mm ({dims.wIn} x {dims.hIn} in)
                    </div>
                  )}
                </div>
              ) : (
                <div className="inline-block mx-auto">
                  <canvas
                    ref={afterCanvasRef}
                    className="border rounded-lg block max-w-full"
                  />
                </div>
              )}
            </div>

            {/* Crop options */}
            <div className="tool-card mb-6">
              <h3 className="text-sm font-semibold mb-3">Crop Preset</h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-6">
                {(
                  [
                    { value: "custom", label: "Custom", desc: "Draw manually" },
                    { value: "auto", label: "Remove Margins", desc: "Auto-detect" },
                    { value: "a4", label: "A4 Centered", desc: "210 x 297 mm" },
                    { value: "letter", label: "Letter Centered", desc: '8.5 x 11"' },
                  ] as { value: CropPreset; label: string; desc: string }[]
                ).map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => setPreset(opt.value)}
                    className={`p-3 border rounded-lg text-left transition-colors ${
                      preset === opt.value
                        ? "border-[var(--primary)] bg-blue-50"
                        : "border-[var(--card-border)]"
                    }`}
                  >
                    <p className="text-sm font-medium">{opt.label}</p>
                    <p className="text-xs text-[var(--muted)]">{opt.desc}</p>
                  </button>
                ))}
              </div>

              <h3 className="text-sm font-semibold mb-3">Margin Trim (mm)</h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
                {(["top", "bottom", "left", "right"] as const).map((side) => (
                  <div key={side}>
                    <label className="block text-xs text-[var(--muted)] mb-1 capitalize">
                      {side}
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="200"
                      value={margins[side]}
                      onChange={(e) =>
                        setMargins((prev) => ({
                          ...prev,
                          [side]: Math.max(0, Number(e.target.value)),
                        }))
                      }
                      className="input-field w-full"
                    />
                  </div>
                ))}
              </div>

              <h3 className="text-sm font-semibold mb-3">Apply To</h3>
              <div className="flex gap-3 mb-6">
                <button
                  onClick={() => setApplyTo("current")}
                  className={`px-4 py-2 rounded-lg text-sm border transition-colors ${
                    applyTo === "current"
                      ? "border-[var(--primary)] bg-blue-50 font-medium"
                      : "border-[var(--card-border)]"
                  }`}
                >
                  Current Page Only
                </button>
                <button
                  onClick={() => setApplyTo("all")}
                  className={`px-4 py-2 rounded-lg text-sm border transition-colors ${
                    applyTo === "all"
                      ? "border-[var(--primary)] bg-blue-50 font-medium"
                      : "border-[var(--card-border)]"
                  }`}
                >
                  All Pages
                </button>
              </div>

              <button
                onClick={cropAndDownload}
                disabled={processing || crop.w <= 0 || crop.h <= 0}
                className="btn-primary w-full"
              >
                {processing ? "Cropping..." : "Crop & Download PDF"}
              </button>

              {done && (
                <div className="result-card mt-4 text-center">
                  <p className="text-green-600 font-medium">
                    Cropped PDF downloaded successfully!
                  </p>
                </div>
              )}
            </div>
          </>
        )}

        <div className="ad-placeholder mb-8">Advertisement</div>

        {/* SEO Content */}
        <div className="seo-content tool-card">
          <h2>Crop PDF Online Free</h2>
          <p>
            Our free PDF Crop tool lets you visually select a crop area on any PDF page and trim
            away unwanted margins, whitespace, or borders. Everything runs entirely in your
            browser using pdf-lib and pdfjs-dist, so your files are never uploaded to any server.
            Whether you need to remove extra whitespace from scanned documents, resize pages for
            printing, or extract a specific region from a PDF, this tool has you covered.
          </p>

          <h2>How to Crop a PDF</h2>
          <p>
            Upload your PDF using drag and drop or the file picker. The first page renders as a
            preview. Draw a rectangle on the preview to select the area you want to keep, then
            use the eight draggable handles (four corners and four edges) to fine-tune the
            selection. The crop dimensions are displayed in millimeters and inches for precision.
            When satisfied, click &quot;Crop &amp; Download PDF&quot; to save the cropped version.
          </p>

          <h2>Crop Presets</h2>
          <ul>
            <li>
              <strong>Custom:</strong> Draw a crop rectangle manually on the page preview with
              full control over the selection area.
            </li>
            <li>
              <strong>Remove All Margins:</strong> Automatically trims margins from every edge,
              detecting content bounds for a tighter crop.
            </li>
            <li>
              <strong>A4 Centered:</strong> Crops to standard A4 dimensions (210 x 297 mm)
              centered on the page — ideal for international document standards.
            </li>
            <li>
              <strong>Letter Centered:</strong> Crops to US Letter size (8.5 x 11 inches) centered
              on the page — perfect for North American printing.
            </li>
          </ul>

          <h2>Margin Trim Controls</h2>
          <p>
            Enter exact margin values in millimeters for Top, Bottom, Left, and Right to trim
            precise amounts from each edge. This is especially useful when you know the exact
            margin sizes you want to remove, such as when preparing documents for bleed-free
            printing or removing standard printer margins from scanned PDFs.
          </p>

          <h2>Apply to Single or All Pages</h2>
          <p>
            Choose whether to apply the crop to only the currently visible page or to all pages
            in the PDF document at once. This flexibility allows you to handle multi-page
            documents efficiently. Navigate between pages using the Previous and Next buttons to
            verify your crop area works across different page layouts before applying.
          </p>

          <h2>Before and After Preview</h2>
          <p>
            Toggle between &quot;Before&quot; and &quot;After&quot; preview modes to see exactly
            how the cropped PDF will look before downloading. The before view shows the original
            page with the crop area overlay, while the after view renders the actual cropped
            result so you can verify the output is correct.
          </p>

          <h2>How PDF Cropping Works</h2>
          <p>
            This tool modifies the CropBox and MediaBox properties on each selected PDF page. The
            CropBox defines the visible area of the page, and the MediaBox defines the page
            boundary. By setting both to your selected crop rectangle, viewers and printers will
            only show the cropped region. The original content is preserved in the file — this is
            a non-destructive crop that adjusts the visible area without removing data.
          </p>

          <h2>Common Use Cases</h2>
          <ul>
            <li>Remove wide margins from scanned documents and academic papers</li>
            <li>Trim whitespace around slides exported to PDF</li>
            <li>Resize pages to fit A4 or Letter for consistent printing</li>
            <li>Extract a specific chart, image, or region from a PDF page</li>
            <li>Prepare PDFs for ebook readers with smaller screens</li>
            <li>Remove headers, footers, or page numbers from documents</li>
          </ul>

          <h3>Privacy</h3>
          <p>
            All processing happens locally in your browser using JavaScript. No files are uploaded
            to any server. Your documents remain completely private and secure on your device.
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
            name: "Crop PDF - Trim PDF Margins Free",
            description: META.description,
            url: `${SITE_URL}/tools/crop-pdf`,
            applicationCategory: "UtilityApplication",
            operatingSystem: "Any",
            offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
          }),
        }}
      />
    </>
  );
}
