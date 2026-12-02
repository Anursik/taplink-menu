import QRCode from "qrcode";

export interface QrOptions {
  text: string;
  fg: string;
  bg: string;
  withLogo: boolean;
  /** Output size in px for PNG. */
  size: number;
}

const QUIET = 4; // quiet zone in modules

/** Error correction H (30%) keeps the code scannable with a small centered logo. */
function matrix(text: string) {
  const qr = QRCode.create(text, { errorCorrectionLevel: "H" });
  const n = qr.modules.size;
  const data = qr.modules.data;
  return { n, dark: (r: number, c: number) => data[r * n + c] === 1 };
}

function isFinder(r: number, c: number, n: number) {
  const inBox = (r0: number, c0: number) => r >= r0 && r < r0 + 7 && c >= c0 && c < c0 + 7;
  return inBox(0, 0) || inBox(0, n - 7) || inBox(n - 7, 0);
}

function logoBox(n: number) {
  // Logo covers ~20% of the width — safely below the 30% recovery capacity of level H.
  const size = Math.round(n * 0.2) | 1;
  const start = Math.floor((n - size) / 2);
  return { start, size };
}

/** Taplink mark used in the center of the code. */
function logoSvg(x: number, y: number, s: number, fg: string, bg: string) {
  const k = s / 64;
  return `<g transform="translate(${x} ${y}) scale(${k})"><rect x="-6" y="-6" width="76" height="76" rx="20" fill="${bg}"/><rect width="64" height="64" rx="16" fill="${fg}"/><path d="M20 22h24v6H35v20h-6V28h-9z" fill="${bg}"/><circle cx="46" cy="44" r="5" fill="#ff5a1f"/></g>`;
}

export function buildSvg({ text, fg, bg, withLogo }: Omit<QrOptions, "size">): string {
  const { n, dark } = matrix(text);
  const total = n + QUIET * 2;
  const box = withLogo ? logoBox(n) : null;
  const inLogo = (r: number, c: number) =>
    !!box && r >= box.start - 1 && r < box.start + box.size + 1 && c >= box.start - 1 && c < box.start + box.size + 1;

  let path = "";
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (!dark(r, c) || isFinder(r, c, n) || inLogo(r, c)) continue;
      path += `M${c + QUIET} ${r + QUIET}h1v1h-1z`;
    }
  }
  // Rounded finder patterns
  const finder = (r0: number, c0: number) => {
    const x = c0 + QUIET;
    const y = r0 + QUIET;
    return `<rect x="${x + 0.5}" y="${y + 0.5}" width="6" height="6" rx="1.6" fill="none" stroke="${fg}" stroke-width="1"/><rect x="${x + 2}" y="${y + 2}" width="3" height="3" rx="0.8" fill="${fg}"/>`;
  };
  const finders = finder(0, 0) + finder(0, n - 7) + finder(n - 7, 0);
  const logo = box ? logoSvg(box.start + QUIET, box.start + QUIET, box.size, fg, bg) : "";

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" shape-rendering="crispEdges"><rect width="${total}" height="${total}" fill="${bg}"/><path d="${path}" fill="${fg}"/><g shape-rendering="geometricPrecision">${finders}${logo}</g></svg>`;
}

export async function buildPngBlob(opts: QrOptions): Promise<Blob> {
  const svg = buildSvg(opts);
  const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
  try {
    const img = new Image();
    img.decoding = "async";
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error("Не удалось построить изображение QR"));
      img.src = url;
    });
    const canvas = document.createElement("canvas");
    canvas.width = opts.size;
    canvas.height = opts.size;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas недоступен");
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(img, 0, 0, opts.size, opts.size);
    return await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Не удалось сохранить PNG"))), "image/png"),
    );
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Relative luminance contrast check so users can't produce an unscannable code. */
export function contrastRatio(a: string, b: string): number {
  const lum = (hex: string) => {
    const v = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
  };
  const [l1, l2] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
}
