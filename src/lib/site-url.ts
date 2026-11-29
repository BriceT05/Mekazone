const DEV_HOSTNAME_SUFFIXES = [".local", ".localhost", ".test", ".example", ".invalid"];

function normalizeHostname(hostname: string): string {
  let h = hostname.trim().toLowerCase();
  if (h.startsWith("[") && h.endsWith("]")) {
    h = h.slice(1, -1);
  }
  const zoneIndex = h.indexOf("%");
  if (zoneIndex !== -1) {
    h = h.slice(0, zoneIndex);
  }
  return h;
}

function isPrivateOrDevIpv4(hostname: string): boolean {
  const h = normalizeHostname(hostname);
  const match = h.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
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
  if (a === 198 && (b === 18 || b === 19)) return true; // 198.18.0.0/15
  if (a === 198 && b === 51 && c === 100) return true; // 198.51.100.0/24 TEST-NET-2
  if (a === 203 && b === 0 && c === 113) return true; // 203.0.113.0/24 TEST-NET-3
  if (a >= 224) return true; // multicast / reserved
  return false;
}

function expandIpv6(hostname: string): number[] | null {
  let h = normalizeHostname(hostname);
  if (!h.includes(":")) return null;

  // Support mixed IPv4 notation by converting the trailing IPv4 part to hex groups.
  if (h.includes(".")) {
    const lastColon = h.lastIndexOf(":");
    if (lastColon === -1) return null;
    const v4Part = h.slice(lastColon + 1);
    if (!/^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(v4Part)) return null;
    const octets = v4Part.split(".").map(Number);
    if (octets.some((o) => Number.isNaN(o) || o < 0 || o > 255)) return null;
    const hi = (octets[0] << 8) | octets[1];
    const lo = (octets[2] << 8) | octets[3];
    h = h.slice(0, lastColon + 1) + hi.toString(16) + ":" + lo.toString(16);
  }

  const parts = h.split("::");
  if (parts.length > 2) return null;

  let groups: string[];
  if (parts.length === 2) {
    const left = parts[0] ? parts[0].split(":") : [];
    const right = parts[1] ? parts[1].split(":") : [];
    if (left.some((g) => g === "") || right.some((g) => g === "")) return null;
    const missing = 8 - (left.length + right.length);
    if (missing < 1) return null;
    groups = [...left, ...Array(missing).fill("0"), ...right];
  } else {
    groups = h.split(":");
  }

  if (groups.length !== 8) return null;
  const nums = groups.map((g) => {
    if (!/^[0-9a-f]{1,4}$/i.test(g)) return null;
    return parseInt(g, 16);
  });
  if (nums.some((n) => n === null)) return null;
  return nums as number[];
}

function isPrivateOrDevIpv6(hostname: string): boolean {
  const groups = expandIpv6(hostname);
  if (!groups) return false;

  const [g0, g1, g2, g3, g4, g5, g6, g7] = groups;

  // Unspecified address.
  if (groups.every((g) => g === 0)) return true;
  // Loopback.
  if (g0 === 0 && g1 === 0 && g2 === 0 && g3 === 0 && g4 === 0 && g5 === 0 && g6 === 0 && g7 === 1) return true;
  // ULA fc00::/7.
  if ((g0 & 0xfe00) === 0xfc00) return true;
  // Link-local fe80::/10.
  if ((g0 & 0xffc0) === 0xfe80) return true;
  // Multicast ff00::/8.
  if ((g0 & 0xff00) === 0xff00) return true;

  // IPv4-mapped ::ffff:0:0/96.
  if (g0 === 0 && g1 === 0 && g2 === 0 && g3 === 0 && g4 === 0 && g5 === 0xffff) {
    const ipv4Num = ((g6 << 16) | g7) >>> 0;
    const dotted = `${(ipv4Num >>> 24) & 255}.${(ipv4Num >>> 16) & 255}.${(ipv4Num >>> 8) & 255}.${ipv4Num & 255}`;
    return isPrivateOrDevIpv4(dotted);
  }

  // IPv4-compatible ::/96 (deprecated).
  if (g0 === 0 && g1 === 0 && g2 === 0 && g3 === 0 && g4 === 0 && g5 === 0) {
    const ipv4Num = ((g6 << 16) | g7) >>> 0;
    const dotted = `${(ipv4Num >>> 24) & 255}.${(ipv4Num >>> 16) & 255}.${(ipv4Num >>> 8) & 255}.${ipv4Num & 255}`;
    return isPrivateOrDevIpv4(dotted);
  }

  // Documentation range 2001:db8::/32.
  if (g0 === 0x2001 && g1 === 0x0db8) return true;

  // 6to4 2002::/16 embeds an IPv4 address.
  if (g0 === 0x2002) {
    const ipv4Num = ((g1 << 16) | g2) >>> 0;
    const dotted = `${(ipv4Num >>> 24) & 255}.${(ipv4Num >>> 16) & 255}.${(ipv4Num >>> 8) & 255}.${ipv4Num & 255}`;
    return isPrivateOrDevIpv4(dotted);
  }

  return false;
}

function isDevHostname(hostname: string): boolean {
  const h = normalizeHostname(hostname);
  if (h === "localhost") return true;
  if (DEV_HOSTNAME_SUFFIXES.some((suffix) => h.endsWith(suffix))) return true;
  // Single-label hostnames are not valid public origins.
  if (!h.includes(".") && !/^[0-9a-f:]+$/.test(h)) return true;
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
  const hostname = normalizeHostname(url.hostname);
  if (!hostname) return null;
  if (isDevHostname(hostname)) return null;
  if (isPrivateOrDevIpv4(hostname)) return null;
  if (isPrivateOrDevIpv6(hostname)) return null;
  return url.origin;
}

export { isPrivateOrDevIpv4, isPrivateOrDevIpv6, isDevHostname, normalizeHostname };
