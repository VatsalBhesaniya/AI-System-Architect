"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import { useRouter } from "next/navigation";
import { ProductIdeaInput } from "@/components/stage1/ProductIdeaInput";
import {
  ConstraintsEditor,
  ConstraintKV,
} from "@/components/stage1/ConstraintsEditor";
import { StageHeader } from "@/components/shared/StageHeader";
import { RequirementsList } from "@/components/stage1/RequirementsList";
import {
  RequirementsPack,
  FunctionalRequirement,
  NonFunctionalRequirement,
} from "@/types/systemDesign";
import { fetchRequirements } from "@/lib/apiClient";
import {
  useSystemArchitectStore,
  requirementsEqual,
  constraintsEqual,
} from "@/store/systemArchitectStore";
import { useAutoSave } from "@/hooks/useAutoSave";
import { useProjectRehydration } from "@/hooks/useProjectRehydration";

// Convert store constraints to ConstraintKV list
const buildConstraintList = (
  c: Record<string, string>
): ConstraintKV[] => {
  const entries = Object.entries(c);
  console.log("Building constraint list from store object:", c, "Entries:", entries);
  if (entries.length > 0) {
    return entries.map(([k, v]) => ({
      id: crypto.randomUUID(),
      key: k,
      value: String(v),
    }));
  }
  return [{ id: crypto.randomUUID(), key: "", value: "" }];
};

// Convert ConstraintKV list back to store format
const buildConstraintsObj = (
  list: ConstraintKV[]
): Record<string, string> => {
  const obj: Record<string, string> = {};
  list
    .filter((c) => c.key.trim() && c.value.trim())
    .forEach((c) => {
      obj[c.key.trim()] = c.value.trim();
    });
  return obj;
};

