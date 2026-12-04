import {SermonProject} from '../types/sermon';

export const WORDS_PER_MINUTE = 130;

export interface SectionTiming {
  id: string;
  label: string;
  words: number;
  minutes: number;
  hasManuscript: boolean;
}

export interface SermonTimingReport {
  targetMinutes: number;
  totalWords: number;
  totalMinutes: number;
  deltaMinutes: number;
  statusLabel: string;
  statusTone: 'ok' | 'short' | 'over';
  sections: SectionTiming[];
}

export function countWords(text: string): number {
  const cleaned = text.trim();
  if (!cleaned) return 0;
  return cleaned.split(/\s+/).length;
}

export function estimateSermonTiming(sermon: SermonProject): SermonTimingReport {
  const targetMinutes =
    typeof sermon.sunday?.targetDurationMinutes === 'number' &&
    sermon.sunday.targetDurationMinutes >= 10
      ? sermon.sunday.targetDurationMinutes
      : 35;

  const introWords = countWords(
    `${sermon.saturday.introductionHook} ${sermon.saturday.introductionNeedAndBridge}`,
  );
  const conclusionWords = countWords(
    `${sermon.saturday.conclusionSummary} ${sermon.saturday.conclusionCall}`,
  );

  const pointSections: SectionTiming[] = sermon.friday.points.map((pt, index) => {
    const proseWords = countWords(
      `${pt.manuscriptBody} ${pt.illustration} ${pt.transition}`,
    );
    const outlineWords = countWords(`${pt.title} ${pt.subpoints}`);
    const words = proseWords > 0 ? proseWords : outlineWords;
    return {
      id: pt.id,
      label: pt.title.trim() || `Punto ${index + 1}`,
      words,
      minutes: words > 0 ? Math.max(1, Math.round((words / WORDS_PER_MINUTE) * 10) / 10) : 0,
      hasManuscript: proseWords > 0,
    };
  });

  const sections: SectionTiming[] = [
    {
      id: 'intro',
      label: 'Introducción',
      words: introWords,
      minutes: introWords > 0 ? Math.max(1, Math.round((introWords / WORDS_PER_MINUTE) * 10) / 10) : 0,
      hasManuscript: introWords > 0,
    },
    ...pointSections,
    {
      id: 'conclusion',
      label: 'Conclusión',
      words: conclusionWords,
      minutes:
        conclusionWords > 0
          ? Math.max(1, Math.round((conclusionWords / WORDS_PER_MINUTE) * 10) / 10)
          : 0,
      hasManuscript: conclusionWords > 0,
    },
  ];

  const totalWords = sections.reduce((sum, s) => sum + s.words, 0);
  const totalMinutes = totalWords > 0 ? Math.max(1, Math.round(totalWords / WORDS_PER_MINUTE)) : 0;
  const deltaMinutes = totalMinutes - targetMinutes;

  let statusLabel = 'Borrador en inicio';
  let statusTone: 'ok' | 'short' | 'over' = 'short';

  if (totalWords === 0) {
    statusLabel = 'Sin texto desarrollado';
    statusTone = 'short';
  } else if (deltaMinutes > 4) {
    statusLabel = `+${deltaMinutes} min sobre la meta`;
    statusTone = 'over';
  } else if (deltaMinutes < -8) {
    statusLabel = `${Math.abs(deltaMinutes)} min por debajo`;
    statusTone = 'short';
  } else {
    statusLabel = 'Dentro del tiempo objetivo';
    statusTone = 'ok';
  }

  return {
    targetMinutes,
    totalWords,
    totalMinutes,
    deltaMinutes,
    statusLabel,
    statusTone,
    sections,
  };
}
