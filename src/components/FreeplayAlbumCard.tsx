import { useEffect, useState } from 'react';
import { Music2 } from 'lucide-react';
import { FREEPLAY_ALBUMS, parseSimpleSparrowMap } from '../game/freeplayAssets';
import { getBpmDifficultyTier } from '../game/rules';
import type { AlbumId } from '../game/types';

const albumTextCache: Partial<Record<AlbumId, string>> = {};

async function extractAlbumIdleDataUrl(albumId: AlbumId): Promise<string | null> {
  if (albumTextCache[albumId]) return albumTextCache[albumId]!;
  const cfg = FREEPLAY_ALBUMS[albumId as keyof typeof FREEPLAY_ALBUMS];
  if (!cfg) return null;
  try {
    const [xmlText, img] = await Promise.all([
      fetch(cfg.textXmlUrl).then((r) => (r.ok ? r.text() : Promise.reject(new Error('xml')))),
      new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image();
        el.decoding = 'async';
        el.onload = () => resolve(el);
        el.onerror = () => reject(new Error('png'));
        el.src = cfg.textPngUrl;
      }),
    ]);
    const frames = parseSimpleSparrowMap(xmlText);
    const frame =
      frames.find((f) => f.name.startsWith('idle')) ??
      frames.find((f) => f.name.startsWith('switch')) ??
      frames[0];
    if (!frame) return null;

    const canvas = document.createElement('canvas');
    if (frame.rotated) {
      canvas.width = Math.max(1, frame.height);
      canvas.height = Math.max(1, frame.width);
      const ctx = canvas.getContext('2d');
      if (!ctx) return null;
      ctx.translate(0, canvas.height);
      ctx.rotate(-Math.PI / 2);
      ctx.drawImage(img, frame.x, frame.y, frame.width, frame.height, 0, 0, frame.width, frame.height);
    } else {
      canvas.width = Math.max(1, frame.width);
      canvas.height = Math.max(1, frame.height);
      const ctx = canvas.getContext('2d');
      if (!ctx) return null;
      ctx.drawImage(img, frame.x, frame.y, frame.width, frame.height, 0, 0, frame.width, frame.height);
    }
    const url = canvas.toDataURL('image/png');
    albumTextCache[albumId] = url;
    return url;
  } catch {
    return null;
  }
}

interface FreeplayAlbumCardProps {
  albumId: AlbumId;
  title: string;
  accentColor: string;
  subtitle: string;
  bpm: number;
  stageLabel: string;
  matchupLabel: string;
}

export function FreeplayAlbumCard({
  albumId,
  title,
  accentColor,
  subtitle,
  bpm,
  stageLabel,
  matchupLabel,
}: FreeplayAlbumCardProps) {
  const album = FREEPLAY_ALBUMS[albumId as keyof typeof FREEPLAY_ALBUMS];
  const fallbackCoverUrl = albumId === 'qt-vol2' ? '/assets/aistudio/storeBg_6927f186.png' : null;
  const coverUrl = album?.coverUrl ?? fallbackCoverUrl;
  const bpmTier = getBpmDifficultyTier(bpm);
  const [textUrl, setTextUrl] = useState<string | null>(albumTextCache[albumId] ?? null);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
    setTextUrl(albumTextCache[albumId] ?? null);
    let active = true;
    void extractAlbumIdleDataUrl(albumId).then((url) => {
      if (active && url) setTextUrl(url);
    });
    return () => {
      active = false;
    };
  }, [albumId]);

  return (
    <div className="hidden lg:flex lg:col-span-4 flex-col justify-between gap-2 rounded-2xl border-[4px] border-[#090814] bg-[#0f0c24]/95 p-3 shadow-[0_6px_0_#090814]">
      <div>
        <div className="relative mx-auto aspect-square w-full max-w-[168px] overflow-hidden rounded-xl border-[3px] border-[#090814] bg-[#1b1738] shadow-[0_4px_0_#090814]">
          {imgFailed || !coverUrl ? (
            <div className="flex h-full w-full items-center justify-center">
              <Music2 className="h-10 w-10 text-slate-400" />
            </div>
          ) : (
            <img
              src={coverUrl}
              alt={title}
              draggable={false}
              onError={() => setImgFailed(true)}
              className="h-full w-full object-cover"
            />
          )}
        </div>

        {textUrl && (
          <img
            src={textUrl}
            alt=""
            aria-hidden="true"
            draggable={false}
            className="mx-auto mt-1.5 h-11 w-auto max-w-full object-contain"
          />
        )}

        <div
          className="mt-1 truncate px-1 font-display text-lg leading-tight ink-outline-sm text-center"
          style={{ color: accentColor }}
          title={title}
        >
          {title}
        </div>
        <p className="mt-0.5 line-clamp-2 px-1 text-center text-[11px] font-semibold text-slate-300">
          {subtitle}
        </p>
        <div className="mt-2 flex flex-wrap justify-center gap-1.5 font-mono-num text-[10px] font-black">
          <span
            className="rounded border border-[#090814] px-2 py-0.5"
            style={{ backgroundColor: bpmTier.bg, color: bpmTier.text }}
          >
            {String(bpmTier.stars).padStart(2, '0')} · {bpmTier.label} {'★'.repeat(bpmTier.stars)}
          </span>
          <span className="rounded bg-white/10 px-2 py-0.5 text-slate-200">{stageLabel}</span>
        </div>
      </div>
      <div className="rounded-lg bg-black/50 px-2.5 py-1.5 text-center text-[10px] font-bold text-slate-300">
        {matchupLabel}
      </div>
    </div>
  );
}
