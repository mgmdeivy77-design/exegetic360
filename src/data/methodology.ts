import {SermonProject, StageDefinition, StageId} from '../types/sermon';

export const STAGES: StageDefinition[] = [
  {
    id: 0,
    dayLabel: '0. Preparación previa',
    focusLabel: 'Serie y libro',
    fullTitle: '0. Preparación previa',
    discipline: 'Fundamento de la serie',
    disciplineQuestion: '¿Cómo encaja este libro completo antes de estudiar cada porción?',
    objective:
      'Orientarte en el libro bíblico en su totalidad, comprender las circunstancias originales y distribuir las perícopas para toda la serie de predicaciones.',
    milestoneLabel: 'Punto kilométrico 0',
    milestoneDescription:
      'Tener una distribución de perícopas basada en la estructura general del libro, junto con un resumen de las circunstancias de los lectores originales y los motivos del autor.',
    tasks: [
      {
        code: 'P1',
        title: 'Iniciar lectura panorámica repetida',
        description:
          'Lee el libro completo varias veces de corrido para empaparte de su tono, ritmo y argumento global.',
      },
      {
        code: 'P2',
        title: 'Anotar observaciones y preguntas iniciales',
        description:
          'Registra dudas, temas recurrentes, tensiones y primeras impresiones que surjan durante la lectura panorámica.',
      },
      {
        code: 'P3',
        title: 'Juntar y organizar los recursos necesarios',
        description:
          'Reúne tus comentarios exegéticos, traducciones bíblicas, diccionarios y carpetas de notas para la serie.',
      },
      {
        code: 'P4',
        title: 'Investigar y resumir información introductoria',
        description:
          'Sintetiza autor, fecha, destinatarios, trasfondo histórico, género literario y propósito del libro en bloques reutilizables.',
      },
      {
        code: 'P5',
        title: 'Trazar las líneas maestras del libro',
        description:
          'Elabora un mapa o meta-bosquejo del argumento general del libro que sirva de brújula durante toda la serie.',
      },
      {
        code: 'P6',
        title: 'Distribuir las perícopas para la serie',
        description:
          'Divide el libro en porciones lógicas según su estructura natural y asígnales fechas de predicación.',
      },
    ],
  },
  {
    id: 1,
    dayLabel: '1. Lunes',
    focusLabel: 'Contexto',
    fullTitle: '1. Lunes — Contexto',
    discipline: 'Exégesis',
    disciplineQuestion: '¿Qué significaba el texto en su contexto original?',
    objective:
      'Situar el pasaje específico dentro de su contexto histórico y literario para no aislarlo del argumento del autor.',
    milestoneLabel: 'Punto kilométrico 1',
    milestoneDescription:
      'Redactar párrafos claros que expliquen la aportación de la perícopa al argumento del libro y su relación con el texto circundante.',
    tasks: [
      {
        code: 'L1',
        title: 'Describir el contexto inmediato',
        description:
          'Examina qué pasaje precede inmediatamente a tu perícopa y qué sigue después, trazando la transición entre ellos.',
      },
      {
        code: 'L2',
        title: 'Leer la porción y anotar observaciones',
        description:
          'Lee el pasaje repetidas veces en distintas traducciones, observando verbos, conectores, contrastes y preguntas.',
      },
      {
        code: 'L3',
        title: 'Determinar la aportación al contexto y argumento',
        description:
          'Define por qué el autor incluyó este pasaje aquí y cómo avanza la línea de pensamiento general del libro.',
      },
      {
        code: 'L4',
        title: 'Investigar cuestiones contextuales',
        description:
          'Aclara referencias históricas, geográficas, culturales o citas del Antiguo Testamento presentes en el texto.',
      },
    ],
  },
  {
    id: 2,
    dayLabel: '2. Martes',
    focusLabel: 'Estructura',
    fullTitle: '2. Martes — Estructura',
    discipline: 'Exégesis',
    disciplineQuestion: '¿Qué significaba el texto en su contexto original?',
    objective:
      'Descubrir la manera en la que el autor bíblico organiza su pensamiento y articular los bloques principales del pasaje.',
    milestoneLabel: 'Punto kilométrico 2',
    milestoneDescription:
      'Comprender las implicaciones del género literario, elaborar un diagrama estructural del pasaje y resumir sus bloques de pensamiento.',
    tasks: [
      {
        code: 'M1',
        title: 'Determinar las implicaciones de los géneros',
        description:
          'Identifica el género o subgénero (epístola, himno, narrativa, parábola, poesía) y cómo condiciona la lectura.',
      },
      {
        code: 'M2',
        title: 'Descubrir relaciones literarias, retóricas y sintácticas',
        description:
          'Observa conectores lógicos (por tanto, porque, pero, para que), paralelismos, quiasmos y cláusulas principales.',
      },
      {
        code: 'M3',
        title: 'Desarrollar un diagrama estructural',
        description:
          'Desglosa visualmente las cláusulas y divisiones del texto para revelar la arquitectura interna del pasaje.',
      },
      {
        code: 'M4',
        title: 'Resumir los bloques de pensamiento',
        description:
          'Formula con tus propias palabras la idea de cada bloque estructural, formando así el bosquejo exegético.',
      },
    ],
  },
  {
    id: 3,
    dayLabel: '3. Miércoles',
    focusLabel: 'Contenido',
    fullTitle: '3. Miércoles — Contenido',
    discipline: 'Exégesis',
    disciplineQuestion: '¿Qué significaba el texto en su contexto original?',
    objective:
      'Analizar el contenido léxico y teológico de los términos decisivos y destilar la Idea Exegética principal del pasaje.',
    milestoneLabel: 'Punto kilométrico 3',
    milestoneDescription:
      'Haber redactado la idea exegética en base a tus conclusiones sobre el pasaje, junto con definiciones contextuales didácticas de las palabras importantes.',
    tasks: [
      {
        code: 'X1',
        title: 'Determinar la aportación semántica contextual de palabras clave',
        description:
          'Estudia qué significan los términos clave en este contexto concreto (evitando falacias etimológicas).',
      },
      {
        code: 'X2',
        title: 'Redactar descripciones didácticas',
        description:
          'Traduce tus hallazgos léxicos en explicaciones claras, instructivas y accesibles para la congregación.',
      },
      {
        code: 'X3',
        title: 'Pulir decisiones exegéticas con comentarios',
        description:
          'Contrasta tus conclusiones propias con la mejor erudición y comentarios exegéticos confiables.',
      },
      {
        code: 'X4',
        title: 'Redactar la idea exegética',
        description:
          'Sintetiza el pensamiento global del autor original en una oración precisa con sujeto y complemento.',
      },
    ],
  },
  {
    id: 4,
    dayLabel: '4. Jueves',
    focusLabel: 'Significado',
    fullTitle: '4. Jueves — Significado',
    discipline: 'Hermenéutica',
    disciplineQuestion: '¿Qué significa el texto para nosotros hoy?',
    objective:
      'Tender el puente hermenéutico entre el mensaje original y la audiencia contemporánea mediante explicación, comprobación y aplicación.',
    milestoneLabel: 'Punto kilométrico 4',
    milestoneDescription:
      'Tener escrita una interpretación y una aplicación clara, fiel y relevante para cada punto principal del bosquejo exegético.',
    tasks: [
      {
        code: 'J1',
        title: 'Identificar los puntos a interpretar y aplicar',
        description:
          'Toma las afirmaciones explícitas e implícitas de cada bloque del bosquejo exegético que deben ser comunicadas hoy.',
      },
      {
        code: 'J2',
        title: 'Aplicar las tres preguntas de desarrollo',
        description:
          'Evalúa cada punto: 1) Explicar (¿qué requiere aclaración?), 2) Probar (¿qué requiere demostración?), 3) Aplicar (¿cómo impacta la vida?).',
      },
      {
        code: 'J3',
        title: 'Profundizar en la aplicación',
        description:
          'Examina los puntos bajo la óptica del Evangelio, distintos ámbitos de la vida y matices culturales actuales.',
      },
      {
        code: 'J4',
        title: 'Resumir la interpretación aplicada',
        description:
          'Redacta en una o dos oraciones por punto cómo Dios habla hoy a la iglesia a través de esa verdad.',
      },
    ],
  },
  {
    id: 5,
    dayLabel: '5. Viernes',
    focusLabel: 'Bosquejo',
    fullTitle: '5. Viernes — Bosquejo',
    discipline: 'Homilética',
    disciplineQuestion: '¿Cómo he de estructurar y presentar el mensaje?',
    objective:
      'Convertir la idea exegética en una idea homilética memorable, fijar el propósito del sermón y diseñar una trama cautivadora.',
    milestoneLabel: 'Punto kilométrico 5',
    milestoneDescription:
      'Tener redactados la idea homilética principal y el propósito del sermón, junto con el borrador desarrollado del bosquejo homilético.',
    tasks: [
      {
        code: 'V1',
        title: 'Redactar la idea homilética principal',
        description:
          'Reformula la idea exegética en un lenguaje contemporáneo, directo y memorable, manteniendo sujeto y complemento.',
      },
      {
        code: 'V2',
        title: 'Determinar el propósito del sermón',
        description:
          'Define qué transformación espiritual o respuesta concreta esperas en los oyentes como resultado del mensaje.',
      },
      {
        code: 'V3',
        title: 'Convertir el bosquejo exegético en trama homilética',
        description:
          'Ordena los puntos principales de forma lógica, progresiva y fiel al texto, preservando su tensión original.',
      },
      {
        code: 'V4',
        title: 'Agregar detalle al bosquejo',
        description:
          'Añade subpuntos claros, apoyo bíblico y notas de desarrollo para que cada división sostenga la idea central.',
      },
    ],
  },
  {
    id: 6,
    dayLabel: '6. Sábado',
    focusLabel: 'Manuscrito',
    fullTitle: '6. Sábado — Manuscrito',
    discipline: 'Homilética',
    disciplineQuestion: '¿Cómo he de estructurar y presentar el mensaje?',
    objective:
      'Redactar, ilustrar y pulir el mensaje completo para descansar con serenidad antes del domingo.',
    milestoneLabel: 'Punto kilométrico 6',
    milestoneDescription:
      'Haber completado el bosquejo o manuscrito íntegro listo para predicar, incluyendo introducción, conclusión, transiciones e ilustraciones.',
    tasks: [
      {
        code: 'S1',
        title: 'Redactar la introducción y la conclusión',
        description:
          'Construye una introducción que despierte la necesidad real y conduzca al texto, y una conclusión que llame a responder.',
      },
      {
        code: 'S2',
        title: 'Rellenar los puntos del bosquejo',
        description:
          'Desarrolla cada punto con párrafos claros, lenguaje oral natural y fidelidad constante al texto bíblico.',
      },
      {
        code: 'S3',
        title: 'Completar las transiciones y las ilustraciones',
        description:
          'Conecta suavemente cada sección e incorpora ilustraciones que arrojen luz sobre la verdad del pasaje.',
      },
      {
        code: 'S4',
        title: 'Revisar y perfeccionar el manuscrito',
        description:
          'Recorta lo superfluo, simplifica frases largas y verifica la coherencia con la idea homilética.',
      },
    ],
  },
  {
    id: 7,
    dayLabel: '7. Domingo',
    focusLabel: 'Sermón',
    fullTitle: '7. Domingo — Sermón',
    discipline: 'Predicación',
    disciplineQuestion: '¡Predicar el mensaje con toda la autoridad natural del texto bíblico!',
    objective:
      'Presentar el mensaje ante la congregación con fluidez, naturalidad, convicción pastoral y dependencia del Espíritu.',
    milestoneLabel: 'Punto kilométrico 7',
    milestoneDescription:
      'Llegar al púlpito enteramente preparado, descansado y con la intensidad y soltura idóneas para exponer la Palabra.',
    tasks: [
      {
        code: 'D1',
        title: 'Alistar el bosquejo o manuscrito para el púlpito',
        description:
          'Prepara la versión limpia y legible que llevarás al púlpito, con marcas claras de lectura y énfasis.',
      },
      {
        code: 'D2',
        title: 'Ensayar para conseguir fluidez y naturalidad',
        description:
          'Repasa el flujo de ideas en voz alta para internalizar las transiciones, el ritmo y el tiempo disponible.',
      },
      {
        code: 'D3',
        title: 'Orar el manuscrito',
        description:
          'Convierte cada punto del sermón en oración por tu propio corazón y por las necesidades reales de la congregación.',
      },
    ],
  },
];

