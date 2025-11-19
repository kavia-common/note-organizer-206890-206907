"use client";
import React, { useState, useEffect, useRef } from "react";
import { NoteSummary } from "../notesTypes";
import { seedDemoNotesIfEmpty } from "../notesStorage";

type SidebarProps = {
  notes: NoteSummary[];
  selectedId: string | null;
  loading: boolean;
  onSelect: (id: string) => void;
  onAdd: () => void;
  onDelete: (id: string) => void;
  onSearch: (query: string) => void;
  searchQuery: string;
};

export default function Sidebar({
  notes,
  selectedId,
  loading,
  onSelect,
  onAdd,
  onDelete,
  onSearch,
  searchQuery,
}: SidebarProps) {
  const [deleteCandidate, setDeleteCandidate] = useState<string | null>(null);
  const searchInput = useRef<HTMLInputElement>(null);

  // Keyboard navigation focus management
  useEffect(() => {
    if (searchInput.current) searchInput.current.setAttribute("tabindex", "1");
  }, []);

  // Demo note seeding
  useEffect(() => {
    seedDemoNotesIfEmpty();
  }, []);

  return (
    <aside
      className="flex flex-col h-full border-r border-blue-100 bg-gradient-to-br from-blue-500/10 to-gray-50 shadow-lg dark:shadow-none"
      style={{ minWidth: 260, maxWidth: 350 }}
      aria-label="Notes sidebar"
    >
      <div className="flex items-center justify-between p-4 gap-2 border-b border-blue-100">
        <span className="text-base font-bold text-blue-700 tracking-wide">
          Notes
        </span>
        <button
          onClick={onAdd}
          className="px-3 py-1 rounded-lg bg-blue-600 text-white font-medium shadow hover:scale-[1.03] hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-secondary transition"
          aria-label="Add new note"
        >
          + New
        </button>
      </div>
      <div className="p-3">
        <input
          ref={searchInput}
          type="search"
          placeholder="Search notes..."
          className="w-full px-3 py-2 rounded-md border border-blue-200 focus:ring-2 focus:ring-blue-400 focus:outline-none bg-white text-gray-900"
          value={searchQuery}
          onChange={(e) => onSearch(e.target.value)}
          aria-label="Search notes"
        />
      </div>
      <nav
        className="flex-1 overflow-y-auto"
        tabIndex={0}
        aria-label="Note list"
      >
        {loading ? (
          <SidebarSkeleton />
        ) : notes.length === 0 ? (
          <div className="p-8 text-center text-gray-400">
            <span>No notes found</span>
          </div>
        ) : (
          <ul className="space-y-px">
            {notes.map((note) => (
              <li key={note.id}>
                <button
                  className={`w-full flex items-center px-4 py-3 text-left rounded-md transition focus:outline-none focus:ring-2 focus:ring-blue-400 select-none ${
                    note.id === selectedId
                      ? "bg-blue-50 shadow-inner border border-blue-300"
                      : "hover:bg-blue-100"
                  }`}
                  aria-current={note.id === selectedId}
                  onClick={() => onSelect(note.id)}
                  onKeyDown={(e) => {
                    if (
                      (e.key === "Delete" || e.key === "Backspace") &&
                      !e.altKey
                    ) {
                      setDeleteCandidate(note.id);
                    }
                  }}
                  tabIndex={0}
                >
                  <div className="flex-1">
                    <div className="text-sm font-medium text-blue-900 truncate">
                      {note.title || "Untitled"}
                    </div>
                    <div className="text-xs text-gray-400">
                      {new Date(note.updatedAt).toLocaleDateString()}
                    </div>
                  </div>
                  <button
                    tabIndex={-1}
                    aria-label="Delete note"
                    className="ml-2 p-2 rounded hover:bg-red-100 hover:text-red-600 focus:outline-none text-gray-400 hover:shadow"
                    onClick={(e) => {
                      e.stopPropagation();
                      setDeleteCandidate(note.id);
                    }}
                  >
                    🗑
                  </button>
                </button>
                {deleteCandidate === note.id && (
                  <DeleteConfirm
                    onCancel={() => setDeleteCandidate(null)}
                    onConfirm={() => {
                      onDelete(note.id);
                      setDeleteCandidate(null);
                    }}
                  />
                )}
              </li>
            ))}
          </ul>
        )}
      </nav>
    </aside>
  );
}

// Delete confirmation popup
function DeleteConfirm({
  onCancel,
  onConfirm,
}: {
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <div
      className="absolute bg-white border border-red-200 shadow-lg p-4 rounded-lg z-30 mt-2 ml-8 flex flex-col"
      role="dialog"
      aria-modal="true"
    >
      <span className="mb-2 text-sm text-gray-900">
        Delete this note? This cannot be undone.
      </span>
      <div className="flex gap-3">
        <button
          onClick={onConfirm}
          className="bg-red-600 text-white py-1 px-3 rounded hover:bg-red-700 transition"
        >
          Yes, Delete
        </button>
        <button
          onClick={onCancel}
          className="bg-gray-100 text-blue-700 px-3 py-1 rounded hover:bg-gray-200 transition"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}

// Sidebar loading skeleton
function SidebarSkeleton() {
  return (
    <div className="p-4 space-y-1 animate-pulse">
      {Array(7)
        .fill(0)
        .map((_, i) => (
          <div
            className="h-7 w-full rounded bg-blue-100/60 mb-1"
            key={i}
          ></div>
        ))}
    </div>
  );
}
