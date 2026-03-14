// Helper utilities for ¿Quién quiere ser Millonario?

export interface Question {
  id: number;
  level: number;
  lang: string;
  question: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  answer: 'a' | 'b' | 'c' | 'd';
  created_at: string;
}

export interface KnowledgeBase {
  [key: string]: string;
}

export const PRICE_TABLE = {
  level_1: 500,
  level_2: 1000,
  level_3: 2000,
  level_4: 4000,
  level_5: 8000,
};

export const getMoneyForLevel = (level: number): number => {
  const key = `level_${level}` as keyof typeof PRICE_TABLE;
  return PRICE_TABLE[key] || 16000;
};

export const formatMoney = (amount: number): string => {
  return `€ ${amount.toLocaleString('es-ES')}`;
};

export const getLanguageName = (lang: string): string => {
  const names = {
    es: 'Español',
    en: 'English',
    ca: 'Català'
  };
  return names[lang] || 'Unknown';
};

export const sanitizeInput = (input: string): string => {
  return input
    .trim()
    .substring(0, 500)
    .replace(/[<>]/g, '');
};
