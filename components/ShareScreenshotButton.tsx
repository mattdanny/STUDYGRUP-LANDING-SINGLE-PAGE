'use client';

import React, { useState, useCallback, useEffect, useRef } from 'react';
import {
  Share2,
  Download,
  Copy,
  Check,
  X,
  Loader2,
  Monitor,
  Smartphone,
} from 'lucide-react';

type OutputMode = 'desktop' | 'mobile';

interface GeneratedOutputs {
  desktopBlob: Blob;
  desktopUrl: string;
  mobileBlob: Blob;
  mobileUrl: string;
}

const SHARE_URL_DISPLAY = 'studygrupmahasiswa.my.id/share';
const FONT_SANS =
  '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';
const FONT_MONO =
  'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace';

export default function ShareScreenshotButton() {
  const [isCapturing, setIsCapturing] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [activeMode, setActiveMode] = useState<OutputMode>('desktop');
  const [outputs, setOutputs] = useState<GeneratedOutputs | null>(null);
  const [copied, setCopied] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const outputsRef = useRef<GeneratedOutputs | null>(null);

  useEffect(() => {
    outputsRef.current = outputs;
  }, [outputs]);

  useEffect(() => {
    return () => {
      if (outputsRef.current) {
        URL.revokeObjectURL(outputsRef.current.desktopUrl);
        URL.revokeObjectURL(outputsRef.current.mobileUrl);
      }
    };
  }, []);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3000);
  }, []);

  const wrapTextLines = (
    ctx: CanvasRenderingContext2D,
    text: string,
    maxWidth: number
  ): string[] => {
    const words = text.split(' ');
    const lines: string[] = [];
    let currentLine = '';

    for (let i = 0; i < words.length; i++) {
      const testLine = currentLine ? `${currentLine} ${words[i]}` : words[i];
      const metrics = ctx.measureText(testLine);
      if (metrics.width > maxWidth && currentLine) {
        lines.push(currentLine);
        currentLine = words[i];
      } else {
        currentLine = testLine;
      }
    }
    if (currentLine) {
      lines.push(currentLine);
    }
    return lines;
  };

  /**
   * Draws the geometric Red S Logo aligned tightly to its true path bounding box
   * (original path spans X: 70..330 [w=260], Y: 80..470 [h=390]).
   */
  const drawSLogo = (
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    height: number
  ) => {
    const scale = height / 390;
    ctx.save();
    ctx.translate(x - 70 * scale, y - 80 * scale);
    ctx.scale(scale, scale);
    const p = new Path2D(
      'M 130 80 L 330 80 L 330 155 L 180 155 L 330 305 L 330 410 L 270 470 L 70 470 L 70 395 L 220 395 L 70 245 L 70 140 Z'
    );
    ctx.fillStyle = '#E50914';
    ctx.fill(p);
    ctx.restore();
  };

  /**
   * Draws a small vector Lock icon in the browser URL bar
   */
  const drawLockIcon = (
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    size: number
  ) => {
    ctx.save();
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = Math.max(1.8, size * 0.14);
    ctx.beginPath();
    ctx.arc(x + size / 2, y + size * 0.38, size * 0.24, Math.PI, 0, false);
    ctx.stroke();

    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.roundRect(x + size * 0.15, y + size * 0.38, size * 0.7, size * 0.52, 3);
    ctx.fill();
    ctx.restore();
  };

  /**
   * Generates a crisp framed screenshot template for Desktop PC Mode or Mobile Mode
   * with macOS browser header (studygrupmahasiswa.my.id/share), mode badge, and footer watermark.
   */
  const generateModeScreenshotBlob = async (mode: OutputMode): Promise<Blob | null> => {
    const isDesktop = mode === 'desktop';

    // Tight, balanced canvas dimensions matching each device aspect ratio
    const canvasW = isDesktop ? 1600 : 880;
    const outerPadX = isDesktop ? 56 : 42;
    const outerPadY = isDesktop ? 46 : 42;
    const headerH = isDesktop ? 66 : 60;
    const footerH = isDesktop ? 86 : 84;
    const viewPadX = isDesktop ? 36 : 24;
    const viewPadTop = isDesktop ? 28 : 24;
    const cardMarginX = isDesktop ? 140 : 28;
    const cardMarginY = isDesktop ? 36 : 28;
    const innerPadX = isDesktop ? 64 : 32;

    const winW = canvasW - outerPadX * 2;
    const viewW = winW - viewPadX * 2;
    const cardW = viewW - cardMarginX * 2;
    const maxTextW = cardW - innerPadX * 2;

    // Pre-measure wrapped lines so card height fits content cleanly with balanced padding
    const measureCanvas = document.createElement('canvas');
    const mCtx = measureCanvas.getContext('2d');
    if (!mCtx) return null;

    const titleFont = isDesktop
      ? `700 26px ${FONT_SANS}`
      : `700 22px ${FONT_SANS}`;
    const subFont = isDesktop
      ? `400 17.5px ${FONT_SANS}`
      : `400 16px ${FONT_SANS}`;

    mCtx.font = titleFont;
    const titleLines = wrapTextLines(
      mCtx,
      'INFO UPDATE LINK TERBARU WEBSITE STUDYGRUPMAHASISWA',
      maxTextW
    );

    mCtx.font = subFont;
    const subLines = wrapTextLines(
      mCtx,
      'Halaman Ini Hanya Digunakan Sebagai Info Live Update Alamat Website Apps STUDYGRUPMAHASISWA',
      isDesktop ? Math.min(maxTextW, 740) : maxTextW
    );

    const sections = [
      {
        label: 'Silahkan klik link dibawah ini',
        url: 'https://studygrupmahasiswaa.my.id',
      },
      {
        label: 'Studygrup Tryout :',
        url: 'https://studygruptryout.my.id',
      },
      {
        label: 'Join Whatsapp Channel :',
        url: 'https://msha.ke/studygrupmahasiswa',
      },
      {
        label: 'Akses Materi Belajar Studygrup File :',
        url: 'https://msha.ke/studygrup.file',
      },
    ];

    const titleLineH = isDesktop ? 34 : 30;
    const subLineH = isDesktop ? 26 : 24;
    const sectionStep = isDesktop ? 76 : 78;
    const cardLogoH = isDesktop ? 74 : 68;

    const contentHeight =
      (isDesktop ? 48 : 44) + // top pad to divider
      (isDesktop ? 42 : 38) + // divider to title
      titleLines.length * titleLineH +
      (isDesktop ? 10 : 10) + // title to subtitle
      subLines.length * subLineH +
      (isDesktop ? 24 : 24) + // subtitle to sections
      sections.length * sectionStep +
      (isDesktop ? 12 : 14) + // sections to notice 1
      (isDesktop ? 32 : 30) + // notice 1 to notice 2
      (isDesktop ? 40 : 38) + // notice 2 to bottom divider
      (isDesktop ? 32 : 28) + // bottom divider to S logo
      cardLogoH +
      (isDesktop ? 44 : 40); // bottom card padding

    const cardH = Math.ceil(contentHeight);
    const viewH = cardH + cardMarginY * 2;
    const winH = headerH + viewPadTop + viewH + footerH;
    const canvasH = winH + outerPadY * 2;

    const canvas = document.createElement('canvas');
    canvas.width = canvasW;
    canvas.height = canvasH;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    // 1. Outer Dark Wallpaper Background with subtle ambient glow
    const bgGrad = ctx.createLinearGradient(0, 0, canvasW, canvasH);
    bgGrad.addColorStop(0, '#090a0f');
    bgGrad.addColorStop(0.5, '#0e1018');
    bgGrad.addColorStop(1, '#08090d');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, canvasW, canvasH);

    const topGlow = ctx.createRadialGradient(
      canvasW * 0.5,
      canvasH * 0.08,
      20,
      canvasW * 0.5,
      canvasH * 0.08,
      canvasW * 0.45
    );
    topGlow.addColorStop(0, 'rgba(59, 130, 246, 0.13)');
    topGlow.addColorStop(1, 'rgba(59, 130, 246, 0)');
    ctx.fillStyle = topGlow;
    ctx.fillRect(0, 0, canvasW, canvasH);

    const botGlow = ctx.createRadialGradient(
      canvasW * 0.2,
      canvasH * 0.85,
      20,
      canvasW * 0.2,
      canvasH * 0.85,
      canvasW * 0.45
    );
    botGlow.addColorStop(0, 'rgba(229, 9, 20, 0.08)');
    botGlow.addColorStop(1, 'rgba(229, 9, 20, 0)');
    ctx.fillStyle = botGlow;
    ctx.fillRect(0, 0, canvasW, canvasH);

    // 2. Dark Browser Window Container
    const winX = outerPadX;
    const winY = outerPadY;
    const winRadius = 24;

    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.65)';
    ctx.shadowBlur = 45;
    ctx.shadowOffsetY = 18;
    ctx.fillStyle = '#15171c';
    ctx.beginPath();
    ctx.roundRect(winX, winY, winW, winH, winRadius);
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(winX, winY, winW, winH, winRadius);
    ctx.stroke();

    // 3. Browser Top Header Bar
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(winX, winY, winW, headerH, [winRadius, winRadius, 0, 0]);
    ctx.fillStyle = '#1a1c22';
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(winX, winY + headerH);
    ctx.lineTo(winX + winW, winY + headerH);
    ctx.stroke();

    // 3a. Traffic Light Dots
    const dotY = winY + headerH / 2;
    const dotStartX = winX + (isDesktop ? 32 : 24);
    const dotRadius = isDesktop ? 8 : 7;
    const dotGap = isDesktop ? 24 : 20;
    const dotColors = ['#ff5f56', '#ffbd2e', '#27c93f'];

    dotColors.forEach((color, idx) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(dotStartX + idx * dotGap, dotY, dotRadius, 0, Math.PI * 2);
      ctx.fill();
    });

    // 3b. Center Address Bar Pill (studygrupmahasiswa.my.id/share)
    const urlBarW = isDesktop ? 560 : 340;
    const urlBarH = isDesktop ? 38 : 34;
    const urlBarX = winX + (winW - urlBarW) / 2;
    const urlBarY = winY + (headerH - urlBarH) / 2;

    ctx.fillStyle = '#111317';
    ctx.beginPath();
    ctx.roundRect(urlBarX, urlBarY, urlBarW, urlBarH, 10);
    ctx.fill();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(urlBarX, urlBarY, urlBarW, urlBarH, 10);
    ctx.stroke();

    ctx.font = isDesktop ? `500 15px ${FONT_SANS}` : `500 13.5px ${FONT_SANS}`;
    const urlTextWidth = ctx.measureText(SHARE_URL_DISPLAY).width;
    const lockSize = isDesktop ? 16 : 14;
    const totalUrlContentW = lockSize + 8 + urlTextWidth;
    const urlContentStartX = urlBarX + (urlBarW - totalUrlContentW) / 2;

    drawLockIcon(ctx, urlContentStartX, urlBarY + (urlBarH - lockSize) / 2, lockSize);

    ctx.fillStyle = '#d1d5db';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      SHARE_URL_DISPLAY,
      urlContentStartX + lockSize + 8,
      urlBarY + urlBarH / 2 + 0.5
    );

    // 3c. Right Mode Badge Pill (DESKTOP PC MODE / MOBILE MODE)
    const badgeLabel = isDesktop ? 'DESKTOP PC MODE' : 'MOBILE MODE';
    ctx.font = isDesktop ? `700 12px ${FONT_SANS}` : `700 11px ${FONT_SANS}`;
    const badgeTextW = ctx.measureText(badgeLabel).width;
    const badgeIconW = 15;
    const badgePadX = isDesktop ? 16 : 12;
    const badgeW = badgePadX * 2 + badgeIconW + 7 + badgeTextW;
    const badgeH = isDesktop ? 34 : 30;
    const badgeX = winX + winW - badgeW - (isDesktop ? 26 : 18);
    const badgeY = winY + (headerH - badgeH) / 2;

    ctx.fillStyle = 'rgba(229, 9, 20, 0.14)';
    ctx.beginPath();
    ctx.roundRect(badgeX, badgeY, badgeW, badgeH, badgeH / 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(229, 9, 20, 0.28)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(badgeX, badgeY, badgeW, badgeH, badgeH / 2);
    ctx.stroke();

    const iconCenterX = badgeX + badgePadX + badgeIconW / 2;
    const iconCenterY = badgeY + badgeH / 2;
    ctx.lineWidth = 1.6;
    if (isDesktop) {
      ctx.strokeStyle = '#60a5fa';
      ctx.strokeRect(iconCenterX - 7, iconCenterY - 6, 14, 9);
      ctx.beginPath();
      ctx.moveTo(iconCenterX - 4, iconCenterY + 6);
      ctx.lineTo(iconCenterX + 4, iconCenterY + 6);
      ctx.moveTo(iconCenterX, iconCenterY + 3);
      ctx.lineTo(iconCenterX, iconCenterY + 6);
      ctx.stroke();
    } else {
      ctx.strokeStyle = '#34d399';
      ctx.beginPath();
      ctx.roundRect(iconCenterX - 4.5, iconCenterY - 6.5, 9, 13, 2);
      ctx.stroke();
    }

    ctx.fillStyle = '#f87171';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      badgeLabel,
      badgeX + badgePadX + badgeIconW + 7,
      badgeY + badgeH / 2 + 0.5
    );

    // 4. Inner Page Viewport Area (Light Glassmorphic Landing Page)
    const viewX = winX + viewPadX;
    const viewY = winY + headerH + viewPadTop;
    const viewRadius = 20;

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(viewX, viewY, viewW, viewH, viewRadius);
    ctx.clip();

    const pageGrad = ctx.createLinearGradient(viewX, viewY, viewX + viewW, viewY + viewH);
    pageGrad.addColorStop(0, '#f1f5f9');
    pageGrad.addColorStop(0.5, '#fff5f7');
    pageGrad.addColorStop(1, '#e2e8f0');
    ctx.fillStyle = pageGrad;
    ctx.fillRect(viewX, viewY, viewW, viewH);

    const orb1 = ctx.createRadialGradient(
      viewX + viewW * 0.25,
      viewY + viewH * 0.2,
      10,
      viewX + viewW * 0.25,
      viewY + viewH * 0.2,
      220
    );
    orb1.addColorStop(0, 'rgba(248, 113, 113, 0.12)');
    orb1.addColorStop(1, 'rgba(248, 113, 113, 0)');
    ctx.fillStyle = orb1;
    ctx.fillRect(viewX, viewY, viewW, viewH);

    const orb2 = ctx.createRadialGradient(
      viewX + viewW * 0.75,
      viewY + viewH * 0.8,
      10,
      viewX + viewW * 0.75,
      viewY + viewH * 0.8,
      220
    );
    orb2.addColorStop(0, 'rgba(56, 189, 248, 0.12)');
    orb2.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = orb2;
    ctx.fillRect(viewX, viewY, viewW, viewH);

    // Glassmorphic White Card inside the viewport
    const cardX = viewX + cardMarginX;
    const cardY = viewY + cardMarginY;

    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.06)';
    ctx.shadowBlur = 40;
    ctx.shadowOffsetY = 12;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
    ctx.beginPath();
    ctx.roundRect(cardX, cardY, cardW, cardH, 28);
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.95)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(cardX, cardY, cardW, cardH, 28);
    ctx.stroke();

    const centerX = cardX + cardW / 2;

    // Top Horizontal Line
    let curY = cardY + (isDesktop ? 48 : 44);
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cardX + innerPadX, curY);
    ctx.lineTo(cardX + cardW - innerPadX, curY);
    ctx.stroke();

    // Title
    curY += isDesktop ? 42 : 38;
    ctx.fillStyle = '#1f2937';
    ctx.font = titleFont;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    titleLines.forEach((line) => {
      ctx.fillText(line, centerX, curY);
      curY += titleLineH;
    });

    // Subtitle
    curY += 10;
    ctx.fillStyle = '#4b5563';
    ctx.font = subFont;
    subLines.forEach((line) => {
      ctx.fillText(line, centerX, curY);
      curY += subLineH;
    });

    // Link Sections
    curY += 24;
    sections.forEach((sec) => {
      ctx.fillStyle = '#4b5563';
      ctx.font = isDesktop ? `400 17.5px ${FONT_SANS}` : `400 16.5px ${FONT_SANS}`;
      ctx.fillText(sec.label, centerX, curY);

      curY += isDesktop ? 30 : 30;
      ctx.fillStyle = '#0000ee';
      ctx.font = isDesktop ? `500 19.5px ${FONT_SANS}` : `500 18px ${FONT_SANS}`;
      ctx.fillText(sec.url, centerX, curY);

      const linkW = ctx.measureText(sec.url).width;
      ctx.strokeStyle = '#0000ee';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(centerX - linkW / 2, curY + 11);
      ctx.lineTo(centerX + linkW / 2, curY + 11);
      ctx.stroke();

      curY += sectionStep - 30;
    });

    // Notice 1
    curY += isDesktop ? 12 : 14;
    ctx.fillStyle = '#4b5563';
    ctx.font = isDesktop ? `500 17.5px ${FONT_SANS}` : `500 16.5px ${FONT_SANS}`;
    ctx.fillText('Apa yang sudah tertakar tidak akan tertukar ^^', centerX, curY);

    // Notice 2
    curY += isDesktop ? 32 : 30;
    ctx.font = isDesktop ? `400 16px ${FONT_MONO}` : `400 15px ${FONT_MONO}`;
    ctx.fillText('we are born to be a star </>', centerX, curY);

    // Bottom Horizontal Line
    curY += isDesktop ? 40 : 38;
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cardX + innerPadX, curY);
    ctx.lineTo(cardX + cardW - innerPadX, curY);
    ctx.stroke();

    // S Logo inside card (tightly centered)
    curY += isDesktop ? 32 : 28;
    const cardLogoW = (260 / 390) * cardLogoH;
    drawSLogo(ctx, centerX - cardLogoW / 2, curY, cardLogoH);

    ctx.restore(); // End viewport clip

    // Subtle border around inner viewport
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(viewX, viewY, viewW, viewH, viewRadius);
    ctx.stroke();

    // 5. Bottom Watermark Footer inside Dark Window Frame
    const footerCenterY = winY + winH - footerH / 2;
    const footerTitle = isDesktop
      ? 'STUDYGRUP MAHASISWA • DESKTOP MODE'
      : 'STUDYGRUP MAHASISWA • MOBILE MODE';
    const footerSub = SHARE_URL_DISPLAY;

    ctx.font = `700 14.5px ${FONT_SANS}`;
    const footerTitleW = ctx.measureText(footerTitle).width;
    ctx.font = `400 13.5px ${FONT_SANS}`;
    const footerSubW = ctx.measureText(footerSub).width;

    const textBlockW = Math.max(footerTitleW, footerSubW);
    const smallLogoH = 30;
    const smallLogoW = (260 / 390) * smallLogoH;
    const totalFooterW = smallLogoW + 14 + textBlockW;
    const footerStartX = winX + (winW - totalFooterW) / 2;

    drawSLogo(ctx, footerStartX, footerCenterY - smallLogoH / 2, smallLogoH);

    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#94a3b8';
    ctx.font = `700 14.5px ${FONT_SANS}`;
    ctx.fillText(footerTitle, footerStartX + smallLogoW + 14, footerCenterY - 9);

    ctx.fillStyle = '#64748b';
    ctx.font = `400 13.5px ${FONT_SANS}`;
    ctx.fillText(footerSub, footerStartX + smallLogoW + 14, footerCenterY + 11);

    return new Promise((resolve) =>
      canvas.toBlob((blob) => resolve(blob), 'image/png', 1.0)
    );
  };

  const handleOpenShareModal = async () => {
    if (isCapturing) return;
    setIsCapturing(true);

    try {
      const [desktopBlob, mobileBlob] = await Promise.all([
        generateModeScreenshotBlob('desktop'),
        generateModeScreenshotBlob('mobile'),
      ]);

      if (!desktopBlob || !mobileBlob) {
        showToast('Gagal memproses screenshot halaman.');
        setIsCapturing(false);
        return;
      }

      const desktopUrl = URL.createObjectURL(desktopBlob);
      const mobileUrl = URL.createObjectURL(mobileBlob);

      setOutputs((prev) => {
        if (prev) {
          URL.revokeObjectURL(prev.desktopUrl);
          URL.revokeObjectURL(prev.mobileUrl);
        }
        return {
          desktopBlob,
          desktopUrl,
          mobileBlob,
          mobileUrl,
        };
      });

      setIsOpen(true);
    } catch {
      showToast('Terjadi kendala saat membuat screenshot.');
    } finally {
      setIsCapturing(false);
    }
  };

  const currentBlob = outputs
    ? activeMode === 'desktop'
      ? outputs.desktopBlob
      : outputs.mobileBlob
    : null;
  const currentUrl = outputs
    ? activeMode === 'desktop'
      ? outputs.desktopUrl
      : outputs.mobileUrl
    : null;

  const handleDownload = () => {
    if (!currentUrl) return;
    const link = document.createElement('a');
    link.href = currentUrl;
    link.download =
      activeMode === 'desktop'
        ? 'studygrupmahasiswa-desktop-mode.png'
        : 'studygrupmahasiswa-mobile-mode.png';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast(
      `Screenshot ${activeMode === 'desktop' ? 'Desktop Mode' : 'Mobile Mode'} berhasil diunduh!`
    );
  };

  const handleCopyImage = async () => {
    if (!currentBlob) return;
    try {
      if (navigator.clipboard && typeof ClipboardItem !== 'undefined') {
        await navigator.clipboard.write([
          new ClipboardItem({
            'image/png': currentBlob,
          }),
        ]);
        setCopied(true);
        showToast('Gambar screenshot berhasil disalin ke clipboard!');
        setTimeout(() => setCopied(false), 2500);
      } else {
        handleDownload();
      }
    } catch {
      handleDownload();
    }
  };

  const handleNativeShare = async () => {
    if (!currentBlob) return;
    const fileName =
      activeMode === 'desktop'
        ? 'studygrupmahasiswa-desktop-mode.png'
        : 'studygrupmahasiswa-mobile-mode.png';
    const file = new File([currentBlob], fileName, { type: 'image/png' });

    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({
            title: 'INFO UPDATE LINK TERBARU WEBSITE STUDYGRUPMAHASISWA',
            text: 'Info Live Update Alamat Website Apps STUDYGRUPMAHASISWA (https://studygrupmahasiswa.my.id/share)',
            files: [file],
          });
        } else {
          await navigator.share({
            title: 'INFO UPDATE LINK TERBARU WEBSITE STUDYGRUPMAHASISWA',
            text: 'Info Live Update Alamat Website Apps STUDYGRUPMAHASISWA',
            url: 'https://studygrupmahasiswa.my.id/share',
          });
        }
        showToast('Screenshot berhasil dibagikan!');
      } catch (err) {
        if (err instanceof Error && err.name !== 'AbortError') {
          handleDownload();
        }
      }
    } else {
      handleDownload();
    }
  };

  const closeModal = () => {
    setIsOpen(false);
  };

  return (
    <div data-screenshot-ignore="true">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-20 right-4 sm:right-6 z-50 bg-slate-900/95 text-white text-xs sm:text-sm px-4 py-2.5 rounded-2xl shadow-lg backdrop-blur-md border border-white/15 animate-in fade-in slide-in-from-bottom-2 duration-200">
          {toastMessage}
        </div>
      )}

      {/* Floating Share Screenshot Button at Bottom Right Corner */}
      <button
        type="button"
        onClick={handleOpenShareModal}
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

      {/* Dual Output Preview & Share Modal */}
      {isOpen && outputs && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/55 backdrop-blur-sm animate-in fade-in duration-200"
          onClick={closeModal}
        >
          <div
            className="relative w-full max-w-lg bg-white rounded-3xl border border-slate-200/90 shadow-2xl p-4 sm:p-6 flex flex-col items-center text-center max-h-[92vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button
              type="button"
              onClick={closeModal}
              aria-label="Tutup"
              className="absolute top-3.5 right-3.5 p-2 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="text-base sm:text-lg font-bold text-slate-800">
              Share Screenshot Halaman
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Pilih mode tampilan output screenshot yang ingin dibagikan
            </p>

            {/* Dual Mode Switcher (Desktop Mode & Mobile Mode) */}
            <div className="w-full mt-4 bg-[#f1f5f9] p-1.5 rounded-2xl grid grid-cols-2 gap-1.5 border border-slate-200/60">
              <button
                type="button"
                onClick={() => setActiveMode('desktop')}
                className={`flex items-center justify-center gap-2.5 py-2.5 px-3 rounded-xl font-bold text-xs sm:text-sm transition-all cursor-pointer ${
                  activeMode === 'desktop'
                    ? 'bg-white text-slate-900 shadow-sm border border-slate-200/80'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Monitor className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600 shrink-0" />
                <span>Desktop Mode</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveMode('mobile')}
                className={`flex items-center justify-center gap-2.5 py-2.5 px-3 rounded-xl font-bold text-xs sm:text-sm transition-all cursor-pointer ${
                  activeMode === 'mobile'
                    ? 'bg-white text-slate-900 shadow-sm border border-slate-200/80'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Smartphone className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-600 shrink-0" />
                <span>Mobile Mode</span>
              </button>
            </div>

            {/* Preview Container Card */}
            <div className="w-full mt-3.5 bg-[#f4f6f9] border border-slate-200/90 rounded-3xl p-3.5 sm:p-4 flex flex-col items-center">
              {/* Top Pill Label: "Preview Output: Desktop PC Mode" / "Preview Output: Mobile Mode" */}
              <div className="inline-flex items-center gap-2 bg-white border border-slate-200/90 shadow-xs rounded-full px-4 py-1.5 mb-3">
                {activeMode === 'desktop' ? (
                  <>
                    <Monitor className="w-4 h-4 text-blue-600 shrink-0" />
                    <span className="text-xs sm:text-sm font-bold text-slate-700">
                      Preview Output: Desktop PC Mode
                    </span>
                  </>
                ) : (
                  <>
                    <Smartphone className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span className="text-xs sm:text-sm font-bold text-slate-700">
                      Preview Output: Mobile Mode
                    </span>
                  </>
                )}
              </div>

              {/* Screenshot Image Preview */}
              <div className="w-full max-h-80 overflow-y-auto rounded-2xl flex items-start justify-center">
                {currentUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={currentUrl}
                    alt={
                      activeMode === 'desktop'
                        ? 'Preview Output: Desktop PC Mode'
                        : 'Preview Output: Mobile Mode'
                    }
                    className={`h-auto object-contain rounded-2xl shadow-md ${
                      activeMode === 'mobile' ? 'max-w-[72%] mx-auto' : 'w-full'
                    }`}
                  />
                )}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="w-full grid grid-cols-2 gap-2.5 mt-4">
              <button
                type="button"
                onClick={handleCopyImage}
                className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-slate-700 font-semibold text-xs sm:text-sm transition-colors cursor-pointer"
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
                className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#E50914] hover:bg-[#c80710] text-white font-semibold text-xs sm:text-sm shadow-sm transition-colors cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Unduh PNG</span>
              </button>
            </div>

            <button
              type="button"
              onClick={handleNativeShare}
              className="w-full mt-2.5 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold text-xs sm:text-sm transition-colors cursor-pointer"
            >
              <Share2 className="w-4 h-4 text-[#E50914]" />
              <span>Bagikan Screenshot</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
