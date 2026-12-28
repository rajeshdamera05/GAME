import { VictorySummary } from '../types/sudoku';
import { DIFFICULTY_META, MODE_META, formatTime } from './sudoku';

export function buildShareText(summary: VictorySummary, playerName: string): string {
  const stars = '★'.repeat(summary.stars) + '☆'.repeat(3 - summary.stars);
  const modeLabel = summary.adventureLevel
    ? `Adventure Level ${summary.adventureLevel}`
    : MODE_META[summary.mode].label;
  return [
    `GridNova Sudoku v2.0.0`,
    `${playerName} conquered ${modeLabel} (${DIFFICULTY_META[summary.difficulty].label})`,
    `Rating: ${stars}`,
    `Time: ${formatTime(summary.elapsedSeconds)} | Score: ${summary.score.toLocaleString()}`,
    `Mistakes: ${summary.mistakes} | Hints: ${summary.hintsUsed}`,
    `Train Your Mind. Master Every Grid. — NovaPixel Games`,
  ].join('\n');
}

export function generateShareCardBlob(
  summary: VictorySummary,
  playerName: string
): Promise<Blob | null> {
  return new Promise((resolve) => {
    const canvas = document.createElement('canvas');
    canvas.width = 720;
    canvas.height = 460;
    const ctx = canvas.getContext('2d');
    if (!ctx) return resolve(null);

    // Background midnight navy gradient
    const bg = ctx.createLinearGradient(0, 0, 720, 460);
    bg.addColorStop(0, '#0B1E38');
    bg.addColorStop(0.55, '#071426');
    bg.addColorStop(1, '#0A1328');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 720, 460);

    // Outer frame border
    ctx.strokeStyle = 'rgba(0, 217, 255, 0.35)';
    ctx.lineWidth = 3;
    ctx.strokeRect(18, 18, 684, 424);

    // Accent bar top
    const topBar = ctx.createLinearGradient(18, 0, 702, 0);
    topBar.addColorStop(0, '#287BFF');
    topBar.addColorStop(0.5, '#00D9FF');
    topBar.addColorStop(1, '#FFC857');
    ctx.fillStyle = topBar;
    ctx.fillRect(18, 18, 684, 6);

    // Header Title
    ctx.fillStyle = '#00D9FF';
    ctx.font = 'bold 16px Outfit, system-ui, sans-serif';
    ctx.fillText('NOVAPIXEL GAMES', 48, 72);

    ctx.fillStyle = '#F4F7FF';
    ctx.font = '800 38px Outfit, system-ui, sans-serif';
    ctx.fillText('GridNova Sudoku', 48, 118);

    // Subtitle / Mode
    const modeLabel = summary.adventureLevel
      ? `Adventure Level ${summary.adventureLevel}`
      : MODE_META[summary.mode].label;
    ctx.fillStyle = '#CBD5E1';
    ctx.font = '500 20px Plus Jakarta Sans, system-ui, sans-serif';
    ctx.fillText(
      `${playerName} · ${modeLabel} · ${DIFFICULTY_META[summary.difficulty].label}`,
      48,
      156
    );

    // Stars
    ctx.font = 'bold 40px system-ui, sans-serif';
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = i < summary.stars ? '#FFC857' : 'rgba(148,163,184,0.3)';
      ctx.fillText('★', 48 + i * 48, 218);
    }

    // Stat boxes
    const stats = [
      { label: 'TIME', val: formatTime(summary.elapsedSeconds) },
      { label: 'SCORE', val: summary.score.toLocaleString() },
      { label: 'MISTAKES', val: String(summary.mistakes) },
      { label: 'HINTS', val: String(summary.hintsUsed) },
    ];
    stats.forEach((st, idx) => {
      const x = 48 + idx * 158;
      ctx.fillStyle = 'rgba(255,255,255,0.06)';
      ctx.fillRect(x, 250, 144, 92);
      ctx.strokeStyle = 'rgba(255,255,255,0.12)';
      ctx.lineWidth = 1;
      ctx.strokeRect(x, 250, 144, 92);

      ctx.fillStyle = '#94A3B8';
      ctx.font = '600 13px Plus Jakarta Sans, system-ui, sans-serif';
      ctx.fillText(st.label, x + 16, 282);

      ctx.fillStyle = '#F4F7FF';
      ctx.font = 'bold 28px JetBrains Mono, monospace';
      ctx.fillText(st.val, x + 16, 322);
    });

    // Footer tagline
    ctx.fillStyle = '#FFC857';
    ctx.font = '600 16px Plus Jakarta Sans, system-ui, sans-serif';
    ctx.fillText(`+${summary.coinsBreakdown.total} Coins · +${summary.xpEarned} XP`, 48, 392);

    ctx.fillStyle = '#94A3B8';
    ctx.font = '500 15px Plus Jakarta Sans, system-ui, sans-serif';
    ctx.fillText('Train Your Mind. Master Every Grid.', 48, 418);

    // Decorative Mini Nova Star
    ctx.save();
    ctx.translate(632, 112);
    ctx.fillStyle = '#FFC857';
    ctx.beginPath();
    ctx.moveTo(0, -34);
    ctx.lineTo(9, -9);
    ctx.lineTo(34, 0);
    ctx.lineTo(9, 9);
    ctx.lineTo(0, 34);
    ctx.lineTo(-9, 9);
    ctx.lineTo(-34, 0);
    ctx.lineTo(-9, -9);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    canvas.toBlob((blob) => resolve(blob), 'image/png');
  });
}

export async function shareVictoryResult(
  summary: VictorySummary,
  playerName: string
): Promise<'shared' | 'downloaded' | 'copied'> {
  const text = buildShareText(summary, playerName);

  // Try Web Share API with PNG file first when supported
  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      const blob = await generateShareCardBlob(summary, playerName);
      if (blob) {
        const file = new File([blob], 'gridnova-sudoku-result.png', { type: 'image/png' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({
            title: 'GridNova Sudoku Result',
            text,
            files: [file],
          });
          return 'shared';
        }
      }
      await navigator.share({
        title: 'GridNova Sudoku Result',
        text,
      });
      return 'shared';
    } catch {
      // Fall through to download / copy fallback
    }
  }

  // Fallback 1: Download generated PNG card
  try {
    const blob = await generateShareCardBlob(summary, playerName);
    if (blob) {
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'gridnova-sudoku-result.png';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(text).catch(() => {});
      }
      return 'downloaded';
    }
  } catch {
    // Fall through to clipboard
  }

  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text).catch(() => {});
  }
  return 'copied';
}
