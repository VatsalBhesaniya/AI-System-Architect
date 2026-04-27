"use client";

import React, { useEffect, useRef, useState } from "react";

interface CreateProjectModalProps {
  onConfirm: (name: string) => void;
  onCancel: () => void;
}

export const CreateProjectModal: React.FC<CreateProjectModalProps> = ({
  onConfirm,
  onCancel,
}) => {
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto-focus input when modal opens
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // Close on Escape key
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCancel();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onCancel]);

  const handleConfirm = () => {
    if (!name.trim()) {
      setError("Project name is required.");
      return;
    }
    onConfirm(name.trim());
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") handleConfirm();
    if (e.key === "Escape") onCancel();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
      onClick={(e) => {
        // Close if clicking backdrop
        if (e.target === e.currentTarget) onCancel();
      }}
    >
      {/* Modal */}
      <div className="w-full max-w-md rounded-xl border border-gray-700 bg-gray-900 p-6 shadow-2xl">
        {/* Header */}
        <div className="mb-5">
          <h2 className="text-lg font-bold text-gray-100">
            New project
          </h2>
          <p className="mt-1 text-xs text-gray-400">
            Give your system design project a name to get started.
          </p>
        </div>

        {/* Input */}
        <div className="space-y-2">
          <label className="block text-xs font-medium text-gray-300">
            Project name
          </label>
          <input
            ref={inputRef}
            type="text"
            className={`w-full rounded-md border p-2 text-sm text-gray-100 focus:outline-none focus:ring-2 ${
              error
                ? "border-red-500 bg-red-950/20 focus:ring-red-500"
                : "border-gray-600 bg-gray-800 focus:ring-blue-500"
            }`}
            placeholder='e.g. "A chess game"'
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (error) setError(null);
            }}
            onKeyDown={handleKeyDown}
            maxLength={80}
          />
          {error && (
            <p className="text-xs text-red-400">{error}</p>
          )}
          <p className="text-right text-xs text-gray-500">
            {name.length}/80
          </p>
        </div>

        {/* Actions */}
        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            className="rounded-md border border-gray-600 px-4 py-2 text-xs font-semibold text-gray-300 hover:bg-gray-800"
            onClick={onCancel}
          >
            Cancel
          </button>
          <button
            type="button"
            className="rounded-md bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-40"
            onClick={handleConfirm}
            disabled={!name.trim()}
          >
            Create project →
          </button>
        </div>
      </div>
    </div>
  );
};
