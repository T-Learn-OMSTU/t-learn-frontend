export type UserRole = 'user' | 'moderator' | 'admin';

export interface Vocabulary {
  id: number;
  name: string;
  wordsCount: number;
}

export interface Word {
  id: number;
  vocabularyId: number;
  word: string;
  translation: string;
  transcription: string;
  type: 'noun' | 'adjective' | 'verb' | 'pronoun' | 'adverb';
}

export type LearningCardKind = 'new' | 'review-en-ru' | 'review-ru-en';
