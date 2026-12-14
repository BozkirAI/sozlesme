import { useEffect, useRef, useState } from "react";
import type { ChangeEvent, PointerEvent } from "react";
import { Check, Eraser, ImagePlus, PenTool, Trash2, Type } from "lucide-react";
import type { SignatureData } from "../types/contract";
import {
  buildCalligraphySvgDataUrl,
  CALLIGRAPHY_STYLES,
} from "../lib/calligraphySvg";
import { IconMorphButton } from "./IconMorphButton";

interface SignaturePadPanelProps {
  partyLabel: string;
  partyDefaultName: string;
  signature: SignatureData;
  onChange: (next: SignatureData) => void;
  onConfirmSignature: () => void;
}

interface StrokePoint {
  x: number;
  y: number;
  t: number;
}

export function SignaturePadPanel({
  partyLabel,
  partyDefaultName,
  signature,
  onChange,
  onConfirmSignature,
}: SignaturePadPanelProps) {
  const [tab, setTab] = useState<"draw" | "type">(
    signature.mode === "type" ? "type" : "draw"
  );
  const [confirmedFlash, setConfirmedFlash] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const lastPointRef = useRef<StrokePoint | null>(null);
  const lastMidRef = useRef<{ x: number; y: number } | null>(null);
  const lastWidthRef = useRef(2.2);
  const hasDrawnRef = useRef(false);

  // Prepare HiDPI canvas once mounted or when switching back to draw tab
  useEffect(() => {
    if (tab !== "draw") return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = 420;
    const height = 140;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = "#0f172a";

    // Restore existing drawn signature onto canvas if available
    if (signature.mode === "draw" && signature.dataUrl) {
      const img = new Image();
      img.onload = () => {
        ctx.clearRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        hasDrawnRef.current = true;
      };
      img.src = signature.dataUrl;
    } else {
      hasDrawnRef.current = false;
    }
  }, [tab]);

  const getCanvasCoords = (e: PointerEvent<HTMLCanvasElement>): StrokePoint => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const scaleX = 420 / rect.width;
    const scaleY = 140 / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
      t: performance.now(),
    };
  };

  const handlePointerDown = (e: PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drawingRef.current = true;
    const pt = getCanvasCoords(e);
    lastPointRef.current = pt;
    lastMidRef.current = { x: pt.x, y: pt.y };
    lastWidthRef.current = 2.4;
    hasDrawnRef.current = true;

    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.fillStyle = "#0f172a";
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 1.2, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  const handlePointerMove = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const canvas = canvasRef.current;
    const prev = lastPointRef.current;
    const prevMid = lastMidRef.current;
    if (!canvas || !prev || !prevMid) return;

    const pt = getCanvasCoords(e);
    const dx = pt.x - prev.x;
    const dy = pt.y - prev.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 1.2) return;

    const dt = Math.max(pt.t - prev.t, 1);
    const velocity = dist / dt; // px per ms
    // Velocity-sensitive fountain ink: faster = thinner, slower = richer stroke
    const targetWidth = Math.max(1.05, Math.min(3.5, 3.3 - velocity * 1.45));
    const smoothWidth = lastWidthRef.current * 0.65 + targetWidth * 0.35;

    const midX = (prev.x + pt.x) / 2;
    const midY = (prev.y + pt.y) / 2;

    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = smoothWidth;
      ctx.beginPath();
      ctx.moveTo(prevMid.x, prevMid.y);
      ctx.quadraticCurveTo(prev.x, prev.y, midX, midY);
      ctx.stroke();
    }

    lastPointRef.current = pt;
    lastMidRef.current = { x: midX, y: midY };
    lastWidthRef.current = smoothWidth;
  };

  const finishStroke = () => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    lastPointRef.current = null;
    lastMidRef.current = null;
    const canvas = canvasRef.current;
    if (!canvas || !hasDrawnRef.current) return;
    const dataUrl = canvas.toDataURL("image/png");
    onChange({
      ...signature,
      mode: "draw",
      dataUrl,
    });
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext("2d");
      if (ctx) ctx.clearRect(0, 0, 420, 140);
    }
    hasDrawnRef.current = false;
    onChange({
      ...signature,
      mode: "none",
      dataUrl: null,
      confirmedAt: null,
    });
  };

  const updateTypedSignature = (name: string, style: 0 | 1 | 2 | 3) => {
    const svgUrl = buildCalligraphySvgDataUrl(name, style);
    onChange({
      ...signature,
      mode: name.trim() ? "type" : "none",
      typedName: name,
      typedStyle: style,
      dataUrl: svgUrl || null,
    });
  };

  const handleStampUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        onChange({
          ...signature,
          stampDataUrl: reader.result,
        });
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleConfirm = () => {
    if (!signature.dataUrl && !signature.stampDataUrl) {
      // If user clicks confirm with empty typed name, auto-fill from party name
      if (tab === "type" && partyDefaultName.trim()) {
        const autoUrl = buildCalligraphySvgDataUrl(
          partyDefaultName,
          signature.typedStyle
        );
        onChange({
          ...signature,
          mode: "type",
          typedName: partyDefaultName,
          dataUrl: autoUrl,
          confirmedAt: new Date().toISOString(),
        });
      } else {
        return;
      }
    } else {
      onChange({
        ...signature,
        confirmedAt: new Date().toISOString(),
      });
    }
    onConfirmSignature();
    setConfirmedFlash(true);
    window.setTimeout(() => setConfirmedFlash(false), 1400);
  };

  return (
    <div className="surface-card p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold text-[var(--ink-primary)]">
            {partyLabel}
          </h3>
          <p className="text-xs text-[var(--ink-muted)]">
            {signature.confirmedAt
              ? "İmza A4 belgesine onaylanarak eklendi."
              : "El yazısı çizin, kaligrafi oluşturun veya PNG kaşe ekleyin."}
          </p>
        </div>

        <div
          className="inline-flex rounded-[var(--radius-control)] border border-[var(--border-hairline)] bg-[var(--surface-subtle)] p-0.5"
          role="group"
          aria-label={`${partyLabel} imza yöntemi`}
        >
          <button
            type="button"
            onClick={() => setTab("draw")}
            className={`inline-flex items-center gap-1 rounded-[6px] px-2.5 py-1 text-xs font-semibold ${
              tab === "draw"
                ? "bg-[var(--inv-bg)] text-[var(--inv-ink)]"
                : "text-[var(--ink-secondary)]"
            }`}
          >
            <PenTool className="h-3 w-3" aria-hidden="true" />
            El Yazısı
          </button>
          <button
            type="button"
            onClick={() => {
              setTab("type");
              if (!signature.typedName && partyDefaultName) {
                updateTypedSignature(partyDefaultName, signature.typedStyle);
              }
            }}
            className={`inline-flex items-center gap-1 rounded-[6px] px-2.5 py-1 text-xs font-semibold ${
              tab === "type"
                ? "bg-[var(--inv-bg)] text-[var(--inv-ink)]"
                : "text-[var(--ink-secondary)]"
            }`}
          >
            <Type className="h-3 w-3" aria-hidden="true" />
            Kaligrafi
          </button>
        </div>
      </div>

      {/* Signer title */}
      <div className="mt-3">
        <label className="mb-1 block text-xs font-medium text-[var(--ink-secondary)]">
          İmza Altı Unvan / Yetkili Bilgisi
        </label>
        <input
          type="text"
          value={signature.signerTitle}
          onChange={(e) =>
            onChange({ ...signature, signerTitle: e.target.value })
          }
          placeholder="Örn: Yetkili İmza / Genel Müdür"
          className="studio-input"
        />
      </div>

      {tab === "draw" ? (
        <div className="mt-3">
          <div className="relative overflow-hidden rounded-[var(--radius-control)] border border-dashed border-[var(--border-strong)] bg-white">
            <canvas
              ref={canvasRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={finishStroke}
              onPointerCancel={finishStroke}
              className="block h-[136px] w-full cursor-crosshair touch-none"
              aria-label={`${partyLabel} el yazısı imza çizim alanı`}
            />
            <div
              className="pointer-events-none absolute inset-x-4 bottom-5 border-b border-black/15"
              aria-hidden="true"
            />
            <span className="pointer-events-none absolute bottom-1.5 right-2.5 text-[10px] font-medium text-neutral-400">
              Hız duyarlı Bézier mürekkep
            </span>
          </div>
          <div className="mt-2 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={clearCanvas}
              className="btn-subtle pressable inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium"
            >
              <Eraser className="h-3.5 w-3.5" aria-hidden="true" />
              Temizle
            </button>
            <IconMorphButton
              active={confirmedFlash}
              defaultIcon={<Check className="h-3.5 w-3.5" />}
              activeIcon={<Check className="h-3.5 w-3.5" />}
              defaultLabel="İmzayı Onayla"
              activeLabel="A4 Kutusuna Basıldı"
              onClick={handleConfirm}
              disabled={!signature.dataUrl && !signature.stampDataUrl}
              className="btn-ink px-3 py-1.5 text-xs font-semibold disabled:opacity-40"
            />
          </div>
        </div>
      ) : (
        <div className="mt-3 space-y-2.5">
          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--ink-secondary)]">
              İmza Adı Soyadı
            </label>
            <input
              type="text"
              value={signature.typedName}
              onChange={(e) =>
                updateTypedSignature(e.target.value, signature.typedStyle)
              }
              placeholder={partyDefaultName || "Ad Soyad yazın"}
              className="studio-input"
            />
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            {CALLIGRAPHY_STYLES.map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() =>
                  updateTypedSignature(
                    signature.typedName || partyDefaultName,
                    st.id
                  )
                }
                className={`pressable rounded-[var(--radius-control)] border px-2.5 py-1.5 text-left text-xs font-medium ${
                  signature.typedStyle === st.id
                    ? "border-[var(--border-strong)] bg-[var(--inv-bg)] text-[var(--inv-ink)]"
                    : "border-[var(--border-hairline)] bg-[var(--surface-subtle)] text-[var(--ink-secondary)]"
                }`}
              >
                {st.name}
              </button>
            ))}
          </div>

          {signature.dataUrl && signature.mode === "type" && (
            <div className="flex h-20 items-center justify-center rounded-[var(--radius-control)] border border-[var(--border-hairline)] bg-white p-2">
              <img
                src={signature.dataUrl}
                alt={`${partyLabel} kaligrafik imza önizlemesi`}
                className="max-h-16 object-contain"
              />
            </div>
          )}

          <div className="flex justify-end">
            <IconMorphButton
              active={confirmedFlash}
              defaultIcon={<Check className="h-3.5 w-3.5" />}
              activeIcon={<Check className="h-3.5 w-3.5" />}
              defaultLabel="İmzayı Onayla"
              activeLabel="A4 Kutusuna Basıldı"
              onClick={handleConfirm}
              disabled={!signature.typedName.trim() && !partyDefaultName.trim()}
              className="btn-ink px-3 py-1.5 text-xs font-semibold disabled:opacity-40"
            />
          </div>
        </div>
      )}

      {/* Optional Transparent PNG Company Stamp */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-hairline)] pt-3">
        <div className="flex items-center gap-2">
          <label className="btn-subtle pressable inline-flex cursor-pointer items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium">
            <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>PNG Firma Kaşesi Ekle</span>
            <input
              type="file"
              accept="image/png,image/webp,image/svg+xml"
              onChange={handleStampUpload}
              className="sr-only"
            />
          </label>
          {signature.stampDataUrl && (
            <button
              type="button"
              onClick={() => onChange({ ...signature, stampDataUrl: null })}
              className="btn-subtle pressable inline-flex items-center gap-1 px-2 py-1.5 text-xs text-[var(--status-danger-ink)]"
              aria-label="Firma kaşesini kaldır"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              Kaşeyi Kaldır
            </button>
          )}
        </div>
        {signature.stampDataUrl && (
          <img
            src={signature.stampDataUrl}
            alt="Yüklenen firma kaşesi"
            className="h-10 w-10 rounded border border-[var(--border-hairline)] bg-white object-contain p-0.5"
          />
        )}
      </div>
    </div>
  );
}
