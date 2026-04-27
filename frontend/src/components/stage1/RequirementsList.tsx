"use client";

import React, { useState, useEffect } from "react";
import {
  FunctionalRequirement,
  NonFunctionalRequirement,
} from "@/types/systemDesign";

interface EditableFR extends FunctionalRequirement {
  selected: boolean;
}

interface EditableNFR extends NonFunctionalRequirement {
  selected: boolean;
}

interface RequirementsListProps {
  functional: FunctionalRequirement[];
  nonFunctional: NonFunctionalRequirement[];
  selectedFunctionalIds?: string[] | null;
  selectedNonFunctionalIds?: string[] | null;
  onChange: (
    updatedFunctional: FunctionalRequirement[],
    updatedNonFunctional: NonFunctionalRequirement[],
    selectedFunctionalIds: string[],
    selectedNonFunctionalIds: string[]
  ) => void;
}

export const RequirementsList: React.FC<RequirementsListProps> = ({
  functional,
  nonFunctional,
  selectedFunctionalIds,
  selectedNonFunctionalIds,
  onChange,
}) => {
  const [frItems, setFrItems] = useState<EditableFR[]>(
    functional.map((fr) => ({
      ...fr,
      selected:
        selectedFunctionalIds === null || selectedFunctionalIds === undefined
          ? true
          : selectedFunctionalIds.includes(fr.id),
    }))
  );

  const [nfrItems, setNfrItems] = useState<EditableNFR[]>(
    nonFunctional.map((nfr) => ({
      ...nfr,
      selected:
        selectedNonFunctionalIds === null ||
        selectedNonFunctionalIds === undefined
          ? true
          : selectedNonFunctionalIds.includes(nfr.id),
    }))
  );

  useEffect(() => {
    setFrItems(
      functional.map((fr) => ({
        ...fr,
        selected:
          selectedFunctionalIds === null || selectedFunctionalIds === undefined
            ? true
            : selectedFunctionalIds.includes(fr.id),
      }))
    );
  }, [functional, selectedFunctionalIds]);

  useEffect(() => {
    setNfrItems(
      nonFunctional.map((nfr) => ({
        ...nfr,
        selected:
          selectedNonFunctionalIds === null ||
          selectedNonFunctionalIds === undefined
            ? true
            : selectedNonFunctionalIds.includes(nfr.id),
      }))
    );
  }, [nonFunctional, selectedNonFunctionalIds]);

  const syncParent = (newFr: EditableFR[], newNfr: EditableNFR[]) => {
    setFrItems(newFr);
    setNfrItems(newNfr);

    const finalFr: FunctionalRequirement[] = newFr.map(
      ({ id, description }) => ({ id, description })
    );
    const finalNfr: NonFunctionalRequirement[] = newNfr.map(
      ({ id, category, description }) => ({
        id,
        category,
        description,
      })
    );

    const selectedFrIds = newFr.filter((x) => x.selected).map((x) => x.id);
    const selectedNfrIds = newNfr.filter((x) => x.selected).map((x) => x.id);

    onChange(finalFr, finalNfr, selectedFrIds, selectedNfrIds);
  };

  const toggleAll = (type: "fr" | "nfr", value: boolean) => {
    if (type === "fr") {
      const updated = frItems.map((x) => ({ ...x, selected: value }));
      syncParent(updated, nfrItems);
    } else {
      const updated = nfrItems.map((x) => ({ ...x, selected: value }));
      syncParent(frItems, updated);
    }
  };

  const toggleOne = (type: "fr" | "nfr", id: string) => {
    if (type === "fr") {
      const updated = frItems.map((x) =>
        x.id === id ? { ...x, selected: !x.selected } : x
      );
      syncParent(updated, nfrItems);
    } else {
      const updated = nfrItems.map((x) =>
        x.id === id ? { ...x, selected: !x.selected } : x
      );
      syncParent(frItems, updated);
    }
  };

  const updateDescription = (
    type: "fr" | "nfr",
    id: string,
    newText: string
  ) => {
    if (type === "fr") {
      const updated = frItems.map((x) =>
        x.id === id ? { ...x, description: newText } : x
      );
      syncParent(updated, nfrItems);
    } else {
      const updated = nfrItems.map((x) =>
        x.id === id ? { ...x, description: newText } : x
      );
      syncParent(frItems, updated);
    }
  };

  return (
    <div className="mt-6 space-y-6">
      {/* Functional */}
      <section>
        <div className="mb-2 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-gray-100">
            Functional requirements
          </h3>
          <div className="space-x-2 text-xs">
            <button
              type="button"
              className="rounded-md border border-gray-500 px-2 py-1 text-gray-100 hover:bg-gray-700"
              onClick={() => toggleAll("fr", true)}
            >
              Select all
            </button>
            <button
              type="button"
              className="rounded-md border border-gray-500 px-2 py-1 text-gray-100 hover:bg-gray-700"
              onClick={() => toggleAll("fr", false)}
            >
              Deselect all
            </button>
          </div>
        </div>
        <div className="space-y-2">
          {frItems.map((item) => (
            <div
              key={item.id}
              className="flex items-start gap-2 rounded-md border border-gray-700 bg-gray-900 p-2"
            >
              <input
                type="checkbox"
                className="mt-1"
                checked={item.selected}
                onChange={() => toggleOne("fr", item.id)}
              />
              <div className="flex-1 space-y-1">
                <span className="text-xs font-mono text-gray-400">
                  {item.id}
                </span>
                <textarea
                  className="w-full rounded-md border border-gray-600 bg-gray-950 p-1 text-xs text-gray-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  rows={2}
                  value={item.description}
                  onChange={(e) =>
                    updateDescription("fr", item.id, e.target.value)
                  }
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Non-functional */}
      <section>
        <div className="mb-2 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-gray-100">
            Non-functional requirements
          </h3>
          <div className="space-x-2 text-xs">
            <button
              type="button"
              className="rounded-md border border-gray-500 px-2 py-1 text-gray-100 hover:bg-gray-700"
              onClick={() => toggleAll("nfr", true)}
            >
              Select all
            </button>
            <button
              type="button"
              className="rounded-md border border-gray-500 px-2 py-1 text-gray-100 hover:bg-gray-700"
              onClick={() => toggleAll("nfr", false)}
            >
              Deselect all
            </button>
          </div>
        </div>
        <div className="space-y-2">
          {nfrItems.map((item) => (
            <div
              key={item.id}
              className="flex items-start gap-2 rounded-md border border-gray-700 bg-gray-900 p-2"
            >
              <input
                type="checkbox"
                className="mt-1"
                checked={item.selected}
                onChange={() => toggleOne("nfr", item.id)}
              />
              <div className="flex-1 space-y-1">
                <span className="text-xs font-mono text-gray-400">
                  {item.id} ({item.category})
                </span>
                <textarea
                  className="w-full rounded-md border border-gray-600 bg-gray-950 p-1 text-xs text-gray-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  rows={2}
                  value={item.description}
                  onChange={(e) =>
                    updateDescription("nfr", item.id, e.target.value)
                  }
                />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};