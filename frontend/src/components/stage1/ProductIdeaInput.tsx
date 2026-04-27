"use client";

import React from "react";

interface ProductIdeaInputProps {
  value: string;
  onChange: (val: string) => void;
  hasError?: boolean;
  disabled?: boolean;
}

export const ProductIdeaInput: React.FC<ProductIdeaInputProps> = ({
  value,
  onChange,
  hasError = false,
  disabled = false,
}) => {
  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-gray-200">
        Product idea
      </label>
      <textarea
        className={`w-full rounded-md border p-2 text-sm text-gray-100 placeholder:text-gray-500 focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:opacity-40 ${
          hasError
            ? "border-amber-500 bg-amber-950/30 focus:ring-amber-500"
            : "border-gray-600 bg-gray-900 focus:ring-blue-500"
        }`}
        rows={4}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder='A chess game where players can train their pieces to learn new moves and strategies.'
        disabled={disabled}
      />
    </div>
  );
};
