export interface SrtCue {
  startMs: number;
  endMs: number;
  text: string;
}

function parseTimestampMs(raw: string): number {
  const m = raw.trim().match(/^(\d{2}):(\d{2}):(\d{2})[,.](\d{3})$/);
  if (!m) return 0;
  const [, hh, mm, ss, ms] = m;
  return (
    Number(hh) * 3600000 +
    Number(mm) * 60000 +
    Number(ss) * 1000 +
    Number(ms)
  );
}

export function parseSrt(srtText: string): SrtCue[] {
  const cleaned = srtText.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');
  const blocks = cleaned.split(/\n{2,}/);
  const cues: SrtCue[] = [];
  for (const block of blocks) {
    const lines = block
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    const timeLineIdx = lines.findIndex((l) => l.includes('-->'));
    if (timeLineIdx < 0) continue;
    const [startRaw, endRaw] = lines[timeLineIdx].split('-->');
    if (!startRaw || !endRaw) continue;
    const text = lines.slice(timeLineIdx + 1).join(' ').trim();
    if (!text) continue;
    cues.push({
      startMs: parseTimestampMs(startRaw),
      endMs: parseTimestampMs(endRaw),
      text,
    });
  }
  return cues;
}

export function getActiveSrtText(cues: SrtCue[], timeMs: number): string {
  for (let i = 0; i < cues.length; i++) {
    const c = cues[i];
    if (timeMs >= c.startMs && timeMs <= c.endMs) {
      return c.text;
    }
  }
  return '';
}
