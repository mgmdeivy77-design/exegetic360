import {useState} from 'react';
import {Check, Copy, Download, Loader2, Presentation, Printer} from 'lucide-react';
import {SermonProject} from '../types/sermon';
import {exportSermonToPptx} from '../utils/exportPptx';

interface DocumentViewProps {
  sermon: SermonProject;
}

function buildMarkdown(sermon: SermonProject, includeExegesis: boolean): string {
  const lines: string[] = [];
  lines.push(`# ${sermon.title}`);
  lines.push(
    `**Pasaje:** ${sermon.passage || '—'} | **Serie:** ${sermon.seriesName || '—'} | **Fecha:** ${sermon.targetDate}`,
  );
  lines.push('');

  if (sermon.passageText.trim()) {
    lines.push('## Texto Bíblico');
    lines.push(sermon.passageText.trim());
    lines.push('');
  }

  if (includeExegesis) {
    lines.push('---');
    lines.push('## Parte I · Estudio Exegético y Hermenéutico (Lun–Jue)');
    lines.push('');
    lines.push('### 1. Contexto (Lunes)');
    if (sermon.monday.precedingContext) lines.push(`- **Precedente:** ${sermon.monday.precedingContext}`);
    if (sermon.monday.followingContext) lines.push(`- **Posterior:** ${sermon.monday.followingContext}`);
    if (sermon.monday.contributionToArgument)
      lines.push(`- **Aportación al argumento del libro:** ${sermon.monday.contributionToArgument}`);
    if (sermon.monday.contextualQuestions)
      lines.push(`- **Cuestiones contextuales e históricas:** ${sermon.monday.contextualQuestions}`);
    lines.push('');

    lines.push('### 2. Estructura (Martes)');
    lines.push(`- **Género:** ${sermon.tuesday.literaryGenre}`);
    if (sermon.tuesday.literaryRelations) lines.push(`- **Relaciones:** ${sermon.tuesday.literaryRelations}`);
    sermon.tuesday.blocks.forEach((b, i) => {
      lines.push(`  ${i + 1}. **${b.verses || 'Bloque'}**: ${b.summary}`);
    });
    lines.push('');

    lines.push('### 3. Contenido e Idea Exegética (Miércoles)');
    if (sermon.wednesday.exegeticalIdea) {
      lines.push(`> **Idea Exegética:** ${sermon.wednesday.exegeticalIdea}`);
    }
    sermon.wednesday.keyWords.forEach((kw) => {
      lines.push(`- **${kw.term}** (${kw.reference}): ${kw.didacticDescription || kw.contextualSense}`);
    });
    if (sermon.wednesday.commentaryNotes) {
      lines.push(`- **Comentarios consultados:** ${sermon.wednesday.commentaryNotes}`);
    }
    lines.push('');

    lines.push('### 4. Significado y Puente Hermenéutico (Jueves)');
    sermon.thursday.points.forEach((pt, i) => {
      lines.push(`- **Punto ${i + 1}:** ${pt.exegeticalPoint}`);
      if (pt.appliedSummary) lines.push(`  - *Interpretación aplicada:* ${pt.appliedSummary}`);
    });
    if (sermon.thursday.culturalAndTheologicalNotes) {
      lines.push(`- **Óptica teológica y cultural:** ${sermon.thursday.culturalAndTheologicalNotes}`);
    }
    lines.push('');
  }

  lines.push('---');
  lines.push('## Parte II · Bosquejo Homilético y Manuscrito (Vie–Dom)');
  lines.push('');
  if (sermon.friday.homileticIdea) {
    lines.push(`**Idea Homilética:** ${sermon.friday.homileticIdea}`);
  }
  if (sermon.friday.sermonPurpose) {
    lines.push(`**Propósito:** ${sermon.friday.sermonPurpose}`);
  }
  lines.push('');

  if (sermon.saturday.introductionHook || sermon.saturday.introductionNeedAndBridge) {
    lines.push('### Introducción');
    if (sermon.saturday.introductionHook) lines.push(sermon.saturday.introductionHook);
    if (sermon.saturday.introductionNeedAndBridge) lines.push(sermon.saturday.introductionNeedAndBridge);
    lines.push('');
  }

  sermon.friday.points.forEach((pt, idx) => {
    lines.push(`### ${pt.title || `Punto ${idx + 1}`}`);
    if (pt.supportingVerses) lines.push(`*Apoyo bíblico:* ${pt.supportingVerses}`);
    if (pt.subpoints) lines.push(pt.subpoints);
    if (pt.manuscriptBody) {
      lines.push('');
      lines.push(pt.manuscriptBody);
    }
    if (pt.illustration) {
      lines.push('');
      lines.push(`*Ilustración:* ${pt.illustration}`);
    }
    if (pt.transition) {
      lines.push('');
      lines.push(`*Transición:* ${pt.transition}`);
    }
    lines.push('');
  });

  if (sermon.saturday.conclusionSummary || sermon.saturday.conclusionCall) {
    lines.push('### Conclusión');
    if (sermon.saturday.conclusionSummary) lines.push(sermon.saturday.conclusionSummary);
    if (sermon.saturday.conclusionCall) lines.push(sermon.saturday.conclusionCall);
    lines.push('');
  }

  return lines.join('\n');
}