const Stage1Page: React.FC = () => {
  const router = useRouter();
  const { isReady } = useProjectRehydration();
  useAutoSave();
  
  const {
    idea,
    setIdea,
    constraints,
    setConstraints,
    requirements,
    setRequirements,
    requirementsGenerationSnapshot,
    setRequirementsGenerationSnapshot,
    selectedFunctionalIds,
    setSelectedFunctionalIds,
    selectedNonFunctionalIds,
    setSelectedNonFunctionalIds,
    _hasHydrated,
  } = useSystemArchitectStore();
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [constraintList, setConstraintList] = useState<ConstraintKV[]>(
    () => buildConstraintList(constraints)
  );

  const hasHydratedRef = useRef(false);

  useEffect(() => {
    if (!_hasHydrated) return;
    if (hasHydratedRef.current) return;
    hasHydratedRef.current = true;
    setConstraintList(buildConstraintList(constraints));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [_hasHydrated]);

  const handleConstraintChange = (items: ConstraintKV[]) => {
    setConstraintList(items);
    setConstraints(buildConstraintsObj(items));
  };

  // Validate idea and constraints
  useEffect(() => {
    if (!idea.trim()) {
      setValidationError(
        "Product idea is required. Please describe your app or product."
      );
      return;
    }

    const hasIncomplete = constraintList.some(
      (c) =>
        (c.key.trim() !== "" && c.value.trim() === "") ||
        (c.key.trim() === "" && c.value.trim() !== "")
    );

    if (hasIncomplete) {
      setValidationError(
        "Some constraints have incomplete key-value pairs. Please complete or remove them."
      );
      return;
    }

    setValidationError(null);
  }, [idea, constraintList]);

  const isRequirementsModified = useMemo(() => {
    if (requirementsGenerationSnapshot === null) return false;
    if (idea.toLowerCase() !== requirementsGenerationSnapshot.idea.toLowerCase()) return true;
    if (!constraintsEqual(constraints, requirementsGenerationSnapshot.constraints)) {
      return true;
    }
    if (!requirementsEqual(requirementsGenerationSnapshot.requirements, requirements)) {
      return true;
    }
    return false;
  }, [
    requirementsGenerationSnapshot,
    idea,
    constraints,
    requirements,
  ]);

  // Compute actual selected IDs (default to all if null)
  const actualSelectedFunctionalIds = useMemo(() => {
    if (!requirements) return [];
    if (selectedFunctionalIds === null) {
      return requirements.functional.map((fr) => fr.id);
    }
    return selectedFunctionalIds;
  }, [requirements, selectedFunctionalIds]);

  const actualSelectedNonFunctionalIds = useMemo(() => {
    if (!requirements) return [];
    if (selectedNonFunctionalIds === null) {
      return requirements.non_functional.map((nfr) => nfr.id);
    }
    return selectedNonFunctionalIds;
  }, [requirements, selectedNonFunctionalIds]);

  const hasSelections = actualSelectedFunctionalIds.length > 0 || actualSelectedNonFunctionalIds.length > 0;

  const handleGenerate = async () => {
    if (validationError) return;
    setError(null);
    setLoading(true);
    try {
      const res = await fetchRequirements({
        idea,
        constraints:
          Object.keys(constraints).length > 0
            ? constraints
            : undefined,
      });

      setRequirements(res.requirements);
      setSelectedFunctionalIds(null);
      setSelectedNonFunctionalIds(null);

      setRequirementsGenerationSnapshot({
        idea: idea,
        constraints: constraints,
        requirements: res.requirements,
      });
    } catch (e: any) {
      setError(e.message || "Failed to generate requirements");
    } finally {
      setLoading(false);
    }
  };

  const handleRequirementsChange = (
    updatedFr: FunctionalRequirement[],
    updatedNfr: NonFunctionalRequirement[],
    selectedFrIds: string[],
    selectedNfrIds: string[]
  ) => {
    const pack: RequirementsPack = {
      functional: updatedFr,
      non_functional: updatedNfr,
    };
    setRequirements(pack);
    setSelectedFunctionalIds(selectedFrIds);
    setSelectedNonFunctionalIds(selectedNfrIds);
  };

  const handleContinueToStage2 = () => {
    if (!requirements) return;
    // state is already in the store; just navigate
    router.push("/system-architect/stage2");
  };

  // Show loading until store is rehydrated
  if (!isReady || !_hasHydrated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-950">
        <div className="flex flex-col items-center gap-3">
          <svg
            className="h-8 w-8 animate-spin text-blue-400"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8v8z"
            />
          </svg>
          <p className="text-sm text-gray-400">Restoring project...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-6">
      <StageHeader
        title="Stage 1 – Clarify Requirements"
        description="Describe your idea and constraints. The AI will extract structured functional and non‑functional requirements, which you can edit and curate for the next stage."
        disabled={loading}
      />

      <section className="space-y-4 rounded-lg border border-gray-700 bg-gray-950 p-4">
        <ProductIdeaInput 
          value={idea} 
          onChange={setIdea}
          hasError={!idea.trim() && validationError !== null}
          disabled={loading}
        />
        <ConstraintsEditor
          items={constraintList}
          onChange={handleConstraintChange}
          disabled={loading}
        />

        {validationError && (
          <p className="text-xs text-amber-400">
            ⚠ {validationError}
          </p>
        )}

        <div className="flex items-center gap-3">
          <button
            type="button"
            className="mt-2 rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500 disabled:cursor-not-allowed disabled:bg-blue-900"
            onClick={handleGenerate}
            disabled={loading}
          >
            {loading ? "Generating..." : "Generate requirements"}
          </button>
        </div>

        {error && (
          <p className="mt-2 text-xs text-red-400">
            Error: {error}
          </p>
        )}
      </section>

      {requirements && (
        <section className="space-y-3 rounded-lg border border-gray-700 bg-gray-950 p-4">
          <h2 className="text-sm font-semibold text-gray-100">
            AI‑generated requirements
          </h2>
          <p className="text-xs text-gray-400">
            Review, edit, and choose which requirements you want to carry
            into Stage 2 (Domain Model).
          </p>

          {isRequirementsModified && (
            <p className="text-xs text-amber-400">
              ⚠ You've modified the idea, constraints, or requirements since
              generation. Consider regenerating requirements, or note that Stage 2
              domain model (if already generated) may be out of sync with these
              changes.
            </p>
          )}

          <RequirementsList
            functional={requirements.functional}
            nonFunctional={requirements.non_functional}
            selectedFunctionalIds={selectedFunctionalIds}
            selectedNonFunctionalIds={selectedNonFunctionalIds}
            onChange={handleRequirementsChange}
          />

          <div className="mt-4 flex items-center justify-between text-xs text-gray-400">
            <div>
              Selected functional IDs:{" "}
              {actualSelectedFunctionalIds?.join(", ") || "none"}
              <br />
              Selected non‑functional IDs:{" "}
              {actualSelectedNonFunctionalIds?.join(", ") || "none"}
            </div>
            <button
              type="button"
              className="rounded-md border border-green-500 px-4 py-2 text-xs font-semibold text-green-300 hover:bg-green-500/10 disabled:cursor-not-allowed disabled:opacity-40"
              onClick={handleContinueToStage2}
              disabled={!requirements || !hasSelections || loading}
            >
              Continue to Stage 2 →
            </button>
          </div>
        </section>
      )}
    </div>
  );
};

export default Stage1Page;