export function isStageComplete(sermon: SermonProject, stageId: StageId): boolean {
  const stage = STAGES.find((s) => s.id === stageId);
  if (!stage) return false;
  const allTasksDone = stage.tasks.every((t) => Boolean(sermon.completedTasks[t.code]));
  const milestoneDone = Boolean(sermon.reachedMilestones[stageId]);
  return allTasksDone && milestoneDone;
}

export function getMissingStageRequirements(
  sermon: SermonProject,
  stageId: StageId,
): {remainingTasks: number; missingMilestone: boolean} {
  const stage = STAGES.find((s) => s.id === stageId);
  if (!stage) return {remainingTasks: 0, missingMilestone: false};
  const remainingTasks = stage.tasks.filter((t) => !sermon.completedTasks[t.code]).length;
  const missingMilestone = !sermon.reachedMilestones[stageId];
  return {remainingTasks, missingMilestone};
}

export function getMaxUnlockedStage(sermon: SermonProject): StageId {
  for (const stage of STAGES) {
    if (!isStageComplete(sermon, stage.id)) {
      return stage.id;
    }
  }
  return 7;
}

export const LITERARY_GENRES = [
  'Epístola / Discurso parenético',
  'Himno cristológico / Poesía litúrgica',
  'Narrativa histórica (Evangelios / Hechos)',
  'Narrativa del Antiguo Testamento',
  'Parábola',
  'Discurso profético / Oráculo',
  'Literatura sapiencial / Proverbios',
  'Salmo / Poesía hebrea',
  'Literatura apocalíptica',
];