export function DocumentView({sermon}: DocumentViewProps) {
  const [scope, setScope] = useState<'sermon' | 'complete'>('sermon');
  const [copied, setCopied] = useState(false);
  const [exportingPptx, setExportingPptx] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);

  const handleCopyMarkdown = async () => {
    const md = buildMarkdown(sermon, scope === 'complete');
    try {
      await navigator.clipboard.writeText(md);
    } catch {
      const temp = document.createElement('textarea');
      temp.value = md;
      temp.setAttribute('readonly', '');
      temp.style.position = 'fixed';
      temp.style.opacity = '0';
      document.body.appendChild(temp);
      temp.select();
      document.execCommand('copy');
      document.body.removeChild(temp);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadMarkdown = () => {
    const md = buildMarkdown(sermon, scope === 'complete');
    const blob = new Blob([md], {type: 'text/markdown;charset=utf-8'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const slug = (sermon.passage || sermon.title || 'sermon')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-');
    a.download = `${slug}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportPptx = async () => {
    setExportError(null);
    setExportingPptx(true);
    try {
      await exportSermonToPptx(sermon, scope === 'complete');
    } catch {
      setExportError('No se pudo generar la presentación PowerPoint (.pptx). Inténtalo de nuevo.');
    } finally {
      setExportingPptx(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-[960px] px-4 sm:px-6 py-6 sm:py-8 pb-[calc(5.5rem+env(safe-area-inset-bottom))] md:pb-12 space-y-6 sm:space-y-8">
      {/* Toolbar */}
      <div className="no-print flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[var(--border-hairline)] pb-5">
        <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[var(--bg-subtle)] self-start">
          <button
            type="button"
            onClick={() => setScope('sermon')}
            className={`min-h-[38px] px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
              scope === 'sermon'
                ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                : 'text-[var(--text-muted)]'
            }`}
          >
            Bosquejo y Manuscrito
          </button>
          <button
            type="button"
            onClick={() => setScope('complete')}
            className={`min-h-[38px] px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
              scope === 'complete'
                ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                : 'text-[var(--text-muted)]'
            }`}
          >
            Estudio Completo (0–7)
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleCopyMarkdown}
            className="inline-flex items-center gap-1.5 min-h-[42px] px-3.5 py-2 text-xs font-medium rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] whitespace-nowrap"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-[var(--success)]" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
            {copied ? 'Copiado' : 'Copiar Markdown'}
          </button>
          <button
            type="button"
            onClick={handleDownloadMarkdown}
            className="inline-flex items-center gap-1.5 min-h-[42px] px-3.5 py-2 text-xs font-medium rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" />
            Descargar .md
          </button>
          <button
            type="button"
            disabled={exportingPptx}
            onClick={handleExportPptx}
            className="inline-flex items-center gap-1.5 min-h-[42px] px-3.5 py-2 text-xs font-medium rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] disabled:opacity-60 whitespace-nowrap"
          >
            {exportingPptx ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Presentation className="h-3.5 w-3.5" />
            )}
            {exportingPptx ? 'Generando .pptx...' : 'PowerPoint (.pptx)'}
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 text-xs font-semibold rounded-xl bg-[var(--accent)] text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)] whitespace-nowrap"
          >
            <Printer className="h-3.5 w-3.5" />
            Imprimir / PDF
          </button>
        </div>
      </div>

      {exportError && (
        <div className="no-print rounded-xl border border-red-400/50 bg-red-500/10 px-4 py-2.5 text-xs text-red-600 dark:text-red-300">
          {exportError}
        </div>
      )}

      {/* Compiled Editorial Document */}
      <article className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 sm:p-10 space-y-8">
        <header className="border-b border-[var(--border-hairline)] pb-6 space-y-2">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]">
            <span className="font-mono-tabular font-semibold text-[var(--accent)]">
              {sermon.passage || 'Pasaje sin definir'}
            </span>
            <span aria-hidden="true">·</span>
            <span>{sermon.seriesName || 'Serie expositiva'}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-tabular">{sermon.targetDate}</span>
          </div>
          <h1 className="font-display text-2xl sm:text-4xl font-semibold tracking-tight text-[var(--text-primary)] text-balance">
            {sermon.title}
          </h1>
          {sermon.friday.homileticIdea && (
            <p className="pt-2 text-base font-medium leading-relaxed text-[var(--text-secondary)]">
              {sermon.friday.homileticIdea}
            </p>
          )}
          {sermon.friday.sermonPurpose && (
            <p className="text-sm text-[var(--text-muted)]">
              Propósito: {sermon.friday.sermonPurpose}
            </p>
          )}
        </header>

        {sermon.passageText.trim() && (
          <section className="space-y-2">
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">
              Texto bíblico ({sermon.passage})
            </h2>
            <p className="text-sm leading-relaxed text-[var(--text-secondary)] whitespace-pre-line">
              {sermon.passageText}
            </p>
          </section>
        )}

        {scope === 'complete' && (
          <section className="border-t border-[var(--border-hairline)] pt-8 space-y-6">
            <h2 className="font-display text-2xl font-semibold text-[var(--text-primary)]">
              Síntesis Exegética y Hermenéutica (Lunes a Jueves)
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
              <div className="space-y-1.5">
                <h3 className="font-semibold text-[var(--text-primary)]">
                  1. Contexto (Lunes)
                </h3>
                <p className="text-[var(--text-secondary)] leading-relaxed">
                  {sermon.monday.contributionToArgument || 'Sin notas de aportación al argumento.'}
                </p>
              </div>
              <div className="space-y-1.5">
                <h3 className="font-semibold text-[var(--text-primary)]">
                  2. Estructura y Género (Martes)
                </h3>
                <p className="text-xs text-[var(--text-muted)]">
                  {sermon.tuesday.literaryGenre}
                </p>
                <ul className="space-y-1 text-[var(--text-secondary)]">
                  {sermon.tuesday.blocks.map((b, i) => (
                    <li key={b.id}>
                      <span className="font-mono-tabular text-xs font-medium">{b.verses || `#${i + 1}`}:</span>{' '}
                      {b.summary}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {sermon.wednesday.exegeticalIdea && (
              <div className="rounded-xl bg-[var(--bg-subtle)] p-4 space-y-1">
                <span className="text-xs font-semibold text-[var(--text-muted)]">
                  3. Idea Exegética (Miércoles)
                </span>
                <p className="text-sm font-medium text-[var(--text-primary)]">
                  {sermon.wednesday.exegeticalIdea}
                </p>
              </div>
            )}

            {sermon.thursday.points.length > 0 && (
              <div className="space-y-2">
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                  4. Puente Hermenéutico (Jueves)
                </h3>
                <div className="space-y-2 text-sm text-[var(--text-secondary)]">
                  {sermon.thursday.points.map((pt, idx) => (
                    <div key={pt.id}>
                      <span className="font-medium text-[var(--text-primary)]">{idx + 1}. {pt.exegeticalPoint}</span>
                      {pt.appliedSummary && (
                        <p className="text-[var(--text-muted)] pl-4">
                          → {pt.appliedSummary}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        )}

        {/* Homiletic body */}
        <section className="border-t border-[var(--border-hairline)] pt-8 space-y-6">
          <h2 className="font-display text-2xl font-semibold text-[var(--text-primary)]">
            Cuerpo del Sermón
          </h2>

          {(sermon.saturday.introductionHook || sermon.saturday.introductionNeedAndBridge) && (
            <div className="space-y-2">
              <h3 className="text-base font-semibold text-[var(--text-primary)]">
                Introducción
              </h3>
              {sermon.saturday.introductionHook && (
                <p className="text-[15px] leading-relaxed text-[var(--text-secondary)]">
                  {sermon.saturday.introductionHook}
                </p>
              )}
              {sermon.saturday.introductionNeedAndBridge && (
                <p className="text-[15px] leading-relaxed text-[var(--text-secondary)]">
                  {sermon.saturday.introductionNeedAndBridge}
                </p>
              )}
            </div>
          )}

          <div className="space-y-6">
            {sermon.friday.points.map((pt, idx) => (
              <div key={pt.id} className="space-y-2.5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-display text-xl font-semibold text-[var(--text-primary)]">
                    {pt.title || `Punto ${idx + 1}`}
                  </h3>
                  {pt.supportingVerses && (
                    <span className="font-mono-tabular text-xs text-[var(--accent)]">
                      {pt.supportingVerses}
                    </span>
                  )}
                </div>

                {pt.subpoints && (
                  <p className="whitespace-pre-line text-sm text-[var(--text-muted)]">
                    {pt.subpoints}
                  </p>
                )}

                {pt.manuscriptBody && (
                  <p className="whitespace-pre-line text-[15px] leading-relaxed text-[var(--text-primary)]">
                    {pt.manuscriptBody}
                  </p>
                )}

                {pt.illustration && (
                  <p className="text-sm italic text-[var(--text-secondary)]">
                    Ilustración: {pt.illustration}
                  </p>
                )}

                {pt.transition && (
                  <p className="text-sm text-[var(--accent)]">
                    Transición: {pt.transition}
                  </p>
                )}
              </div>
            ))}
          </div>

          {(sermon.saturday.conclusionSummary || sermon.saturday.conclusionCall) && (
            <div className="border-t border-[var(--border-hairline)] pt-6 space-y-2">
              <h3 className="text-base font-semibold text-[var(--text-primary)]">
                Conclusión y llamado
              </h3>
              {sermon.saturday.conclusionSummary && (
                <p className="text-[15px] leading-relaxed text-[var(--text-secondary)]">
                  {sermon.saturday.conclusionSummary}
                </p>
              )}
              {sermon.saturday.conclusionCall && (
                <p className="text-[15px] font-medium leading-relaxed text-[var(--text-primary)]">
                  {sermon.saturday.conclusionCall}
                </p>
              )}
            </div>
          )}
        </section>
      </article>
    </div>
  );
}
