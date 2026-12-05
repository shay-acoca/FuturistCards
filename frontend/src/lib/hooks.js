import { useEffect, useState } from 'react';
import { create } from 'zustand';
import { wakeApi } from './api';

function useMedia(query, fallback = false) {
  const [matches, setMatches] = useState(() => (typeof window !== 'undefined' && window.matchMedia ? window.matchMedia(query).matches : fallback));
  useEffect(() => {
    if (!window.matchMedia) return undefined;
    const media = window.matchMedia(query);
    const onChange = () => setMatches(media.matches);
    onChange();
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, [query]);
  return matches;
}

// Pointer tilt only makes sense with a mouse or trackpad.
export const useFinePointer = () => useMedia('(hover: hover) and (pointer: fine)');

// QR codes are generated in the browser; the library is loaded on first use.
export function useQrSvg(text, { dark = '#0b0d12', light = '#ffffff' } = {}) {
  const [svg, setSvg] = useState('');
  useEffect(() => {
    let alive = true;
    if (!text) {
      setSvg('');
      return undefined;
    }
    import('qrcode')
      .then(({ default: QRCode }) => QRCode.toString(text, { type: 'svg', margin: 1, errorCorrectionLevel: 'M', color: { dark, light } }))
      .then((out) => alive && setSvg(out))
      .catch(() => alive && setSvg(''));
    return () => {
      alive = false;
    };
  }, [text, dark, light]);
  return svg;
}

// One health check per page load, shared by every page.
export const useApiStatus = create((set, get) => ({
  status: 'unknown',
  check: async () => {
    if (get().status === 'checking') return get().status;
    set({ status: 'checking' });
    const status = await wakeApi();
    set({ status });
    return status;
  },
}));

export function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} · FuturistCards` : 'FuturistCards · Digital business cards in 3D';
  }, [title]);
}
