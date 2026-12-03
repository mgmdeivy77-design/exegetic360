import {SermonProject} from '../types/sermon';

const COLORS = {
  darkBg: '1C1917',
  darkCard: '292524',
  darkText: 'FAF9F6',
  darkMuted: 'D6D3D1',
  darkAccent: 'E07A42',
  lightBg: 'FAF9F6',
  lightCard: 'F2EFE9',
  lightBorder: 'E5DFD5',
  lightText: '1C1917',
  lightSecondary: '44403C',
  lightMuted: '78716C',
  lightAccent: 'B4532A',
};

const FONT_DISPLAY = 'Georgia';
const FONT_BODY = 'Calibri';

function splitTextIntoChunks(text: string, maxChars: number): string[] {
  const cleaned = text.trim();
  if (!cleaned) return [];
  if (cleaned.length <= maxChars) return [cleaned];

  const paragraphs = cleaned.split(/\n+/).map((p) => p.trim()).filter(Boolean);
  const chunks: string[] = [];
  let current = '';

  const pushCurrent = () => {
    if (current.trim()) {
      chunks.push(current.trim());
      current = '';
    }
  };

  for (const para of paragraphs) {
    if (para.length > maxChars) {
      pushCurrent();
      const sentences = para.split(/(?<=[.!?])\s+/);
      for (const sentence of sentences) {
        if ((current + ' ' + sentence).trim().length <= maxChars) {
          current = (current ? current + ' ' : '') + sentence;
        } else if (sentence.length > maxChars) {
          pushCurrent();
          for (let i = 0; i < sentence.length; i += maxChars) {
            chunks.push(sentence.slice(i, i + maxChars).trim());
          }
        } else {
          pushCurrent();
          current = sentence;
        }
      }
      pushCurrent();
    } else if ((current ? current + '\n\n' + para : para).length <= maxChars) {
      current = current ? `${current}\n\n${para}` : para;
    } else {
      pushCurrent();
      current = para;
    }
  }
  pushCurrent();

  return chunks;
}

function addSlideHeader(
  slide: import('pptxgenjs').default.Slide,
  kicker: string,
  title: string,
  rightBadge?: string,
) {
  slide.background = {color: COLORS.lightBg};

  slide.addShape('rect', {
    x: 0,
    y: 0,
    w: 10,
    h: 0.08,
    fill: {color: COLORS.lightAccent},
    line: {color: COLORS.lightAccent, width: 0},
  });

  slide.addText(kicker.toUpperCase(), {
    x: 0.65,
    y: 0.35,
    w: 6.2,
    h: 0.3,
    fontFace: FONT_BODY,
    fontSize: 10.5,
    bold: true,
    color: COLORS.lightAccent,
    charSpacing: 1.2,
  });

  if (rightBadge) {
    slide.addText(rightBadge, {
      x: 6.9,
      y: 0.35,
      w: 2.45,
      h: 0.3,
      fontFace: FONT_BODY,
      fontSize: 10.5,
      bold: true,
      color: COLORS.lightMuted,
      align: 'right',
    });
  }

  slide.addText(title, {
    x: 0.65,
    y: 0.68,
    w: 8.7,
    h: 0.65,
    fontFace: FONT_DISPLAY,
    fontSize: 24,
    bold: true,
    color: COLORS.lightText,
    valign: 'top',
  });

  slide.addShape('line', {
    x: 0.65,
    y: 1.38,
    w: 8.7,
    h: 0,
    line: {color: COLORS.lightBorder, width: 1},
  });
}

function addSlideFooter(
  slide: import('pptxgenjs').default.Slide,
  sermon: SermonProject,
  slideNumber: number,
  isDark = false,
) {
  const footerLabel = [sermon.passage, sermon.seriesName]
    .filter(Boolean)
    .join('  ·  ');

  slide.addText(footerLabel || sermon.title, {
    x: 0.65,
    y: 5.2,
    w: 7.5,
    h: 0.28,
    fontFace: FONT_BODY,
    fontSize: 9.5,
    color: isDark ? COLORS.darkMuted : COLORS.lightMuted,
  });

  slide.addText(String(slideNumber), {
    x: 8.5,
    y: 5.2,
    w: 0.85,
    h: 0.28,
    fontFace: FONT_BODY,
    fontSize: 9.5,
    color: isDark ? COLORS.darkMuted : COLORS.lightMuted,
    align: 'right',
  });
}

