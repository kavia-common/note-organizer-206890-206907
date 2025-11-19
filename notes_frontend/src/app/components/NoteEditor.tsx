"use client";
import React, { useEffect, useRef } from "react";
import { Note } from "../notesTypes";

type NoteEditorProps = {
  note: Note | null;
  loading: boolean;
  onSave: (note: Note) => void;
  onTitleChange: (title: string) => void;
  onContentChange: (content: string) => void;
};

export default function NoteEditor({
  note,
  loading,
  onSave,
  onTitleChange,
  onContentChange,
}: NoteEditorProps) {
  const titleRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (titleRef.current) titleRef.current.blur();
  }, [note?.id]);

  if (loading) {
    return <EditorSkeleton />;
  }

  if (!note) {
    return (
      <section className="h-full w-full flex flex-col items-center justify-center text-gray-400">
        <div className="text-[4rem]">📝</div>
        <h2 className="text-2xl mt-2 font-light">No note selected</h2>
        <div className="text-md mt-2">Pick or create a note in the sidebar.</div>
      </section>
    );
  }

  function handleSave() {
    if (!note) return;
    onSave({
      id: note.id,
      title: note.title,
      content: note.content,
      createdAt: note.createdAt,
      updatedAt: new Date().toISOString(),
    });
  }

  function handleTitleChange(e: React.ChangeEvent<HTMLInputElement>) {
    onTitleChange(e.target.value);
  }

  function handleContentChange(e: React.ChangeEvent<HTMLTextAreaElement>) {
    onContentChange(e.target.value);
  }

  return (
    <form
      className="flex flex-col h-full w-full px-8 py-10 transition-colors duration-200 bg-white rounded-lg shadow-lg overflow-auto"
      onSubmit={(e) => {
        e.preventDefault();
        handleSave();
      }}
      aria-label="Note editor"
    >
      <input
        ref={titleRef}
        className="text-2xl md:text-3xl font-semibold text-blue-700 mb-3 bg-transparent border-b border-blue-200 focus:ring-2 focus:ring-blue-400 px-2 py-1 rounded-lg focus:outline-none transition"
        placeholder="Note title"
        value={note.title}
        onChange={handleTitleChange}
        aria-label="Note title"
        name="title"
        tabIndex={0}
        autoFocus
      />
      <textarea
        className="flex-1 resize-none mt-4 px-3 py-2 border border-blue-100 bg-blue-50/60 rounded-lg shadow-inner text-gray-900 font-mono text-base focus:outline-none focus:ring-2 focus:ring-blue-200 transition"
        placeholder="Write your note here..."
        value={note.content}
        onChange={handleContentChange}
        aria-label="Note content"
        name="content"
        rows={15}
        tabIndex={0}
        spellCheck={true}
      />
      <div className="flex gap-3 mt-5 items-center">
        <button
          type="submit"
          className="px-5 py-2 rounded-lg bg-amber-500 text-white font-bold shadow hover:bg-amber-600 focus:ring-2 focus:ring-amber-400 transition"
          aria-label="Save note"
        >
          Save
        </button>
        <span className="ml-2 text-xs text-gray-400">
          Last edited:{" "}
          {note.updatedAt
            ? new Date(note.updatedAt).toLocaleString()
            : "–"}
        </span>
      </div>
    </form>
  );
}

function EditorSkeleton() {
  return (
    <div className="h-full w-full flex flex-col gap-4 px-8 py-8 animate-pulse">
      <div className="h-10 w-1/4 rounded bg-blue-100 my-3"></div>
      <div className="flex-1 rounded-lg bg-blue-50/80"></div>
      <div className="h-8 w-28 rounded bg-amber-100 mt-4"></div>
    </div>
  );
}
