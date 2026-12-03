export type ThemeId = 'papel' | 'sepia' | 'oliva' | 'tinta';

export interface ThemeDefinition {
  id: ThemeId;
  name: string;
  description: string;
  isDark: boolean;
  metaThemeColor: string;
  swatchCanvas: string;
  swatchAccent: string;
}

export const THEMES: ThemeDefinition[] = [
  {
    id: 'papel',
    name: 'Papel',
    description: 'Editorial clásico con tinta índigo',
    isDark: false,
    metaThemeColor: '#FAF9F6',
    swatchCanvas: '#FAF9F6',
    swatchAccent: '#1E3A5F',
  },
  {
    id: 'sepia',
    name: 'Pergamino',
    description: 'Cálido de lectura prolongada',
    isDark: false,
    metaThemeColor: '#F4EFE6',
    swatchCanvas: '#F4EFE6',
    swatchAccent: '#7C3E1D',
  },
  {
    id: 'oliva',
    name: 'Olivo',
    description: 'Alabastro sereno con acento bosque',
    isDark: false,
    metaThemeColor: '#F5F7F5',
    swatchCanvas: '#F5F7F5',
    swatchAccent: '#1B4332',
  },
  {
    id: 'tinta',
    name: 'Nocturno',
    description: 'Pizarra oscura para estudio de noche',
    isDark: true,
    metaThemeColor: '#111315',
    swatchCanvas: '#111315',
    swatchAccent: '#38BDF8',
  },
];
