export type StageId = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;

export type Discipline =
  | 'Fundamento de la serie'
  | 'Exégesis'
  | 'Hermenéutica'
  | 'Homilética'
  | 'Predicación';

export type AppView = 'workspace' | 'series' | 'document' | 'pulpit';

export interface StageTaskDefinition {
  code: string;
  title: string;
  description: string;
}

export interface StageDefinition {
  id: StageId;
  dayLabel: string;
  focusLabel: string;
  fullTitle: string;
  discipline: Discipline;
  disciplineQuestion: string;
  objective: string;
  milestoneLabel: string;
  milestoneDescription: string;
  tasks: StageTaskDefinition[];
}

export interface SeriesPericope {
  id: string;
  order: number;
  passage: string;
  title: string;
  targetDate: string;
  theme: string;
  linkedSermonId?: string;
}

export interface StructuralBlock {
  id: string;
  verses: string;
  clause: string;
  relation: string;
  summary: string;
}

export interface KeyWordStudy {
  id: string;
  term: string;
  reference: string;
  contextualSense: string;
  didacticDescription: string;
}

export interface HermeneuticalPoint {
  id: string;
  exegeticalPoint: string;
  explain: string;
  prove: string;
  apply: string;
  deepening: string;
  appliedSummary: string;
}

export type HighlightCategory = 'verbo' | 'conector' | 'repeticion' | 'bloque';

export interface PassageHighlight {
  id: string;
  start: number;
  end: number;
  text: string;
  category: HighlightCategory;
  note: string;
}

export interface HomileticPoint {
  id: string;
  title: string;
  subpoints: string;
  supportingVerses: string;
  manuscriptBody: string;
  transition: string;
  illustration: string;
}

export interface SermonProject {
  id: string;
  title: string;
  seriesName: string;
  biblicalBook: string;
  passage: string;
  passageText: string;
  passageHighlights: PassageHighlight[];
  targetDate: string;
  updatedAt: string;
  completedTasks: Record<string, boolean>;
  reachedMilestones: Record<StageId, boolean>;

  // 0. Preparación previa
  prep: {
    panoramicReadings: number;
    observationsAndQuestions: string;
    resourcesList: string;
    authorAndDate: string;
    recipientsAndCircumstances: string;
    bookPurposeAndTheology: string;
    masterLines: string;
    pericopes: SeriesPericope[];
  };

  // 1. Lunes – Contexto
  monday: {
    precedingContext: string;
    followingContext: string;
    repeatedReadingsCount: number;
    readingObservations: string;
    contributionToArgument: string;
    contextualQuestions: string;
  };

  // 2. Martes – Estructura
  tuesday: {
    literaryGenre: string;
    genreImplications: string;
    literaryRelations: string;
    blocks: StructuralBlock[];
  };

  // 3. Miércoles – Contenido
  wednesday: {
    keyWords: KeyWordStudy[];
    commentaryNotes: string;
    exegeticalSubject: string;
    exegeticalComplement: string;
    exegeticalIdea: string;
  };

  // 4. Jueves – Significado
  thursday: {
    points: HermeneuticalPoint[];
    culturalAndTheologicalNotes: string;
  };

  // 5. Viernes – Bosquejo
  friday: {
    homileticSubject: string;
    homileticComplement: string;
    homileticIdea: string;
    sermonPurpose: string;
    plotType: string;
    points: HomileticPoint[];
  };

  // 6. Sábado – Manuscrito
  saturday: {
    introductionHook: string;
    introductionNeedAndBridge: string;
    conclusionSummary: string;
    conclusionCall: string;
    revisionNotes: string;
  };

  // 7. Domingo – Sermón
  sunday: {
    pulpitNotesFormat: 'bosquejo' | 'manuscrito';
    rehearsalCount: number;
    targetDurationMinutes: number;
    prayerAndPastoralBurden: string;
    postSermonReflection: string;
  };
}
