import { Note } from "./notesTypes";

/**
 * Key under which notes are stored in localStorage.
 */
const STORAGE_KEY = "notes_v1";

/** 
 * Returns array of notes, or an empty array if none.
 */
export function getNotes(): Note[] {
  if (typeof window === "undefined") return [];
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) return [];
  try {
    const parsed: Note[] = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/**
 * PUBLIC_INTERFACE
 * Adds or updates a note by id.
 */
export function saveNote(note: Note): void {
  const all = getNotes();
  const idx = all.findIndex((n) => n.id === note.id);
  if (idx >= 0) {
    all[idx] = note;
  } else {
    all.unshift(note); // Add new notes to top
  }
  setNotes(all);
}

/**
 * PUBLIC_INTERFACE
 * Deletes note by id.
 */
export function deleteNote(id: string): void {
  const all = getNotes();
  setNotes(all.filter((n) => n.id !== id));
}

/**
 * Overwrites all notes.
 */
function setNotes(notes: Note[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
}

/**
 * First-load demo note seeding.
 */
export function seedDemoNotesIfEmpty() {
  if (typeof window === "undefined") return;
  const notes = getNotes();
  if (notes.length === 0) {
    setNotes([
      {
        id: "demo-1",
        title: "Welcome to Ocean Notes",
        content:
          "This is your first note.\n\nEdit, create or delete notes. Try searching in the sidebar!\n\n— Ocean Professional Demo",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: "demo-2",
        title: "🚀 Keyboard Shortcuts",
        content:
          "- Tab: Move between sidebar and editor\n- Enter: Select note\n- Delete: Delete note",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    ]);
  }
}