export const PLOT_TYPES = [
  'Deductiva (Idea central seguida de sus implicaciones)',
  'Inductiva (Tensión progresiva hacia la revelación central)',
  'Exposición versículo por versículo (Flujo secuencial del pasaje)',
  'Contraste / Problema y Solución del Evangelio',
  'Narrativa (Escena, conflicto, clímax y resolución)',
];

export function createEmptySermon(partial?: Partial<SermonProject>): SermonProject {
  const id = partial?.id || `sermon-${Date.now()}`;
  return {
    id,
    title: partial?.title || 'Nuevo sermón expositivo',
    seriesName: partial?.seriesName || 'Serie expositiva',
    biblicalBook: partial?.biblicalBook || '',
    passage: partial?.passage || '',
    passageText: partial?.passageText || '',
    passageHighlights: Array.isArray(partial?.passageHighlights)
      ? partial.passageHighlights
      : [],
    targetDate: partial?.targetDate || new Date().toISOString().slice(0, 10),
    updatedAt: partial?.updatedAt || new Date().toISOString(),
    completedTasks: {},
    reachedMilestones: {
      0: false,
      1: false,
      2: false,
      3: false,
      4: false,
      5: false,
      6: false,
      7: false,
    },
    prep: {
      panoramicReadings: 0,
      observationsAndQuestions: '',
      resourcesList: '',
      authorAndDate: '',
      recipientsAndCircumstances: '',
      bookPurposeAndTheology: '',
      masterLines: '',
      pericopes: [],
    },
    monday: {
      precedingContext: '',
      followingContext: '',
      repeatedReadingsCount: 0,
      readingObservations: '',
      contributionToArgument: '',
      contextualQuestions: '',
    },
    tuesday: {
      literaryGenre: LITERARY_GENRES[0],
      genreImplications: '',
      literaryRelations: '',
      blocks: [
        {
          id: `blk-${Date.now()}-1`,
          verses: '',
          clause: '',
          relation: '',
          summary: '',
        },
      ],
    },
    wednesday: {
      keyWords: [],
      commentaryNotes: '',
      exegeticalSubject: '',
      exegeticalComplement: '',
      exegeticalIdea: '',
    },
    thursday: {
      points: [],
      culturalAndTheologicalNotes: '',
    },
    friday: {
      homileticSubject: '',
      homileticComplement: '',
      homileticIdea: '',
      sermonPurpose: '',
      plotType: PLOT_TYPES[0],
      points: [
        {
          id: `hp-${Date.now()}-1`,
          title: '',
          subpoints: '',
          supportingVerses: '',
          manuscriptBody: '',
          transition: '',
          illustration: '',
        },
      ],
    },
    saturday: {
      introductionHook: '',
      introductionNeedAndBridge: '',
      conclusionSummary: '',
      conclusionCall: '',
      revisionNotes: '',
    },
    sunday: {
      pulpitNotesFormat: 'bosquejo',
      rehearsalCount: 0,
      targetDurationMinutes: 35,
      prayerAndPastoralBurden: '',
      postSermonReflection: '',
    },
    ...partial,
  };
}

