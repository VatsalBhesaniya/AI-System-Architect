"use client";

import React from "react";
import { useRouter } from "next/navigation";

interface StageHeaderProps {
  title: string;
  description: string;
  backLabel?: string;
  backPath?: string;
  disabled?: boolean;
}

export const StageHeader: React.FC<StageHeaderProps> = ({
  title,
  description,
  backLabel,
  backPath,
  disabled = false,
}) => {
  const router = useRouter();

  return (
    <header className="flex items-start justify-between gap-4">
      <div className="space-y-1">
        <h1 className="text-xl font-bold text-gray-100">{title}</h1>
        <p className="text-sm text-gray-400">{description}</p>
      </div>

      {/* Right side: stacked buttons */}
      <div className="flex flex-col items-end gap-2 shrink-0">
        {/* Dashboard button - always present */}
        <button
          type="button"
          className="rounded-md border border-blue-500 px-4 py-2 text-xs font-semibold text-blue-300 hover:bg-blue-500/10 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent whitespace-nowrap"
          onClick={() => router.push("/")}
          disabled={disabled}
        >
          Dashboard
        </button>

        {/* Back to previous stage - only if backLabel and backPath provided */}
        {backLabel && backPath && (
          <button
            type="button"
            className="rounded-md border border-red-500 px-4 py-2 text-xs font-semibold text-red-300 hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent whitespace-nowrap"
            onClick={() => router.push(backPath)}
            disabled={disabled}
          >
            ← {backLabel}
          </button>
        )}
      </div>
    </header>
  );
};
