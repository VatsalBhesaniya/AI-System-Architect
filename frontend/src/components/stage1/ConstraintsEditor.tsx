"use client";

import React from "react";

export interface ConstraintKV {
  id: string;
  key: string;
  value: string;
}

interface ConstraintsEditorProps {
  items: ConstraintKV[];
  onChange: (items: ConstraintKV[]) => void;
  disabled?: boolean;
}

export const ConstraintsEditor: React.FC<ConstraintsEditorProps> = ({
  items,
  onChange,
  disabled = false,
}) => {
  const handleUpdate = (
    id: string,
    field: "key" | "value",
    newVal: string
  ) => {
    onChange(
      items.map((item) =>
        item.id === id ? { ...item, [field]: newVal } : item
      )
    );
  };

  const handleAdd = () => {
    onChange([
      ...items,
      {
        id: crypto.randomUUID(),
        key: "",
        value: "",
      },
    ]);
  };

  const handleRemove = (id: string) => {
    onChange(items.filter((i) => i.id !== id));
  };

  const isIncomplete = (item: ConstraintKV): boolean => {
    const hasKey = item.key.trim() !== "";
    const hasValue = item.value.trim() !== "";
    return (hasKey && !hasValue) || (!hasKey && hasValue);
  };

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-gray-200">
        Constraints
        <span className="ml-1 text-xs font-normal text-gray-500">
          (optional)
        </span>
      </label>

      <div className="space-y-2">
        {items.map((item, index) => {
          const isFirst = index === 0;

          return (
            <div key={item.id} className="flex gap-2">
              <input
                className={`w-1/3 rounded-md border p-1 text-xs text-gray-100 placeholder:text-gray-500 focus:outline-none focus:ring-1 disabled:cursor-not-allowed disabled:opacity-40 ${
                  isIncomplete(item)
                    ? "border-amber-500 bg-amber-950/30 focus:ring-amber-500"
                    : "border-gray-600 bg-gray-900 focus:ring-blue-500"
                }`}
                placeholder={isFirst ? "stack" : "key"}
                value={item.key}
                onChange={(e) =>
                  handleUpdate(item.id, "key", e.target.value)
                }
                disabled={disabled}
              />
              <input
                className={`flex-1 rounded-md border p-1 text-xs text-gray-100 placeholder:text-gray-500 focus:outline-none focus:ring-1 disabled:cursor-not-allowed disabled:opacity-40 ${
                  isIncomplete(item)
                    ? "border-amber-500 bg-amber-950/30 focus:ring-amber-500"
                    : "border-gray-600 bg-gray-900 focus:ring-blue-500"
                }`}
                placeholder={isFirst ? "Postgres + FastAPI" : "value"}
                value={item.value}
                onChange={(e) =>
                  handleUpdate(item.id, "value", e.target.value)
                }
                disabled={disabled}
              />
              <button
                type="button"
                className="rounded-md border border-red-500 px-2 text-xs text-red-400 hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-40"
                onClick={() => handleRemove(item.id)}
                disabled={disabled}
              >
                ×
              </button>
            </div>
          );
        })}
      </div>

      <button
        type="button"
        className="mt-1 rounded-md border border-gray-500 px-3 py-1 text-xs text-gray-100 hover:bg-gray-700 disabled:cursor-not-allowed disabled:opacity-40"
        onClick={handleAdd}
        disabled={disabled}
      >
        + Add constraint
      </button>
    </div>
  );
};
