export interface Note {
  id: string;
  title: string;
  content: string;
  createdAt: string; // ISO date string
  updatedAt: string; // ISO date string
}

export type NoteSummary = Pick<Note, 'id' | 'title' | 'updatedAt'>;