export function normalizeSermon(item: Partial<SermonProject>): SermonProject {
  const base = createEmptySermon({
    id: item.id,
    title: item.title,
    seriesName: item.seriesName,
    biblicalBook: item.biblicalBook,
    passage: item.passage,
    passageText: item.passageText,
    passageHighlights: Array.isArray(item.passageHighlights)
      ? item.passageHighlights
      : [],
    targetDate: item.targetDate,
    updatedAt: item.updatedAt,
  });
  return {
    ...base,
    ...item,
    passageHighlights: Array.isArray(item.passageHighlights)
      ? item.passageHighlights
      : [],
    completedTasks: {...base.completedTasks, ...(item.completedTasks || {})},
    reachedMilestones: {...base.reachedMilestones, ...(item.reachedMilestones || {})},
    prep: {...base.prep, ...(item.prep || {})},
    monday: {...base.monday, ...(item.monday || {})},
    tuesday: {...base.tuesday, ...(item.tuesday || {})},
    wednesday: {...base.wednesday, ...(item.wednesday || {})},
    thursday: {...base.thursday, ...(item.thursday || {})},
    friday: {...base.friday, ...(item.friday || {})},
    saturday: {...base.saturday, ...(item.saturday || {})},
    sunday: {
      ...base.sunday,
      ...(item.sunday || {}),
      targetDurationMinutes:
        typeof item.sunday?.targetDurationMinutes === 'number' &&
        item.sunday.targetDurationMinutes >= 10 &&
        item.sunday.targetDurationMinutes <= 120
          ? item.sunday.targetDurationMinutes
          : 35,
    },
  };
}

