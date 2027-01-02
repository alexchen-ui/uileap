export type Point = { x: number; y: number };
export type PhotoColor = { color: string; share: number; at?: Point };
type RGB = number[];
const rgb = (hex: string) =>
  [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
export const hex = (p: RGB) =>
  "#" + p.map((n) => Math.round(n).toString(16).padStart(2, "0")).join("");
export const clamp = (n: number) =>
  Math.max(3, Math.min(8, Math.round(Number.isFinite(n) ? n : 5)));
const distance = (a: RGB, b: RGB) =>
  2 * (a[0] - b[0]) ** 2 + 3 * (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2;
function luminance(color: string) {
  const [r, g, b] = rgb(color)
    .map((v) => v / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export function contrastOf(a: string, b: string) {
  const l = luminance(a),
    r = luminance(b);
  return (Math.max(l, r) + 0.05) / (Math.min(l, r) + 0.05);
}
export function bestPair(colors: readonly PhotoColor[]) {
  if (colors.length < 2) return null;
  const sorted = [...colors].sort(
    (a, b) => luminance(a.color) - luminance(b.color),
  );
  const text = sorted[0].color,
    background = sorted[sorted.length - 1].color;
  return { text, background, contrast: contrastOf(text, background) };
}
export function readPixels({ data }: Pick<ImageData, "data">) {
  const result: RGB[] = [];
  for (let i = 0; i < data.length; i += 4)
    if (data[i + 3]) result.push([data[i], data[i + 1], data[i + 2]]);
  return result;
}
function nearest(p: RGB, centers: RGB[]) {
  let index = 0,
    min = Infinity;
  for (let i = 0; i < centers.length; i++) {
    const d = distance(p, centers[i]);
    if (d < min) {
      index = i;
      min = d;
    }
  }
  return index;
}
export function mask(
  data: ImageData,
  colors: readonly PhotoColor[],
  target: string,
) {
  const centers = colors.map((x) => rgb(x.color)),
    selected = colors.findIndex((c) => c.color === target);
  const a = data.data;
  for (let i = 0; i < a.length; i += 4) {
    if (!a[i + 3]) continue;
    if (nearest([a[i], a[i + 1], a[i + 2]], centers) === selected) {
      a[i + 3] = 0;
      continue;
    }
    const value = 58 + (a[i] * 0.3 + a[i + 1] * 0.6 + a[i + 2] * 0.1) * 0.42;
    a[i] = a[i + 1] = a[i + 2] = value;
  }
}
export function photoPalette(
  pixels: RGB[],
  count = 5,
  pins: PhotoColor[] = [],
): PhotoColor[] {
  if (!pixels.length) return [];
  const n = clamp(count),
    fixed = pins.slice(-n),
    centers = fixed.map((x) => rgb(x.color));
  // Quantized histogram seeds the most representative, well separated clusters.
  const bins = new Map<number, { p: RGB; weight: number }>();
  for (const p of pixels) {
    const key = (p[0] >> 4) * 256 + (p[1] >> 4) * 16 + (p[2] >> 4);
    const bucket = bins.get(key);
    if (bucket) bucket.weight++;
    else bins.set(key, { p, weight: 1 });
  }
  while (centers.length < n) {
    let seed: RGB | undefined,
      score = 0;
    for (const { p, weight } of bins.values()) {
      const gap = centers.length
        ? distance(p, centers[nearest(p, centers)])
        : 1;
      if (centers.length && gap < 900) continue;
      if (gap * weight > score) {
        score = gap * weight;
        seed = p;
      }
    }
    if (!seed) break;
    centers.push(seed);
  }
  let sizes: number[] = [];
  for (let round = 0; round < 7; round++) {
    const sums = centers.map(() => [0, 0, 0]);
    sizes = centers.map(() => 0);
    for (const p of pixels) {
      const i = nearest(p, centers);
      sizes[i]++;
      for (let c = 0; c < 3; c++) sums[i][c] += p[c];
    }
    if (round < 6)
      for (let i = fixed.length; i < centers.length; i++)
        if (sizes[i]) centers[i] = sums[i].map((x) => x / sizes[i]);
  }
  const amounts = sizes.map((x) => (100 * x) / pixels.length),
    shares = amounts.map(Math.floor);
  const order = shares
    .map((_, i) => i)
    .sort((a, b) => amounts[b] - shares[b] - (amounts[a] - shares[a]));
  for (let i = 0, left = 100 - shares.reduce((a, b) => a + b, 0); i < left; i++)
    shares[order[i]]++;
  return centers
    .map((p, i) => ({
      color: hex(p),
      share: shares[i],
      ...(fixed[i] ? { at: fixed[i].at } : {}),
    }))
    .filter((x, i) => x.at || sizes[i])
    .sort((a, b) => luminance(a.color) - luminance(b.color));
}
