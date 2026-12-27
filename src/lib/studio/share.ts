import * as M from './model';

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlToBytes(b64: string): Uint8Array {
  const padded = b64.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((b64.length + 3) % 4);
  const binary = atob(padded);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) out[i] = binary.charCodeAt(i);
  return out;
}

async function compress(bytes: Uint8Array): Promise<Uint8Array> {
  const cs = new CompressionStream('deflate-raw');
  const writer = cs.writable.getWriter();
  writer.write(new Uint8Array(bytes));
  writer.close();
  const buf = await new Response(cs.readable).arrayBuffer();
  return new Uint8Array(buf);
}

async function decompress(bytes: Uint8Array): Promise<Uint8Array> {
  const ds = new DecompressionStream('deflate-raw');
  const writer = ds.writable.getWriter();
  writer.write(new Uint8Array(bytes));
  writer.close();
  const buf = await new Response(ds.readable).arrayBuffer();
  return new Uint8Array(buf);
}

/**
 * Tasarımı paylaşılabilir URL hash token'ına dönüştürür.
 * Büyük raster görseller hariç tüm tasarım ve hafif SVG verilerini korur.
 */
export async function encodeDesignToken(
  state: any,
  assets: Record<string, any>
): Promise<string> {
  const used = JSON.stringify(state);
  const slimAssets: Record<string, any> = {};
  for (const k of Object.keys(assets || {})) {
    if (!used.includes(`"${k}"`)) continue;
    const a = assets[k];
    if (a?.kind === 'svg') slimAssets[k] = a;
    // Include small images (< 45 KB) directly in share URL
    if (a?.kind === 'img' && typeof a.src === 'string' && a.src.length < 45000) {
      slimAssets[k] = a;
    }
  }

  const payload = JSON.stringify({ s: state, a: slimAssets });
  const raw = new TextEncoder().encode(payload);

  if (typeof CompressionStream !== 'undefined') {
    try {
      const zipped = await compress(raw);
      return 'z.' + bytesToBase64Url(zipped);
    } catch {
      // fallback to uncompressed
    }
  }
  return 'u.' + bytesToBase64Url(raw);
}

/**
 * URL'deki paylaşım token'ını çözer ve doğrulanmış tasarım state'i döndürür.
 */
export async function decodeDesignToken(
  token: string
): Promise<{ state: any; assets: Record<string, any> } | null> {
  if (!token || token.length < 4) return null;
  try {
    const mode = token.slice(0, 2);
    const body = token.slice(2);
    const bytes = base64UrlToBytes(body);
    const raw =
      mode === 'z.' && typeof DecompressionStream !== 'undefined'
        ? await decompress(bytes)
        : bytes;
    const parsed = JSON.parse(new TextDecoder().decode(raw));
    const state = M.sanitize(parsed.s || parsed.state);
    const assets = parsed.a && typeof parsed.a === 'object' ? parsed.a : {};
    return { state, assets };
  } catch {
    return null;
  }
}

export function extractShareTokenFromLocation(): string | null {
  if (typeof window === 'undefined') return null;
  const hash = window.location.hash || '';
  if (hash.startsWith('#design=')) {
    return decodeURIComponent(hash.slice('#design='.length));
  }
  const params = new URLSearchParams(window.location.search);
  return params.get('design');
}