export const INITIAL_SAMPLE_SERMON: SermonProject = {
  id: 'sample-filipenses-2-1-11',
  title: 'La mente de Cristo en la iglesia',
  seriesName: 'Gozosos en el Evangelio: Filipenses',
  biblicalBook: 'Filipenses',
  passage: 'Filipenses 2:1-11',
  passageText:
    '1 Por tanto, si hay alguna consolación en Cristo, si algún consuelo de amor, si alguna comunión del Espíritu, si algún afecto entrañable, si alguna misericordia, 2 completad mi gozo, sintiendo lo mismo, teniendo el mismo amor, unánimes, sintiendo una misma cosa. 3 Nada hagáis por contienda o por vanagloria; antes bien con humildad, estimando cada uno a los demás como superiores a él mismo; 4 no mirando cada uno por lo suyo propio, sino cada cual también por lo de los otros. 5 Haya, pues, en vosotros este sentir que hubo también en Cristo Jesús, 6 el cual, siendo en forma de Dios, no estimó el ser igual a Dios como cosa a que aferrarse, 7 sino que se despojó a sí mismo, tomando forma de siervo, hecho semejante a los hombres; 8 y estando en la condición de hombre, se humilló a sí mismo, haciéndose obediente hasta la muerte, y muerte de cruz. 9 Por lo cual Dios también le exaltó hasta lo sumo, y le dio un nombre que es sobre todo nombre, 10 para que en el nombre de Jesús se doble toda rodilla de los que están en los cielos, y en la tierra, y debajo de la tierra; 11 y toda lengua confiese que Jesucristo es el Señor, para gloria de Dios Padre.',
  passageHighlights: [
    {
      id: 'hl-sample-1',
      start: 2,
      end: 11,
      text: 'Por tanto',
      category: 'conector',
      note: 'Enlaza los imperativos de 2:1-4 con la ciudadanía digna de 1:27-30.',
    },
    {
      id: 'hl-sample-2',
      start: 164,
      end: 181,
      text: 'completad mi gozo',
      category: 'verbo',
      note: 'Imperativo principal de la primera sección.',
    },
    {
      id: 'hl-sample-3',
      start: 481,
      end: 516,
      text: 'Haya, pues, en vosotros este sentir',
      category: 'bloque',
      note: 'Inicio del himno cristológico (vv. 5-11).',
    },
    {
      id: 'hl-sample-4',
      start: 854,
      end: 865,
      text: 'Por lo cual',
      category: 'conector',
      note: 'Giro divino hacia la exaltación de Cristo (vv. 9-11).',
    },
  ],
  targetDate: '2026-12-06',
  updatedAt: '2026-12-03T09:00:00.000Z',
  completedTasks: {
    P1: true,
    P2: true,
    P3: true,
    P4: true,
    P5: true,
    P6: true,
    L1: true,
    L2: true,
    L3: true,
    L4: true,
    M1: true,
    M2: true,
    M3: true,
    M4: true,
    X1: true,
    X2: true,
    X3: true,
    X4: true,
    J1: true,
    J2: true,
    J3: false,
    J4: true,
    V1: true,
    V2: true,
    V3: true,
    V4: false,
    S1: true,
    S2: false,
    S3: false,
    S4: false,
    D1: false,
    D2: false,
    D3: false,
  },
  reachedMilestones: {
    0: true,
    1: true,
    2: true,
    3: true,
    4: false,
    5: false,
    6: false,
    7: false,
  },
  prep: {
    panoramicReadings: 4,
    observationsAndQuestions:
      'Repetición constante de "gozo/regocijarse", "sentir/mente" (phroneo) y "Evangelio". El contraste entre la ambición egoísta y la humildad de Cristo vertebra toda la carta.',
    resourcesList:
      'Comentario Exegético-Práctico (CEPNT), G. Fee (Filipenses NICNT), P. O’Brien (NIGTC), Biblia de Estudio LBLA y NVI.',
    authorAndDate:
      'Apóstol Pablo (con Timoteo), escrita desde prisión (probablemente en Roma, c. 60-62 d.C.).',
    recipientsAndCircumstances:
      'Iglesia en Filipos (colonia romana orgullosa de su ciudadanía y estatus). Enfrentaban oposición externa y brotes internos de rivalidad (Evodia y Síntique, 4:2).',
    bookPurposeAndTheology:
      'Fomentar la comunión en el Evangelio, la unidad nacida de la humildad y una ciudadanía digna del reino de Cristo en medio del sufrimiento.',
    masterLines:
      'I. Saludo y acción de gracias por la comunión en el Evangelio (1:1-11)\nII. La situación de Pablo y el avance del Evangelio (1:12-26)\nIII. Exhortación a vivir dignamente del Evangelio (1:27–2:18)\nIV. Ejemplos de servicio: Timoteo y Epafrodito (2:19-30)\nV. Advertencia contra la confianza en la carne y meta en Cristo (3:1–4:1)\nVI. Exhortaciones finales y gratitud por la ofrenda (4:2-23)',
    pericopes: [
      {
        id: 'per-1',
        order: 1,
        passage: 'Filipenses 1:1-11',
        title: 'Comunión y oración por el amor que abunda',
        targetDate: '2026-11-22',
        theme: 'Gratitud por la obra que Dios comenzó',
      },
      {
        id: 'per-2',
        order: 2,
        passage: 'Filipenses 1:12-26',
        title: 'Vivir es Cristo, morir es ganancia',
        targetDate: '2026-11-29',
        theme: 'El Evangelio avanza aun en cadenas',
      },
      {
        id: 'per-3',
        order: 3,
        passage: 'Filipenses 2:1-11',
        title: 'La mente de Cristo en la iglesia',
        targetDate: '2026-12-06',
        theme: 'Unidad mediante la humillación voluntaria de Cristo',
        linkedSermonId: 'sample-filipenses-2-1-11',
      },
      {
        id: 'per-4',
        order: 4,
        passage: 'Filipenses 2:12-18',
        title: 'Resplandeciendo como luminares en el mundo',
        targetDate: '2026-12-13',
        theme: 'Obediencia sin murmuraciones en un mundo torcido',
      },
    ],
  },
  monday: {
    precedingContext:
      'En 1:27-30, Pablo exhorta a los filipenses a comportarse como ciudadanos dignos del Evangelio ("firmes en un mismo espíritu, combatiendo unánimes"), aun sufriendo oposición externa.',
    followingContext:
      'En 2:12-18 ("Por tanto, amados míos..."), Pablo aplica la obediencia de Cristo a la responsabilidad diaria de la iglesia: ocuparse en su salvación sin murmuraciones ni contiendas.',
    repeatedReadingsCount: 5,
    readingObservations:
      'El pasaje abre con cuatro cláusulas condicionales de realidad ("si hay...", es decir, "ya que existe...") ancladas en la experiencia trinitaria (Cristo, amor, Espíritu). El imperativo central es "completad mi gozo" mediante un mismo sentir (v. 2), seguido por el contraste negativo/positivo (vv. 3-4) y el himno cristológico como fundamento y modelo (vv. 5-11).',
    contributionToArgument:
      'La unidad ante la oposición externa (1:27-30) solo es posible si se erradica la vanagloria interna (2:1-4), y la única fuente capaz de producir esa humildad es contemplar la auto-humillación y exaltación de Cristo (2:5-11).',
    contextualQuestions:
      'Filipos valoraba profundamente el honor público (cursus honorum romano). Invertir la pirámide de honor colocando al esclavo crucificado como Señor supremo chocaba frontalmente con la cultura cívica de la colonia.',
  },
  tuesday: {
    literaryGenre: 'Epístola / Discurso parenético',
    genreImplications:
      'Combina exhortación apostólica directa (vv. 1-5) con un himno o confesión poética temprana (vv. 6-11). Los imperativos nunca flotan en moralismo: siempre brotan del indicativo previo de la gracia en Cristo.',
    literaryRelations:
      'v. 1 ("Por tanto, si...") enlaza con 1:27-30; vv. 2-4 desarrollan el contenido del gozo de Pablo con participios modales ("sintiendo", "estimando", "mirando"); v. 5 introduce el modelo ("Haya, pues, en vosotros..."); vv. 6-8 descienden en tres peldaños (Dios -> siervo -> muerte de cruz); v. 9 ("Por lo cual") marca el giro divino hacia la exaltación universal (vv. 9-11).',
    blocks: [
      {
        id: 'blk-1',
        verses: 'vv. 1-2',
        clause: 'Si hay consolación en Cristo... completad mi gozo sintiendo lo mismo',
        relation: 'Fundamento experiencial -> Imperativo de unidad',
        summary: 'La realidad compartida en Cristo y el Espíritu demanda unidad afectiva y mental en la iglesia.',
      },
      {
        id: 'blk-2',
        verses: 'vv. 3-4',
        clause: 'Nada por vanagloria; con humildad, mirando por lo de los otros',
        relation: 'Contraste negativo / positivo que define la unidad',
        summary: 'La unidad se concreta al renunciar al egoísmo y valorar activamente el bien del hermano.',
      },
      {
        id: 'blk-3',
        verses: 'vv. 5-8',
        clause: 'Haya en vosotros este sentir... se despojó y se humilló hasta la cruz',
        relation: 'Imperativo puente + Descenso voluntario de Cristo',
        summary: 'Cristo renunció a aferrarse a sus privilegios divinos para hacerse siervo obediente hasta la cruz.',
      },
      {
        id: 'blk-4',
        verses: 'vv. 9-11',
        clause: 'Por lo cual Dios le exaltó hasta lo sumo... Jesucristo es el Señor',
        relation: 'Consecuencia divina ("Por lo cual") y propósito final',
        summary: 'El Padre vindicó la obediencia del Hijo dándole el nombre supremo para gloria del Padre.',
      },
    ],
  },
  wednesday: {
    keyWords: [
      {
        id: 'kw-1',
        term: 'Sentir / Mente (φρονέω - phroneō)',
        reference: 'vv. 2, 5',
        contextualSense:
          'No es mera opinión intelectual, sino una disposición integral del corazón, la voluntad y la perspectiva práctica.',
        didacticDescription:
          'Es la brújula interior que gobierna nuestras prioridades: pensar y reaccionar según los valores de Cristo, no los del ego.',
      },
      {
        id: 'kw-2',
        term: 'Humildad (ταπεινοφροσύνη - tapeinophrosynē)',
        reference: 'v. 3',
        contextualSense:
          'En el mundo grecorromano era un término despectivo (bajeza servil); Pablo lo redime como sobria estima de otros por encima de uno mismo.',
        didacticDescription:
          'No significa pensar menos de uno mismo ni despreciarse, sino dejar de ponerse en el centro para cuidar el valor y el bien del otro.',
      },
      {
        id: 'kw-3',
        term: 'Se despojó a sí mismo (ἐκένωσεν - ekenōsen)',
        reference: 'v. 7',
        contextualSense:
          'Cristo no dejó de ser Dios ("siendo en forma de Dios"), sino que renunció a usar su estatus en beneficio propio, añadiendo naturaleza de siervo.',
        didacticDescription:
          'Cristo no vació su divinidad, sino sus privilegios: eligió servirnos cuando tenía todo el derecho de ser servido.',
      },
    ],
    commentaryNotes:
      'Fee destaca que en v. 6 "cosa a que aferrarse" (harpagmos) significa no usar la igualdad con Dios para provecho egoísta, sino para entregarse. O’Brien subraya que vv. 10-11 citan Isaías 45:23 aplicando el nombre de YHWH a Jesús.',
    exegeticalSubject: 'El apóstol Pablo exhorta a los creyentes de Filipos a vivir en unidad humilde',
    exegeticalComplement:
      'adoptando la misma disposición voluntaria de servicio y entrega que Cristo demostró en su encarnación, muerte de cruz y subsecuente exaltación por el Padre.',
    exegeticalIdea:
      'Pablo exhorta a los creyentes de Filipos a cultivar una unidad humilde y desinteresada adoptando la misma disposición de siervo que Cristo mostró al descender hasta la cruz y ser exaltado por el Padre.',
  },
  thursday: {
    points: [
      {
        id: 'hp-j-1',
        exegeticalPoint: 'La unidad nace de lo que ya compartimos en Cristo (vv. 1-2)',
        explain: 'Aclarar que Pablo no pide unidad como requisito para ser amados, sino como respuesta a la consolación que ya existe en Cristo y el Espíritu.',
        prove: 'Cuando olvidamos nuestra riqueza espiritual en Cristo, competimos por validación humana dentro de la iglesia.',
        apply: 'Antes de corregir a un hermano difícil esta semana, recuerda en oración que ambos comparten la misma comunión del Espíritu.',
        deepening: 'Evitar el moralismo: el Evangelio da primero el recurso (v. 1) antes de exigir la actitud (v. 2).',
        appliedSummary: 'La unidad cristiana no es un acuerdo político entre afines, sino el fruto visible de haber recibido juntos la gracia de Cristo.',
      },
      {
        id: 'hp-j-2',
        exegeticalPoint: 'La humildad renuncia a la vanagloria y mira por el bien del otro (vv. 3-4)',
        explain: 'Distinguir la humildad bíblica (poner los intereses del otro en primer plano) de la falsa modestia o la pasividad.',
        prove: 'En la familia, el trabajo y los ministerios locales, las divisiones casi siempre brotan de defender nuestro prestigio o comodidad.',
        apply: 'Identifica una conversación o servicio donde sueles buscar reconocimiento y cede deliberadamente el mérito o escucha primero.',
        deepening: 'Contraste directo con la cultura actual de autopromoción constante.',
        appliedSummary: 'El amor cristiano sustituye la competencia por el prestigio con una atención concreta al bienestar de los demás.',
      },
      {
        id: 'hp-j-3',
        exegeticalPoint: 'Cristo descendió hasta la cruz y Dios lo exaltó como Señor (vv. 5-11)',
        explain: 'Explicar el arco completo: encarnación, cruz y vindicación divina (el camino hacia arriba en el Reino pasa por el servicio).',
        prove: 'Solo al ver que Jesús descendió por nosotros cuando éramos indignos pierde poder nuestro miedo a perder estatus.',
        apply: 'Descansa tu identidad en que ya perteneces al Señor exaltado; así podrás servir sin temor a ser aprovechado.',
        deepening: 'Cristo es primero nuestro Salvador (v. 8-9) y por ello nuestro modelo (v. 5).',
        appliedSummary: 'Contemplar la cruz y el señorío de Cristo libera al creyente para servir sin miedo, sabiendo que el Padre cuida la honra de quienes le obedecen.',
      },
    ],
    culturalAndTheologicalNotes:
      'Cuidar el equilibrio teológico: predicar a Cristo como Salvador que descendió por nosotros antes de presentarlo como ejemplo moral que imitar.',
  },
  friday: {
    homileticSubject: 'La iglesia alcanza verdadera unidad cuando adopta la mente humilde de Cristo,',
    homileticComplement:
      'sirviendo voluntariamente a los demás en la seguridad de que el Señor exaltado cuida nuestra vida.',
    homileticIdea:
      'La iglesia alcanza verdadera unidad cuando adopta la mente humilde de Cristo, sirviendo a los demás con libertad porque Cristo ya venció en la cruz.',
    sermonPurpose:
      'Que la congregación abandone actitudes de competencia o indiferencia y practique un servicio concreto y humilde inspirado en la entrega de Cristo.',
    plotType: 'Deductiva (Idea central seguida de sus implicaciones)',
    points: [
      {
        id: 'hp-1',
        title: '1. La raíz de la unidad: lo que ya somos en Cristo (vv. 1-2)',
        subpoints:
          '- El "si" de realidad: consolación, amor, comunión del Espíritu.\n- La unidad no se fabrica con simpatía humana, fluye de la gracia compartida.',
        supportingVerses: 'Filipenses 2:1-2; Efesios 4:1-6',
        manuscriptBody:
          'Es revelador que Pablo no comienza con un regaño, sino con cuatro realidades que todo creyente ya experimenta en Cristo. Antes de pedirnos que caminemos juntos, nos recuerda que ya respiramos el mismo aire espiritual...',
        transition:
          'Si esta gracia es nuestra raíz común, ¿cómo se nota en la práctica cuando nos reunimos o discrepamos? Pablo responde en los versículos 3 y 4.',
        illustration:
          'Una orquesta no afina cada instrumento comparándose con el de al lado, sino todos escuchando el mismo diapasón; Cristo es ese tono común.',
      },
      {
        id: 'hp-2',
        title: '2. El camino de la humildad: soltar el ego para mirar al otro (vv. 3-4)',
        subpoints:
          '- Lo que estorba: contienda y vanagloria.\n- Lo que edifica: estimar al hermano y velar por sus intereses.',
        supportingVerses: 'Filipenses 2:3-4; Romanos 12:10',
        manuscriptBody: '',
        transition: '',
        illustration: '',
      },
      {
        id: 'hp-3',
        title: '3. El poder del ejemplo: el descenso y la gloria de Cristo (vv. 5-11)',
        subpoints:
          '- De la gloria eterna a la obediencia de la cruz (vv. 5-8).\n- La vindicación del Padre y la confesión universal de su Señorío (vv. 9-11).',
        supportingVerses: 'Filipenses 2:5-11; Isaías 45:23',
        manuscriptBody: '',
        transition: '',
        illustration: '',
      },
    ],
  },
  saturday: {
    introductionHook:
      'Pocas cosas desgastan más el alma que vivir pendiente de quién recibe el crédito, quién tiene la razón o quién ocupa el mejor lugar. Vivimos en una cultura que mide el valor por visibilidad y estatus.',
    introductionNeedAndBridge:
      'Ese mismo espíritu de rivalidad amenazaba con fracturar a una iglesia ejemplar como la de Filipos. En Filipenses 2:1-11, Pablo no aplica un parche superficial; lleva a la iglesia al corazón mismo del Evangelio para mostrarnos cómo la mente de Cristo transforma nuestras relaciones.',
    conclusionSummary:
      'La unidad de la iglesia no nace de exigir más esfuerzo, sino de recordar lo que tenemos en Cristo, soltar la vanagloria y contemplar al Hijo que se hizo siervo por nosotros.',
    conclusionCall:
      'Esta semana, ¿a quién puedes servir en silencio sin esperar reconocimiento? Que toda nuestra vida confiese hoy, con gozo y humildad, que Jesucristo es el Señor.',
    revisionNotes:
      'Verificar que el tono pastoral en el punto 2 no suene acusatorio sino lleno de esperanza en el Evangelio.',
  },
  sunday: {
    pulpitNotesFormat: 'bosquejo',
    rehearsalCount: 1,
    targetDurationMinutes: 35,
    prayerAndPastoralBurden:
      'Señor, quebranta primero mi propia vanagloria al predicar este pasaje. Da consuelo real a quienes llegan cansados de competir y restaura relaciones heridas en nuestra congregación.',
    postSermonReflection: '',
  },
};
