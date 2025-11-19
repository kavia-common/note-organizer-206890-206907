"use client";
import React, { useEffect, useState, useRef } from "react";
import Sidebar from "./components/Sidebar";
import NoteEditor from "./components/NoteEditor";
import { Note } from "./notesTypes";
import {
  getNotes,
  saveNote,
  deleteNote,
  seedDemoNotesIfEmpty,
} from "./notesStorage";

/**
 * PUBLIC_INTERFACE
 * Home page: Two-pane notes layout (sidebar + note view/edit)
 */
export default function Home() {
  // State for all notes
  const [notes, setNotes] = useState<Note[]>([]);
  // Selected note id
  const [selectedId, setSelectedId] = useState<string | null>(null);
  // Local UI states
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  // Load notes (and seed demo data if first load)
  useEffect(() => {
    seedDemoNotesIfEmpty();
    // small delay to show skeleton
    setTimeout(() => {
      setNotes(getNotes());
      setLoading(false);
    }, 200);
  }, []);

  // Update notes on storage changes (other tabs)
  useEffect(() => {
    function handleStorage(e: StorageEvent) {
      if (e.key === "notes_v1") setNotes(getNotes());
    }
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  // Filter notes and sort by updatedAt desc
  const filteredNotes = notes
    .filter((n) =>
      n.title.toLowerCase().includes(search.toLowerCase()) ||
      n.content.toLowerCase().includes(search.toLowerCase())
    )
    .sort((a, b) => (b.updatedAt || "").localeCompare(a.updatedAt || ""));

  // Selected note details
  const selectedNote =
    notes.find((n) => n.id === selectedId) || filteredNotes[0] || null;

  // Update editor fields
  function handleTitleChange(title: string) {
    if (!selectedNote) return;
    setNotes((prev) =>
      prev.map((n) =>
        n.id === selectedNote.id ? { ...n, title } : n
      )
    );
  }
  function handleContentChange(content: string) {
    if (!selectedNote) return;
    setNotes((prev) =>
      prev.map((n) =>
        n.id === selectedNote.id ? { ...n, content } : n
      )
    );
  }

  // Save note to localStorage
  function handleSave(note: Note) {
    saveNote(note);
    setNotes(getNotes());
  }

  // Add new note
  function handleAdd() {
    const newNote: Note = {
      id: `note-${Math.random().toString(36).substr(2, 7)}`,
      title: "Untitled note",
      content: "",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    saveNote(newNote);
    setNotes(getNotes());
    setSelectedId(newNote.id);
  }

  // Delete note
  function handleDelete(id: string) {
    deleteNote(id);
    setNotes(getNotes());
    // If currently deleted, select next available
    if (selectedId === id) {
      const remain = notes.filter((n) => n.id !== id);
      setSelectedId(remain[0]?.id || null);
    }
  }

  // Keyboard focus/shortcut support: Tab between sidebar/editor
  const sidebarRef = useRef<HTMLDivElement>(null);
  const editorRef = useRef<HTMLDivElement>(null);

  function handleSidebarNav(e: React.KeyboardEvent) {
    if (e.key === "Tab" && !e.shiftKey) {
      // Focus editor area
      editorRef.current?.focus();
      e.preventDefault();
    }
  }

  function handleEditorNav(e: React.KeyboardEvent) {
    if (e.key === "Tab" && e.shiftKey) {
      // Focus sidebar
      sidebarRef.current?.focus();
      e.preventDefault();
    }
  }

  return (
    <main
      className="min-h-screen flex flex-col md:flex-row bg-[#f9fafb] text-[#111827] transition-colors"
      style={{ minHeight: "100vh" }}
    >
      <div
        className="relative md:w-[325px] flex-shrink-0 focus:outline-none"
        tabIndex={0}
        ref={sidebarRef}
        onKeyDown={handleSidebarNav}
        aria-label="Sidebar navigation"
        style={{
          background:
            "linear-gradient(135deg,#2563eb19 0%,#f9fafb 100%)",
        }}
      >
        <Sidebar
          notes={filteredNotes}
          selectedId={selectedNote?.id || null}
          loading={loading}
          onSelect={(id) => setSelectedId(id)}
          onAdd={handleAdd}
          onDelete={handleDelete}
          onSearch={setSearch}
          searchQuery={search}
        />
      </div>
      <div
        className="flex-1 min-w-0 focus:outline-none"
        tabIndex={0}
        ref={editorRef}
        onKeyDown={handleEditorNav}
      >
        <NoteEditor
          note={selectedNote}
          loading={loading}
          onSave={handleSave}
          onTitleChange={handleTitleChange}
          onContentChange={handleContentChange}
        />
      </div>
    </main>
  );
}