export async function exportSermonToPptx(
  sermon: SermonProject,
  includeExegesis: boolean,
): Promise<void> {
  const {default: PptxGenJS} = await import('pptxgenjs');
  const pres = new PptxGenJS();

  pres.layout = 'LAYOUT_16x9';
  pres.title = sermon.title || 'Sermón Expositivo';
  pres.subject = sermon.passage || 'Exegética — Proceso Semanal';
  pres.company = 'Exegética — Proceso Semanal';

  let slideNumber = 0;

  // 1. Portada
  {
    slideNumber += 1;
    const cover = pres.addSlide();
    cover.background = {color: COLORS.darkBg};

    cover.addShape('rect', {
      x: 0.65,
      y: 0.72,
      w: 0.9,
      h: 0.06,
      fill: {color: COLORS.darkAccent},
      line: {color: COLORS.darkAccent, width: 0},
    });

    const metaLine = [sermon.seriesName, sermon.targetDate]
      .filter(Boolean)
      .join('  ·  ');
    if (metaLine) {
      cover.addText(metaLine.toUpperCase(), {
        x: 0.65,
        y: 0.95,
        w: 8.7,
        h: 0.35,
        fontFace: FONT_BODY,
        fontSize: 11.5,
        bold: true,
        color: COLORS.darkMuted,
        charSpacing: 1.5,
      });
    }

    cover.addText(sermon.title || 'Sermón expositivo', {
      x: 0.65,
      y: 1.48,
      w: 8.7,
      h: 1.65,
      fontFace: FONT_DISPLAY,
      fontSize: 34,
      bold: true,
      color: COLORS.darkText,
      valign: 'top',
    });

    if (sermon.passage) {
      cover.addText(sermon.passage, {
        x: 0.65,
        y: 3.25,
        w: 8.7,
        h: 0.45,
        fontFace: FONT_BODY,
        fontSize: 18,
        bold: true,
        color: COLORS.darkAccent,
      });
    }

    if (sermon.friday.homileticIdea.trim()) {
      cover.addShape('rect', {
        x: 0.65,
        y: 3.85,
        w: 8.7,
        h: 1.05,
        fill: {color: COLORS.darkCard},
        line: {color: COLORS.darkAccent, width: 0.75},
      });
      cover.addText(sermon.friday.homileticIdea.trim(), {
        x: 0.85,
        y: 3.96,
        w: 8.3,
        h: 0.85,
        fontFace: FONT_BODY,
        fontSize: 13.5,
        italic: true,
        color: COLORS.darkText,
        valign: 'middle',
      });
    }

    const coverNotes = [
      sermon.biblicalBook ? `Libro: ${sermon.biblicalBook}` : '',
      sermon.friday.sermonPurpose ? `Propósito del sermón: ${sermon.friday.sermonPurpose}` : '',
    ]
      .filter(Boolean)
      .join('\n');
    if (coverNotes) cover.addNotes(coverNotes);

    addSlideFooter(cover, sermon, slideNumber, true);
  }

  // 2. Texto Bíblico
  if (sermon.passageText.trim()) {
    const passageChunks = splitTextIntoChunks(sermon.passageText, 640);
    passageChunks.forEach((chunk, index) => {
      slideNumber += 1;
      const slide = pres.addSlide();
      const suffix =
        passageChunks.length > 1 ? ` (${index + 1}/${passageChunks.length})` : '';
      addSlideHeader(
        slide,
        'Lectura bíblica',
        `${sermon.passage || 'Texto del pasaje'}${suffix}`,
        sermon.biblicalBook || undefined,
      );

      slide.addShape('rect', {
        x: 0.65,
        y: 1.62,
        w: 8.7,
        h: 3.32,
        fill: {color: COLORS.lightCard},
        line: {color: COLORS.lightBorder, width: 0.75},
      });

      slide.addText(chunk, {
        x: 0.9,
        y: 1.8,
        w: 8.2,
        h: 2.95,
        fontFace: FONT_DISPLAY,
        fontSize: 15,
        color: COLORS.lightText,
        valign: 'top',
        lineSpacingMultiple: 1.25,
      });

      addSlideFooter(slide, sermon, slideNumber);
    });
  }

  // 3. Parte I: Estudio Exegético y Hermenéutico (solo si scope === 'complete')
  if (includeExegesis) {
    // 3a. Contexto e Idea Exegética (Lun-Mié)
    const hasContextOrExegetical =
      sermon.monday.precedingContext.trim() ||
      sermon.monday.followingContext.trim() ||
      sermon.monday.contributionToArgument.trim() ||
      sermon.wednesday.exegeticalIdea.trim();

    if (hasContextOrExegetical) {
      slideNumber += 1;
      const slide = pres.addSlide();
      addSlideHeader(
        slide,
        'Parte I · Exégesis (Lunes – Miércoles)',
        'Contexto e Idea Exegética',
        sermon.tuesday.literaryGenre || undefined,
      );

      let yCursor = 1.58;
      if (sermon.wednesday.exegeticalIdea.trim()) {
        slide.addShape('rect', {
          x: 0.65,
          y: yCursor,
          w: 8.7,
          h: 1.05,
          fill: {color: COLORS.lightCard},
          line: {color: COLORS.lightAccent, width: 1},
        });
        slide.addText(
          [
            {
              text: 'IDEA EXEGÉTICA CENTRAL\n',
              options: {
                fontSize: 9.5,
                bold: true,
                color: COLORS.lightAccent,
              },
            },
            {
              text: sermon.wednesday.exegeticalIdea.trim(),
              options: {
                fontSize: 13.5,
                bold: true,
                color: COLORS.lightText,
              },
            },
          ],
          {
            x: 0.85,
            y: yCursor + 0.1,
            w: 8.3,
            h: 0.85,
            fontFace: FONT_BODY,
            valign: 'middle',
          },
        );
        yCursor += 1.22;
      }

      const contextBlocks = [
        sermon.monday.precedingContext.trim()
          ? `Contexto precedente: ${sermon.monday.precedingContext.trim()}`
          : '',
        sermon.monday.followingContext.trim()
          ? `Contexto posterior: ${sermon.monday.followingContext.trim()}`
          : '',
        sermon.monday.contributionToArgument.trim()
          ? `Aportación al argumento del libro: ${sermon.monday.contributionToArgument.trim()}`
          : '',
      ].filter(Boolean);

      if (contextBlocks.length > 0) {
        slide.addText(contextBlocks.join('\n\n'), {
          x: 0.65,
          y: yCursor,
          w: 8.7,
          h: 5.05 - yCursor,
          fontFace: FONT_BODY,
          fontSize: 12.5,
          color: COLORS.lightSecondary,
          valign: 'top',
          lineSpacingMultiple: 1.15,
        });
      }

      const extraNotes = [
        sermon.monday.contextualQuestions
          ? `Cuestiones contextuales: ${sermon.monday.contextualQuestions}`
          : '',
        sermon.wednesday.commentaryNotes
          ? `Comentarios consultados: ${sermon.wednesday.commentaryNotes}`
          : '',
      ]
        .filter(Boolean)
        .join('\n\n');
      if (extraNotes) slide.addNotes(extraNotes);

      addSlideFooter(slide, sermon, slideNumber);
    }

    // 3b. Estructura y Palabras Clave (Martes - Miércoles)
    const hasStructureOrWords =
      sermon.tuesday.blocks.some((b) => b.summary.trim() || b.verses.trim()) ||
      sermon.wednesday.keyWords.some((k) => k.term.trim());

    if (hasStructureOrWords) {
      slideNumber += 1;
      const slide = pres.addSlide();
      addSlideHeader(
        slide,
        'Parte I · Estructura y Léxico',
        'Bloques de Pensamiento y Términos Clave',
        sermon.tuesday.literaryGenre || undefined,
      );

      const leftItems = sermon.tuesday.blocks
        .filter((b) => b.summary.trim() || b.verses.trim())
        .slice(0, 6)
        .map((b, i) => `${b.verses || `Bloque ${i + 1}`}: ${b.summary.trim()}`);

      const rightItems = sermon.wednesday.keyWords
        .filter((k) => k.term.trim())
        .slice(0, 6)
        .map(
          (k) =>
            `${k.term}${k.reference ? ` (${k.reference})` : ''}: ${
              k.didacticDescription || k.contextualSense || ''
            }`.trim(),
        );

      slide.addText('BLOQUES DE ESTRUCTURA', {
        x: 0.65,
        y: 1.56,
        w: 4.15,
        h: 0.28,
        fontFace: FONT_BODY,
        fontSize: 10,
        bold: true,
        color: COLORS.lightAccent,
      });
      slide.addText(leftItems.join('\n\n') || 'Sin bloques registrados.', {
        x: 0.65,
        y: 1.88,
        w: 4.15,
        h: 3.1,
        fontFace: FONT_BODY,
        fontSize: 12,
        color: COLORS.lightSecondary,
        valign: 'top',
      });

      slide.addShape('line', {
        x: 5.0,
        y: 1.6,
        w: 0,
        h: 3.3,
        line: {color: COLORS.lightBorder, width: 1},
      });

      slide.addText('PALABRAS CLAVE', {
        x: 5.2,
        y: 1.56,
        w: 4.15,
        h: 0.28,
        fontFace: FONT_BODY,
        fontSize: 10,
        bold: true,
        color: COLORS.lightAccent,
      });
      slide.addText(rightItems.join('\n\n') || 'Sin términos clave registrados.', {
        x: 5.2,
        y: 1.88,
        w: 4.15,
        h: 3.1,
        fontFace: FONT_BODY,
        fontSize: 12,
        color: COLORS.lightSecondary,
        valign: 'top',
      });

      if (sermon.tuesday.literaryRelations.trim()) {
        slide.addNotes(`Relaciones literarias:\n${sermon.tuesday.literaryRelations}`);
      }

      addSlideFooter(slide, sermon, slideNumber);
    }

    // 3c. Puente Hermenéutico (Jueves)
    if (sermon.thursday.points.length > 0) {
      slideNumber += 1;
      const slide = pres.addSlide();
      addSlideHeader(
        slide,
        'Parte I · Hermenéutica (Jueves)',
        'Puente Hermenéutico: Explicar, Probar y Aplicar',
      );

      const bridgeLines = sermon.thursday.points
        .slice(0, 5)
        .map((pt, i) => {
          const head = `${i + 1}. ${pt.exegeticalPoint || 'Punto exegético'}`;
          const applied = pt.appliedSummary ? `\n   → ${pt.appliedSummary}` : '';
          return `${head}${applied}`;
        })
        .join('\n\n');

      slide.addText(bridgeLines, {
        x: 0.65,
        y: 1.58,
        w: 8.7,
        h: 3.4,
        fontFace: FONT_BODY,
        fontSize: 13,
        color: COLORS.lightText,
        valign: 'top',
        lineSpacingMultiple: 1.15,
      });

      if (sermon.thursday.culturalAndTheologicalNotes.trim()) {
        slide.addNotes(
          `Óptica teológica y cultural:\n${sermon.thursday.culturalAndTheologicalNotes}`,
        );
      }

      addSlideFooter(slide, sermon, slideNumber);
    }
  }

  // 4. Introducción
  if (
    sermon.saturday.introductionHook.trim() ||
    sermon.saturday.introductionNeedAndBridge.trim()
  ) {
    slideNumber += 1;
    const slide = pres.addSlide();
    addSlideHeader(slide, 'Apertura del sermón', 'Introducción');

    let yCursor = 1.62;
    if (sermon.saturday.introductionHook.trim()) {
      slide.addShape('rect', {
        x: 0.65,
        y: yCursor,
        w: 8.7,
        h: 1.45,
        fill: {color: COLORS.lightCard},
        line: {color: COLORS.lightBorder, width: 0.75},
      });
      slide.addText(sermon.saturday.introductionHook.trim().slice(0, 420), {
        x: 0.85,
        y: yCursor + 0.14,
        w: 8.3,
        h: 1.18,
        fontFace: FONT_DISPLAY,
        fontSize: 15,
        color: COLORS.lightText,
        valign: 'middle',
      });
      yCursor += 1.65;
    }

    if (sermon.saturday.introductionNeedAndBridge.trim()) {
      slide.addText(sermon.saturday.introductionNeedAndBridge.trim().slice(0, 450), {
        x: 0.65,
        y: yCursor,
        w: 8.7,
        h: 5.0 - yCursor,
        fontFace: FONT_BODY,
        fontSize: 14,
        color: COLORS.lightSecondary,
        valign: 'top',
        lineSpacingMultiple: 1.2,
      });
    }

    const introNotes = [
      sermon.saturday.introductionHook,
      sermon.saturday.introductionNeedAndBridge,
    ]
      .filter(Boolean)
      .join('\n\n');
    if (introNotes) slide.addNotes(introNotes);

    addSlideFooter(slide, sermon, slideNumber);
  }

  // 5. Bosquejo General / Idea Homilética
  if (sermon.friday.homileticIdea.trim() || sermon.friday.points.length > 0) {
    slideNumber += 1;
    const slide = pres.addSlide();
    addSlideHeader(
      slide,
      'Visión panorámica',
      'Idea Central y Bosquejo del Sermón',
      sermon.passage || undefined,
    );

    let yCursor = 1.56;
    if (sermon.friday.homileticIdea.trim()) {
      slide.addShape('rect', {
        x: 0.65,
        y: yCursor,
        w: 8.7,
        h: 1.0,
        fill: {color: COLORS.lightCard},
        line: {color: COLORS.lightAccent, width: 1},
      });
      slide.addText(sermon.friday.homileticIdea.trim(), {
        x: 0.85,
        y: yCursor + 0.1,
        w: 8.3,
        h: 0.8,
        fontFace: FONT_DISPLAY,
        fontSize: 14.5,
        bold: true,
        color: COLORS.lightText,
        valign: 'middle',
      });
      yCursor += 1.2;
    }

    if (sermon.friday.points.length > 0) {
      const listText = sermon.friday.points
        .map(
          (pt, idx) =>
            `${idx + 1}. ${pt.title || `Punto ${idx + 1}`}${
              pt.supportingVerses ? `  (${pt.supportingVerses})` : ''
            }`,
        )
        .join('\n');

      slide.addText(listText, {
        x: 0.75,
        y: yCursor,
        w: 8.5,
        h: 5.0 - yCursor,
        fontFace: FONT_BODY,
        fontSize: 15.5,
        bold: true,
        color: COLORS.lightSecondary,
        valign: 'top',
        lineSpacingMultiple: 1.35,
      });
    }

    if (sermon.friday.sermonPurpose.trim()) {
      slide.addNotes(`Propósito del sermón:\n${sermon.friday.sermonPurpose}`);
    }

    addSlideFooter(slide, sermon, slideNumber);
  }

  // 6. Cada punto del sermón
  sermon.friday.points.forEach((pt, idx) => {
    const pointTitle = pt.title.trim() || `Punto ${idx + 1}`;
    const bodySource =
      pt.subpoints.trim() ||
      (includeExegesis && pt.manuscriptBody.trim() ? pt.manuscriptBody.trim() : '') ||
      pt.manuscriptBody.trim();

    const chunks = bodySource ? splitTextIntoChunks(bodySource, 520) : [''];

    chunks.forEach((chunk, chunkIdx) => {
      slideNumber += 1;
      const slide = pres.addSlide();
      const suffix = chunks.length > 1 ? ` (${chunkIdx + 1}/${chunks.length})` : '';

      addSlideHeader(
        slide,
        `Punto ${idx + 1} de ${sermon.friday.points.length}`,
        `${pointTitle}${suffix}`,
        pt.supportingVerses || undefined,
      );

      const hasIllustrationOnThisSlide =
        chunkIdx === chunks.length - 1 && Boolean(pt.illustration.trim());

      const bodyHeight = hasIllustrationOnThisSlide ? 2.15 : 3.35;

      if (chunk) {
        slide.addText(chunk, {
          x: 0.65,
          y: 1.6,
          w: 8.7,
          h: bodyHeight,
          fontFace: FONT_BODY,
          fontSize: 16,
          color: COLORS.lightText,
          valign: 'top',
          lineSpacingMultiple: 1.28,
        });
      } else {
        slide.addText(
          pt.supportingVerses
            ? `Lectura base: ${pt.supportingVerses}`
            : 'Desarrollo expositivo del punto.',
          {
            x: 0.65,
            y: 1.7,
            w: 8.7,
            h: 1.5,
            fontFace: FONT_BODY,
            fontSize: 16,
            italic: true,
            color: COLORS.lightMuted,
          },
        );
      }

      if (hasIllustrationOnThisSlide) {
        slide.addShape('rect', {
          x: 0.65,
          y: 3.92,
          w: 8.7,
          h: 1.05,
          fill: {color: COLORS.lightCard},
          line: {color: COLORS.lightBorder, width: 0.75},
        });
        slide.addText(`Ilustración: ${pt.illustration.trim().slice(0, 260)}`, {
          x: 0.85,
          y: 4.02,
          w: 8.3,
          h: 0.85,
          fontFace: FONT_BODY,
          fontSize: 12.5,
          italic: true,
          color: COLORS.lightSecondary,
          valign: 'middle',
        });
      }

      const speakerNotes = [
        pt.subpoints ? `Subpuntos:\n${pt.subpoints}` : '',
        pt.manuscriptBody ? `Manuscrito:\n${pt.manuscriptBody}` : '',
        pt.illustration ? `Ilustración:\n${pt.illustration}` : '',
        pt.transition ? `Transición:\n${pt.transition}` : '',
      ]
        .filter(Boolean)
        .join('\n\n');

      if (speakerNotes) slide.addNotes(speakerNotes);

      addSlideFooter(slide, sermon, slideNumber);
    });
  });

  // 7. Conclusión y Llamado
  if (
    sermon.saturday.conclusionSummary.trim() ||
    sermon.saturday.conclusionCall.trim()
  ) {
    slideNumber += 1;
    const slide = pres.addSlide();
    slide.background = {color: COLORS.darkBg};

    slide.addShape('rect', {
      x: 0.65,
      y: 0.55,
      w: 0.9,
      h: 0.06,
      fill: {color: COLORS.darkAccent},
      line: {color: COLORS.darkAccent, width: 0},
    });

    slide.addText('CONCLUSIÓN Y LLAMADO', {
      x: 0.65,
      y: 0.75,
      w: 8.7,
      h: 0.35,
      fontFace: FONT_BODY,
      fontSize: 11.5,
      bold: true,
      color: COLORS.darkAccent,
      charSpacing: 1.4,
    });

    if (sermon.saturday.conclusionSummary.trim()) {
      slide.addText(sermon.saturday.conclusionSummary.trim().slice(0, 420), {
        x: 0.65,
        y: 1.25,
        w: 8.7,
        h: 1.75,
        fontFace: FONT_BODY,
        fontSize: 15,
        color: COLORS.darkMuted,
        valign: 'top',
        lineSpacingMultiple: 1.25,
      });
    }

    if (sermon.saturday.conclusionCall.trim()) {
      slide.addShape('rect', {
        x: 0.65,
        y: 3.22,
        w: 8.7,
        h: 1.55,
        fill: {color: COLORS.darkCard},
        line: {color: COLORS.darkAccent, width: 1},
      });
      slide.addText(sermon.saturday.conclusionCall.trim().slice(0, 360), {
        x: 0.85,
        y: 3.35,
        w: 8.3,
        h: 1.3,
        fontFace: FONT_DISPLAY,
        fontSize: 17,
        bold: true,
        color: COLORS.darkText,
        valign: 'middle',
      });
    }

    const conclusionNotes = [
      sermon.saturday.conclusionSummary,
      sermon.saturday.conclusionCall,
    ]
      .filter(Boolean)
      .join('\n\n');
    if (conclusionNotes) slide.addNotes(conclusionNotes);

    addSlideFooter(slide, sermon, slideNumber, true);
  }

  const slug = (sermon.passage || sermon.title || 'sermon')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

  const fileName = `${slug || 'sermon'}.pptx`;
  const PPTX_MIME =
    'application/vnd.openxmlformats-officedocument.presentationml.presentation';
  const buffer = (await pres.write({
    outputType: 'arraybuffer',
    compression: true,
  })) as ArrayBuffer;
  const blob = new Blob([buffer], {type: PPTX_MIME});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.style.display = 'none';
  a.href = url;
  a.download = fileName;
  a.type = PPTX_MIME;
  document.body.appendChild(a);
  a.click();
  window.setTimeout(() => {
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, 1500);
}
