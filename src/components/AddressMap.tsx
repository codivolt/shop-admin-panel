import { useEffect, useRef, useState } from 'react';

declare global {
  interface Window {
    L?: any;
  }
}

const LEAFLET_CSS = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
const LEAFLET_JS = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';

function loadLeaflet(): Promise<any> {
  return new Promise((resolve, reject) => {
    if (window.L) return resolve(window.L);
    if (!document.querySelector(`link[href="${LEAFLET_CSS}"]`)) {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = LEAFLET_CSS;
      document.head.appendChild(link);
    }
    const existing = document.querySelector(`script[src="${LEAFLET_JS}"]`);
    if (existing) {
      existing.addEventListener('load', () => resolve(window.L));
      existing.addEventListener('error', reject);
      return;
    }
    const script = document.createElement('script');
    script.src = LEAFLET_JS;
    script.async = true;
    script.onload = () => resolve(window.L);
    script.onerror = reject;
    document.body.appendChild(script);
  });
}

async function geocode(query: string): Promise<{ lat: number; lng: number } | null> {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&accept-language=fa&q=${encodeURIComponent(query)}`,
    );
    const data = await res.json();
    if (data && data[0]) {
      return { lat: Number(data[0].lat), lng: Number(data[0].lon) };
    }
  } catch {
    // ignore
  }
  return null;
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function buildCandidates({
  query,
  province,
  city,
  addressLine,
}: {
  query?: string;
  province?: string;
  city?: string;
  addressLine?: string;
}): string[] {
  const out: string[] = [];
  const add = (value?: string) => {
    const v = (value || '').trim();
    if (v && !out.includes(v)) out.push(v);
  };

  add(query);
  if (query) add(query.replace(/,/g, ' ').replace(/\s+/g, ' ').trim());

  if (addressLine) {
    add(addressLine);
    const first = addressLine.split(',')[0].trim();
    add(first);
    if (city) add(`${first} ${city}`.trim());
    if (city && province) add(`${first} ${city} ${province}`.trim());
  }
  if (city && province) add(`${city} ${province}`.trim());
  if (city) add(city);
  if (province) add(province);

  // also try comma-prefix shortening of the original query
  if (query) {
    const parts = query.split(',').map((s) => s.trim()).filter(Boolean);
    for (let i = parts.length; i >= 1; i--) {
      add(parts.slice(0, i).join(', '));
    }
  }

  return out;
}

export default function AddressMap({
  lat,
  lng,
  query,
  province,
  city,
  addressLine,
}: {
  lat?: number | null;
  lng?: number | null;
  query?: string;
  province?: string;
  city?: string;
  addressLine?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [resolved, setResolved] = useState<{ lat: number; lng: number } | null>(
    lat != null && lng != null ? { lat: Number(lat), lng: Number(lng) } : null,
  );
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    if (lat != null && lng != null) {
      setResolved({ lat: Number(lat), lng: Number(lng) });
      setFailed(false);
      return;
    }

    const candidates = buildCandidates({ query, province, city, addressLine });
    if (candidates.length === 0) {
      setFailed(true);
      return;
    }

    (async () => {
      for (let i = 0; i < candidates.length; i++) {
        if (cancelled) return;
        if (i > 0) await sleep(1100);
        if (cancelled) return;
        const r = await geocode(candidates[i]);
        if (cancelled) return;
        if (r) {
          setResolved(r);
          setFailed(false);
          return;
        }
      }
      if (!cancelled) setFailed(true);
    })();

    return () => {
      cancelled = true;
    };
  }, [lat, lng, query, province, city, addressLine]);

  useEffect(() => {
    let cancelled = false;
    if (!resolved) return;
    loadLeaflet()
      .then((L) => {
        if (cancelled || !ref.current) return;
        const map = L.map(ref.current, {
          center: [resolved.lat, resolved.lng],
          zoom: 14,
          scrollWheelZoom: false,
        });
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '© OpenStreetMap',
        }).addTo(map);
        L.marker([resolved.lat, resolved.lng]).addTo(map);
        setTimeout(() => map.invalidateSize(), 200);
      })
      .catch(() => setFailed(true));
    return () => {
      cancelled = true;
    };
  }, [resolved]);

  if (failed) {
    return (
      <div className="flex h-[120px] items-center justify-center rounded-xl border border-border bg-surface-2 text-xs text-muted">
        نقشه‌ای برای این آدرس یافت نشد
      </div>
    );
  }

  if (!resolved) {
    return (
      <div className="flex h-[120px] items-center justify-center rounded-xl border border-border bg-surface-2 text-xs text-muted">
        در حال یافتن موقعیت…
      </div>
    );
  }

  return (
    <div
      ref={ref}
      style={{ height: 160, width: '100%', borderRadius: 12, overflow: 'hidden' }}
    />
  );
}