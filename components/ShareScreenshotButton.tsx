'use client';

import React, { useState, useCallback } from 'react';
import { Share2, Download, Copy, Check, X, Loader2 } from 'lucide-react';
import { domToBlob } from 'modern-screenshot';

export default function ShareScreenshotButton() {
  const [isCapturing, setIsCapturing] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [capturedBlob, setCapturedBlob] = useState<Blob | null>(null);
  const [copied, setCopied] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3000);
  }, []);

  const generateFallbackCanvasBlob = async (): Promise<Blob | null> => {
    const canvas = document.createElement('canvas');
    const width = 1200;
    const height = 1350;
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    // Background gradient matching page
    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, '#f1f5f9');
    grad.addColorStop(0.5, '#fff1f2');
    grad.addColorStop(1, '#e2e8f0');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Glass card
    const cardX = 120;
    const cardY = 80;
    const cardW = width - 240;
    const cardH = height - 160;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
    ctx.beginPath();
    ctx.roundRect(cardX, cardY, cardW, cardH, 32);
    ctx.fill();

    // Top divider
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cardX + 60, cardY + 70);
    ctx.lineTo(cardX + cardW - 60, cardY + 70);
    ctx.stroke();

    // Texts
    ctx.textAlign = 'center';
    const centerX = width / 2;

    ctx.fillStyle = '#1f2937';
    ctx.font = 'bold 28px sans-serif';
    ctx.fillText('INFO UPDATE LINK TERBARU WEBSITE STUDYGRUPMAHASISWA', centerX, cardY + 135);

    ctx.fillStyle = '#4b5563';
    ctx.font = '20px sans-serif';
    ctx.fillText(
      'Halaman Ini Hanya Digunakan Sebagai Info Live Update Alamat Website Apps STUDYGRUPMAHASISWA',
      centerX,
      cardY + 185
    );

    const sections = [
      { label: 'Silahkan klik link dibawah ini', url: 'https://studygrupmahasiswaa.my.id' },
      { label: 'Studygrup Tryout :', url: 'https://studygruptryout.my.id' },
      { label: 'Join Whatsapp Channel :', url: 'https://msha.ke/studygrupmahasiswa' },
      { label: 'Akses Materi Belajar Studygrup File :', url: 'https://msha.ke/studygrup.file' },
    ];

    let currentY = cardY + 255;
    sections.forEach((sec) => {
      ctx.fillStyle = '#4b5563';
      ctx.font = '20px sans-serif';
      ctx.fillText(sec.label, centerX, currentY);

      currentY += 36;
      ctx.fillStyle = '#0000ee';
      ctx.font = '500 22px sans-serif';
      ctx.fillText(sec.url, centerX, currentY);
      const textWidth = ctx.measureText(sec.url).width;
      ctx.strokeStyle = '#0000ee';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(centerX - textWidth / 2, currentY + 4);
      ctx.lineTo(centerX + textWidth / 2, currentY + 4);
      ctx.stroke();

      currentY += 58;
    });

    currentY += 15;
    ctx.fillStyle = '#4b5563';
    ctx.font = '500 20px sans-serif';
    ctx.fillText('Apa yang sudah tertakar tidak akan tertukar ^^', centerX, currentY);

    currentY += 38;
    ctx.font = '18px monospace';
    ctx.fillText('we are born to be a star </>', centerX, currentY);

    // Bottom divider
    currentY += 50;
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cardX + 60, currentY);
    ctx.lineTo(cardX + cardW - 60, currentY);
    ctx.stroke();

    // Draw S Logo
    currentY += 35;
    ctx.save();
    ctx.translate(centerX - 40, currentY);
    ctx.scale(0.2, 0.2);
    const p = new Path2D(
      'M 130 80 L 330 80 L 330 155 L 180 155 L 330 305 L 330 410 L 270 470 L 70 470 L 70 395 L 220 395 L 70 245 L 70 140 Z'
    );
    ctx.fillStyle = '#E50914';
    ctx.fill(p);
    ctx.restore();

    return new Promise((resolve) => canvas.toBlob((b) => resolve(b), 'image/png', 1.0));
  };

  const handleCaptureAndShare = async () => {
    if (isCapturing) return;
    setIsCapturing(true);

    try {
      const targetElement = document.getElementById('full-page-capture') || document.body;

      let blob: Blob | null = null;
      try {
        blob = await domToBlob(targetElement, {
          scale: 2,
          type: 'image/png',
          backgroundColor: '#f1f5f9',
          filter: (node) => {
            if (node instanceof HTMLElement && node.dataset.screenshotIgnore === 'true') {
              return false;
            }
            return true;
          },
        });
      } catch {
        blob = await generateFallbackCanvasBlob();
      }

      if (!blob) {
        blob = await generateFallbackCanvasBlob();
      }

      if (!blob) {
        showToast('Gagal mengambil screenshot halaman.');
        setIsCapturing(false);
        return;
      }

      setCapturedBlob(blob);
      const url = URL.createObjectURL(blob);
      setPreviewUrl((old) => {
        if (old) URL.revokeObjectURL(old);
        return url;
      });

      const file = new File([blob], 'studygrupmahasiswa-info.png', { type: 'image/png' });

      // Attempt Web Share API with file if supported by browser/device
      if (
        typeof navigator !== 'undefined' &&
        navigator.share &&
        navigator.canShare &&
        navigator.canShare({ files: [file] })
      ) {
        try {
          await navigator.share({
            title: 'INFO UPDATE LINK TERBARU WEBSITE STUDYGRUPMAHASISWA',
            text: 'Info Live Update Alamat Website Apps STUDYGRUPMAHASISWA',
            files: [file],
          });
          showToast('Screenshot berhasil dibagikan!');
          setIsCapturing(false);
          return;
        } catch (err) {
          // If user aborted native share, don't force modal unless it was a permission/iframe block
          if (err instanceof Error && err.name === 'AbortError') {
            setIsCapturing(false);
            return;
          }
        }
      }
    } catch {
      showToast('Terjadi kendala saat memproses screenshot.');
    } finally {
      setIsCapturing(false);
    }
  };

  const handleDownload = () => {
    if (!previewUrl) return;
    const link = document.createElement('a');
    link.href = previewUrl;
    link.download = 'studygrupmahasiswa-screenshot.png';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Screenshot berhasil diunduh!');
  };

  const handleCopyImage = async () => {
    if (!capturedBlob) return;
    try {
      if (navigator.clipboard && typeof ClipboardItem !== 'undefined') {
        await navigator.clipboard.write([
          new ClipboardItem({
            'image/png': capturedBlob,
          }),
        ]);
        setCopied(true);
        showToast('Gambar screenshot disalin ke clipboard!');
        setTimeout(() => setCopied(false), 2500);
      } else {
        handleDownload();
      }
    } catch {
      handleDownload();
    }
  };

  const handleNativeShareFromModal = async () => {
    if (!capturedBlob) return;
    const file = new File([capturedBlob], 'studygrupmahasiswa-info.png', { type: 'image/png' });
    if (navigator.share) {
      try {
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({
            title: 'INFO UPDATE LINK TERBARU WEBSITE STUDYGRUPMAHASISWA',
            text: 'Info Live Update Alamat Website Apps STUDYGRUPMAHASISWA',
            files: [file],
          });
        } else {
          await navigator.share({
            title: 'INFO UPDATE LINK TERBARU WEBSITE STUDYGRUPMAHASISWA',
            text: 'Info Live Update Alamat Website Apps STUDYGRUPMAHASISWA',
            url: window.location.href,
          });
        }
        showToast('Berhasil dibagikan!');
      } catch {
        // Ignore abort
      }
    } else {
      handleDownload();
    }
  };

  const closeModal = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setPreviewUrl(null);
    setCapturedBlob(null);
  };

  return (
    <div data-screenshot-ignore="true">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-20 right-4 sm:right-6 z-50 bg-slate-900/90 text-white text-xs sm:text-sm px-4 py-2.5 rounded-2xl shadow-lg backdrop-blur-md border border-white/15 animate-in fade-in slide-in-from-bottom-2 duration-200">
          {toastMessage}
        </div>
      )}

      {/* Floating Share Screenshot Button at Bottom Right Corner */}
      <button
        type="button"
        onClick={handleCaptureAndShare}
        disabled={isCapturing}
        title="Share Screenshot Halaman"
        aria-label="Share Screenshot Halaman"
        className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 group flex items-center gap-2 px-3.5 py-2.5 sm:px-4 sm:py-3 rounded-2xl backdrop-blur-2xl bg-white/85 hover:bg-white text-[#1f2937] border border-white/90 shadow-[0_8px_30px_rgba(0,0,0,0.08)] hover:shadow-[0_12px_36px_rgba(229,9,20,0.14)] active:scale-95 transition-all duration-200 cursor-pointer"
      >
        {isCapturing ? (
          <Loader2 className="w-4 h-4 sm:w-5 sm:h-5 text-[#E50914] animate-spin" />
        ) : (
          <Share2 className="w-4 h-4 sm:w-5 sm:h-5 text-[#E50914] transition-transform duration-200 group-hover:scale-110" />
        )}
        <span className="text-xs sm:text-sm font-semibold tracking-tight text-slate-700">
          {isCapturing ? 'Memproses...' : 'Share'}
        </span>
      </button>

      {/* Preview & Share Modal (Shown when direct native file share isn't triggered) */}
      {previewUrl && !isCapturing && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in duration-200"
          onClick={closeModal}
        >
          <div
            className="relative w-full max-w-md bg-white/95 backdrop-blur-2xl rounded-3xl border border-white shadow-2xl p-5 sm:p-6 flex flex-col items-center text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={closeModal}
              aria-label="Tutup"
              className="absolute top-4 right-4 p-2 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="text-base sm:text-lg font-bold text-slate-800">
              Share Screenshot Halaman
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Tangkapan layar penuh siap dibagikan atau disimpan
            </p>

            {/* Screenshot Thumbnail Preview */}
            <div className="w-full mt-4 max-h-64 overflow-hidden rounded-2xl border border-slate-200/80 bg-slate-100 p-2 flex items-center justify-center shadow-inner">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={previewUrl}
                alt="Preview Screenshot"
                className="max-h-56 w-auto object-contain rounded-lg shadow-sm"
              />
            </div>

            {/* Action Buttons */}
            <div className="w-full grid grid-cols-2 gap-2.5 mt-5">
              <button
                type="button"
                onClick={handleCopyImage}
                className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-slate-700 font-medium text-xs sm:text-sm transition-colors cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-600" />
                    <span>Tersalin!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span>Salin Gambar</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleDownload}
                className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#E50914] hover:bg-[#c80710] text-white font-medium text-xs sm:text-sm shadow-sm transition-colors cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Unduh PNG</span>
              </button>
            </div>

            {typeof navigator !== 'undefined' && typeof navigator.share === 'function' && (
              <button
                type="button"
                onClick={handleNativeShareFromModal}
                className="w-full mt-2.5 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-medium text-xs sm:text-sm transition-colors cursor-pointer"
              >
                <Share2 className="w-4 h-4 text-[#E50914]" />
                <span>Bagikan ke Aplikasi Lain</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
