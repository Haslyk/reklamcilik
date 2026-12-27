import { buildTechnicalRows } from './presets';

interface PdfCustomerInfo {
  name?: string;
  phone?: string;
  note?: string;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

async function render2DDataUrl(
  state: any,
  assets: Record<string, any>,
  images: Record<string, HTMLImageElement>
): Promise<string> {
  const [G, R2] = await Promise.all([import('./geom'), import('./render2d')]);
  const b = G.signBounds(state, assets) || { x: -150, y: -50, w: 300, h: 100 };
  const pad = Math.max(b.w, b.h) * 0.16 + 14;
  const vb = `${b.x - pad} ${b.y - pad} ${b.w + pad * 2} ${b.h + pad * 2}`;
  const d = R2.drawSign(state, assets, images, { night: Boolean(state.scene?.night), pre: 'pdf2d_' });
  const bg = state.scene?.night ? '#121824' : '#e2e8f0';

  const svgStr = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="640" viewBox="${vb}" style="background:${bg}"><defs>${d.defs.join('')}</defs>${d.body}</svg>`;
  const blob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  try {
    const img = await loadImage(url);
    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 640;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/png');
  } finally {
    URL.revokeObjectURL(url);
  }
}

async function render3DDataUrl(
  state: any,
  assets: Record<string, any>,
  images: Record<string, HTMLImageElement>
): Promise<string | null> {
  try {
    const [{ View3D }, G, M, R2] = await Promise.all([
      import('./view3d'),
      import('./geom'),
      import('./model'),
      import('./render2d'),
    ]);
    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 680;
    const view = new View3D(canvas, G, M, R2);
    view.size(1200, 680, 1);
    view.build(state, assets, images);
    view.viewTo('genel', true);
    view.setOpt({ lights: true, dims: true, human: Boolean(state.scene?.human), spin: false });
    const dataUrl = view.shot('image/png');
    view.dispose();
    return dataUrl;
  } catch {
    return null;
  }
}

function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines;
}

/**
 * 2D görünüm, 3D gerçekçi önizleme ve tüm teknik özellikleri içeren
 * Türkçe karakter tam destekli A4 PDF teklif dosyası oluşturur ve indirir.
 */
export async function exportDesignPDF(
  state: any,
  assets: Record<string, any>,
  images: Record<string, HTMLImageElement>,
  customer: PdfCustomerInfo = {}
): Promise<void> {
  const [{ jsPDF }, img2DUrl, img3DUrl] = await Promise.all([
    import('jspdf'),
    render2DDataUrl(state, assets, images),
    render3DDataUrl(state, assets, images),
  ]);

  const [img2D, img3D] = await Promise.all([
    loadImage(img2DUrl),
    img3DUrl ? loadImage(img3DUrl) : Promise.resolve(null),
  ]);

  const rows = buildTechnicalRows(state, assets);

  // High-DPI A4 Canvas (1654 x 2339 ~ 200 DPI) for crisp Turkish typography
  const W = 1654;
  const H = 2339;
  const page = document.createElement('canvas');
  page.width = W;
  page.height = H;
  const ctx = page.getContext('2d')!;

  // White paper background
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, W, H);

  // Top Header Band
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, W, 170);
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(0, 170, W, 8);

  ctx.fillStyle = '#ffffff';
  ctx.font = '700 44px Inter, system-ui, sans-serif';
  ctx.fillText('ETİKETAGTR', 72, 88);
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '500 22px Inter, system-ui, sans-serif';
  ctx.fillText('TABELA TASARIM & ÜRETİM TEKNİK ÖZETİ', 72, 130);

  const dateStr = new Date().toLocaleDateString('tr-TR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
  ctx.textAlign = 'right';
  ctx.fillStyle = '#fbbf24';
  ctx.font = '600 22px Inter, system-ui, sans-serif';
  ctx.fillText(dateStr, W - 72, 92);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '500 18px Inter, system-ui, sans-serif';
  ctx.fillText('0545 341 11 65', W - 72, 128);
  ctx.textAlign = 'left';

  // Section 1: 2D & 3D Visual Previews Side-by-Side
  const cardTop = 220;
  const gap = 36;
  const cardW = (W - 144 - gap) / 2;
  const cardH = 440;

  // 2D Card
  ctx.fillStyle = '#f8fafc';
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 2;
  ctx.fillRect(72, cardTop, cardW, cardH);
  ctx.strokeRect(72, cardTop, cardW, cardH);
  ctx.fillStyle = '#0f172a';
  ctx.font = '700 22px Inter, system-ui, sans-serif';
  ctx.fillText('2D VEKTÖR TASARIM', 96, cardTop + 42);
  ctx.drawImage(img2D, 90, cardTop + 60, cardW - 36, cardH - 80);

  // 3D Card
  const card2X = 72 + cardW + gap;
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(card2X, cardTop, cardW, cardH);
  ctx.strokeRect(card2X, cardTop, cardW, cardH);
  ctx.fillStyle = '#0f172a';
  ctx.fillText('3D GERÇEKÇİ ÖNİZLEME', card2X + 24, cardTop + 42);
  if (img3D) {
    ctx.drawImage(img3D, card2X + 18, cardTop + 60, cardW - 36, cardH - 80);
  } else {
    ctx.fillStyle = '#64748b';
    ctx.font = '500 20px Inter, system-ui, sans-serif';
    ctx.fillText('3D önizleme oluşturulamadı.', card2X + 40, cardTop + 220);
  }

  // Section 2: Technical Specs Table
  let y = cardTop + cardH + 64;
  ctx.fillStyle = '#0f172a';
  ctx.font = '700 28px Inter, system-ui, sans-serif';
  ctx.fillText('TEKNİK ÖZELLİKLER', 72, y);
  y += 24;

  const tableW = W - 144;
  const labelColW = 360;
  const valColW = tableW - labelColW - 48;

  rows.forEach(([key, val], idx) => {
    ctx.font = '500 21px Inter, system-ui, sans-serif';
    const valLines = wrapText(ctx, val, valColW);
    const rowH = Math.max(54, valLines.length * 30 + 24);

    if (y + rowH > H - 260) return; // keep footer clean

    ctx.fillStyle = idx % 2 === 0 ? '#f8fafc' : '#ffffff';
    ctx.fillRect(72, y, tableW, rowH);
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(72, y, tableW, rowH);

    ctx.fillStyle = '#475569';
    ctx.font = '700 20px Inter, system-ui, sans-serif';
    ctx.fillText(key, 94, y + 34);

    ctx.fillStyle = '#0f172a';
    ctx.font = '500 20px Inter, system-ui, sans-serif';
    valLines.forEach((line, li) => {
      ctx.fillText(line, 72 + labelColW + 20, y + 34 + li * 29);
    });

    y += rowH;
  });

  // Section 3: Customer Information (if provided)
  if (customer.name || customer.phone || customer.note) {
    y += 42;
    ctx.fillStyle = '#0f172a';
    ctx.font = '700 26px Inter, system-ui, sans-serif';
    ctx.fillText('MÜŞTERİ BİLGİLERİ', 72, y);
    y += 20;

    const infoLines: [string, string][] = [];
    if (customer.name) infoLines.push(['Ad Soyad / Firma', customer.name]);
    if (customer.phone) infoLines.push(['Telefon', customer.phone]);
    if (customer.note) infoLines.push(['Ek Not', customer.note]);

    infoLines.forEach(([k, v]) => {
      const rowH = 52;
      if (y + rowH > H - 100) return;
      ctx.fillStyle = '#fffbeb';
      ctx.fillRect(72, y, tableW, rowH);
      ctx.strokeStyle = '#fde68a';
      ctx.strokeRect(72, y, tableW, rowH);
      ctx.fillStyle = '#92400e';
      ctx.font = '700 20px Inter, system-ui, sans-serif';
      ctx.fillText(k, 94, y + 33);
      ctx.fillStyle = '#0f172a';
      ctx.font = '500 20px Inter, system-ui, sans-serif';
      ctx.fillText(v, 72 + labelColW + 20, y + 33);
      y += rowH;
    });
  }

  // Footer
  ctx.fillStyle = '#64748b';
  ctx.font = '500 18px Inter, system-ui, sans-serif';
  ctx.fillText('Bu doküman ETİKETAGTR Online Tabela Tasarım Stüdyosu tarafından oluşturulmuştur.', 72, H - 48);

  const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const imgData = page.toDataURL('image/jpeg', 0.92);
  pdf.addImage(imgData, 'JPEG', 0, 0, 210, 297);
  pdf.save('etiketagtr-tabela-teklif.pdf');
}
