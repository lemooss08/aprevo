import { useEffect, useState } from 'react';

export function ReleaseNotice() {
  const [available, setAvailable] = useState(false);
  useEffect(() => {
    if (!import.meta.env.PROD) return;
    const entry = document.querySelector<HTMLScriptElement>('script[type="module"][src]')?.src;
    if (!entry) return;
    const controller = new AbortController();
    let pending = false;
    async function check() {
      if (document.hidden || pending) return;
      pending = true;
      try {
        const response = await fetch('/release.json', { cache: 'no-store', signal: controller.signal });
        if (!response.ok) return;
        const release = await response.json();
        if (typeof release.entry === 'string') {
          setAvailable(new URL(release.entry, location.origin).href !== entry);
        }
      } catch {
        // Offline sessions continue using the installed version.
      } finally {
        pending = false;
      }
    }
    void check();
    document.addEventListener('visibilitychange', check);
    window.addEventListener('pageshow', check);
    return () => {
      controller.abort();
      document.removeEventListener('visibilitychange', check);
      window.removeEventListener('pageshow', check);
    };
  }, []);
  return available ? (
    <div role="status" className="flex items-center justify-center gap-3 bg-indigo-800 px-3 py-1 text-sm text-[#fff]">
      Nova versão disponível.
      <button className="min-h-11 font-bold underline" onClick={() => location.reload()}>Atualizar</button>
    </div>
  ) : null;
}
