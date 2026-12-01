import { useCallback, useEffect, useState } from 'react';

export type UpdateStatus = 'idle' | 'checking' | 'up-to-date' | 'available' | 'offline' | 'unsupported' | 'error';

function waitForInstalled(worker: ServiceWorker, timeout = 15000): Promise<boolean> {
  return new Promise((resolve) => {
    const ok = () => ['installed', 'activating', 'activated'].includes(worker.state);
    if (ok()) return resolve(true);
    const timer = setTimeout(() => resolve(false), timeout);
    worker.addEventListener('statechange', () => {
      if (ok()) { clearTimeout(timer); resolve(true); }
      if (worker.state === 'redundant') { clearTimeout(timer); resolve(false); }
    });
  });
}

export function useAppUpdate() {
  const [status, setStatus] = useState<UpdateStatus>('idle');
  const [registration, setRegistration] = useState<ServiceWorkerRegistration | null>(null);

  useEffect(() => {
    if (!('serviceWorker' in navigator)) { setStatus('unsupported'); return; }
    navigator.serviceWorker.getRegistration().then((reg) => {
      if (!reg) return;
      setRegistration(reg);
      if (reg.waiting) setStatus('available');
    }).catch(() => {});
  }, []);

  const checkForUpdate = useCallback(async (): Promise<UpdateStatus> => {
    if (!navigator.onLine) { setStatus('offline'); return 'offline'; }
    if (!('serviceWorker' in navigator)) { setStatus('unsupported'); return 'unsupported'; }
    setStatus('checking');
    try {
      const reg = registration ?? (await navigator.serviceWorker.getRegistration()) ?? null;
      if (!reg) { setStatus('unsupported'); return 'unsupported'; }
      setRegistration(reg);
      if (reg.waiting) { setStatus('available'); return 'available'; }
      await reg.update();
      const incoming = reg.installing || reg.waiting;
      // With autoUpdate the new worker activates right away (no "waiting"),
      // so any newly installed worker means a new version is ready.
      if (incoming && (await waitForInstalled(incoming))) {
        setStatus('available'); return 'available';
      }
      setStatus('up-to-date'); return 'up-to-date';
    } catch {
      const s: UpdateStatus = navigator.onLine ? 'error' : 'offline';
      setStatus(s); return s;
    }
  }, [registration]);

  const applyUpdate = useCallback(() => {
    const waiting = registration?.waiting;
    let reloaded = false;
    const reload = () => { if (!reloaded) { reloaded = true; window.location.reload(); } };
    // Clear old app caches so the reload fetches the newest files.
    if ('caches' in window) {
      caches.keys().then((keys) => keys.filter((k) => /workbox|precache|runtime/.test(k))
        .forEach((k) => caches.delete(k))).catch(() => {});
    }
    if (waiting) {
      navigator.serviceWorker.addEventListener('controllerchange', reload);
      waiting.postMessage({ type: 'SKIP_WAITING' });
      setTimeout(reload, 3000);
    } else {
      reload();
    }
  }, [registration]);

  return { status, checkForUpdate, applyUpdate };
}
