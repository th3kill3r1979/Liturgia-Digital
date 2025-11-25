export type LiturgySpeaker = 'Priest' | 'Deacon' | 'Choir' | 'People' | 'Reader';

export enum LiturgyCategory {
  Entrance = 'Ritos Iniciales',
  Word = 'Liturgia de la Palabra',
  Eucharist = 'Liturgia Eucarística',
  Conclusion = 'Ritos de Conclusión'
}

export interface LiturgyPart {
  id: string;
  category: LiturgyCategory; // New field for structural grouping
  section: string; // Subsection name (e.g., "The Creed")
  speaker: LiturgySpeaker;
  ukrainian: string;
  spanish: string;
  transliteration?: string; // This will now serve as the phonetic guide
  isVariable?: boolean;
}

export interface LiturgyResponse {
  parts: LiturgyPart[];
}

export enum ViewMode {
  Dual = 'DUAL',
  Ukrainian = 'UKR',
  Spanish = 'ESP',
}

export enum ThemeSize {
  Small = 'text-sm',
  Medium = 'text-base',
  Large = 'text-lg',
  ExtraLarge = 'text-xl',
}