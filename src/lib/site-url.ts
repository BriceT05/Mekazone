const DEV_HOSTNAME_SUFFIXES = [".local", ".localhost", ".test", ".example", ".invalid"];

function isPrivateOrDevIpv4(hostname: string): boolean {
  const match = hostname.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (!match) return false;
  const octets = match.slice(1).map(Number);
  if (octets.some((o) => Number.isNaN(o) || o < 0 || o > 255)) return true;
  const [a, b, c] = octets;
  if (a === 0) return true; // 0.0.0.0/8
  if (a === 10) return true; // 10.0.0.0/8
  if (a === 127) return true; // 127.0.0.0/8 loopback
  if (a === 169 && b === 254) return true; // 169.254.0.0/16 link-local
  if (a === 172 && b >= 16 && b <= 31) return true; // 172.16.0.0/12
  if (a === 192 && b === 168) return true; // 192.168.0.0/16
  if (a === 100 && b >= 64 && b <= 127) return true; // 100.64.0.0/10 CGNAT
  if (a === 192 && b === 0 && c === 0) return true; // 192.0.0.0/24
  if (a === 192 && b === 0 && c === 2) return true; // 192.0.2.0/24 TEST-NET-1
  if (a === 198 && (b === 18 || b === 51)) return true; // 198.18/15, 198.51.100/24
  if (a === 203 && b === 0 && c === 113) return true; // 203.0.113.0/24 TEST-NET-3
  if (a >= 224) return true; // multicast / reserved
  return false;
}

function isPrivateOrDevIpv6(hostname: string): boolean {
  const h = hostname.toLowerCase();
  if (h === "::1") return true; // loopback
  if (h.startsWith("fe80:")) return true; // link-local
  if (h.startsWith("fc") || h.startsWith("fd")) return true; // ULA fc00::/7
  if (h.startsWith("::ffff:")) {
    const v4 = h.replace("::ffff:", "");
    return isPrivateOrDevIpv4(v4);
  }
  return false;
}

function isDevHostname(hostname: string): boolean {
  const h = hostname.toLowerCase();
  if (h === "localhost") return true;
  if (DEV_HOSTNAME_SUFFIXES.some((suffix) => h.endsWith(suffix))) return true;
  // Single-label hostnames are not valid public origins.
  if (!h.includes(".") && !/^\[?[0-9a-f:]+\]?$/i.test(h)) return true;
  return false;
}

export function getSiteUrl(): string | null {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (!raw) return null;
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return null;
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") return null;
  const hostname = url.hostname;
  if (!hostname) return null;
  if (isDevHostname(hostname)) return null;
  if (isPrivateOrDevIpv4(hostname)) return null;
  if (isPrivateOrDevIpv6(hostname)) return null;
  return url.origin;
}
