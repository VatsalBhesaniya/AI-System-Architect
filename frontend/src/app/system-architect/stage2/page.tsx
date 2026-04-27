"use client";

import React, { useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  DomainModelPack,
  DomainModelRequest,
  DomainModelResponse,
  FunctionalRequirement,
  NonFunctionalRequirement,
} from "@/types/systemDesign";
import { fetchDomainModel } from "@/lib/apiClient";
import { DomainModelEditor } from "@/components/stage2/DomainModelEditor";
import { StageHeader } from "@/components/shared/StageHeader";
import { arraysEqual, requirementsEqual, useSystemArchitectStore } from "@/store/systemArchitectStore";
import { useAutoSave } from "@/hooks/useAutoSave";
import { useProjectRehydration } from "@/hooks/useProjectRehydration";

const Stage2Page: React.FC = () => {
  useAutoSave();
  const router = useRouter();

  const {
    idea,
    constraints,
    requirements,
    selectedFunctionalIds,
    selectedNonFunctionalIds,
    domainModel,
    setDomainModel,
    selectedEntityNames,
    setSelectedEntityNames,
    selectedRelationshipNames,
    setSelectedRelationshipNames,
    domainModelGenerationSnapshot,
    setDomainModelGenerationSnapshot,
  } = useSystemArchitectStore();

  const { isReady } = useProjectRehydration();
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  // Redirect if user skipped Stage 1
  useEffect(() => {
    if (!requirements) {
      router.push("/system-architect/dashboard");
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [requirements]);

  const handleGenerateDomainModel = async () => {
    if (!requirements) {
      setError("No requirements found. Please complete Stage 1 first.");
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const payload: DomainModelRequest = {
        idea,
        constraints,
        requirements,
        selected_functional_ids: selectedFunctionalIds ?? undefined,
        selected_non_functional_ids: selectedNonFunctionalIds ?? undefined,
      };
      const res: DomainModelResponse = await fetchDomainModel(payload);
      const updatedDomain: DomainModelPack = res.domain_model;

      setDomainModel(updatedDomain);
      setSelectedEntityNames(null);
      setSelectedRelationshipNames(null);

      // Snapshot full requirements + selections
      setDomainModelGenerationSnapshot({
        requirements: requirements,
        selectedFunctionalIds: selectedFunctionalIds,
        selectedNonFunctionalIds: selectedNonFunctionalIds,
      });
    } catch (e: any) {
      setError(e.message || "Failed to generate domain model");
    } finally {
      setLoading(false);
    }
  };

  const handleDomainModelChange = (
    updated: DomainModelPack,
    selectedEntities: string[],
    selectedRelationships: string[]
  ) => {
    setDomainModel(updated);
    setSelectedEntityNames(selectedEntities);
    setSelectedRelationshipNames(selectedRelationships);
  };

  // Compute stale based on snapshot comparison
  const isDomainModelStale =
    domainModelGenerationSnapshot === null ||
    !requirementsEqual(
      domainModelGenerationSnapshot.requirements,
      requirements
    ) ||
    !arraysEqual(
      domainModelGenerationSnapshot.selectedFunctionalIds,
      selectedFunctionalIds
    ) ||
    !arraysEqual(
      domainModelGenerationSnapshot.selectedNonFunctionalIds,
      selectedNonFunctionalIds
    );

  const handleContinueToStage3 = () => {
    if (!domainModel || isDomainModelStale) return;
    router.push("/system-architect/stage3");
  };

  const actualSelectedEntityNames = useMemo(() => {
    if (!domainModel) return [];
    if (selectedEntityNames === null) {
      return domainModel.entities.map((e) => e.name);
    }
    return selectedEntityNames;
  }, [domainModel, selectedEntityNames]);

  // Use actualSelected for deriving Stage 1 display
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

  const selectedFunctional: FunctionalRequirement[] = useMemo(() => {
    if (!requirements) return [];
    return requirements.functional.filter((fr) =>
      actualSelectedFunctionalIds.includes(fr.id)
    );
  }, [requirements, actualSelectedFunctionalIds]);

  const selectedNonFunctional: NonFunctionalRequirement[] = useMemo(() => {
    if (!requirements) return [];
    return requirements.non_functional.filter((nfr) =>
      actualSelectedNonFunctionalIds.includes(nfr.id)
    );
  }, [requirements, actualSelectedNonFunctionalIds]);

  const hasEntitySelections = actualSelectedEntityNames.length > 0;

  // Show loading until store is rehydrated
  if (!isReady) {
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
    <div className="mx-auto max-w-5xl space-y-6 p-6">
      <StageHeader
        title="Stage 2 – Discover the Domain Model"
        description="Using your curated requirements, the AI proposes entities and relationships. You can edit and choose which ones matter for service design."
        backLabel="Back to Stage 1"
        backPath="/system-architect/stage1"
        disabled={loading}
      />

      {/* Stage 1 summary */}
      <section className="space-y-4 rounded-lg border border-gray-700 bg-gray-950 p-4">
        <h2 className="text-sm font-semibold text-gray-100">
          Summary from Stage 1
        </h2>
        {requirements ? (
          <div className="space-y-3">
            <div className="rounded-md border border-gray-800 bg-gray-900 p-3">
              <h3 className="text-xs font-semibold text-gray-300">
                Product idea
              </h3>
              <p className="mt-1 text-sm text-gray-100">{idea}</p>
            </div>

            <div className="grid gap-3 md:grid-cols-2">
              <div className="rounded-md border border-gray-800 bg-gray-900 p-3">
                <h3 className="text-xs font-semibold text-gray-300">
                  Constraints
                </h3>
                {Object.keys(constraints).length > 0 ? (
                  <ul className="mt-1 space-y-1 text-xs text-gray-100">
                    {Object.entries(constraints).map(([k, v]) => (
                      <li key={k}>
                        <span className="font-mono text-gray-400">
                          {k}:
                        </span>{" "}
                        {String(v)}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-1 text-xs text-gray-500">
                    No constraints specified.
                  </p>
                )}
              </div>

              <div className="rounded-md border border-gray-800 bg-gray-900 p-3">
                <h3 className="text-xs font-semibold text-gray-300">
                  Selected requirements
                </h3>
                <div className="mt-1 space-y-2 text-xs text-gray-100">
                  <div>
                    <p className="font-semibold text-gray-300">
                      Functional:
                    </p>
                    {selectedFunctional.length > 0 ? (
                      <ul className="mt-1 space-y-1">
                        {selectedFunctional.map((fr) => (
                          <li key={fr.id}>
                            <span className="font-mono text-gray-400">
                              {fr.id}:
                            </span>{" "}
                            {fr.description}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="mt-1 text-gray-500">None selected.</p>
                    )}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-300">
                      Non‑functional:
                    </p>
                    {selectedNonFunctional.length > 0 ? (
                      <ul className="mt-1 space-y-1">
                        {selectedNonFunctional.map((nfr) => (
                          <li key={nfr.id}>
                            <span className="font-mono text-gray-400">
                              {nfr.id} ({nfr.category}):
                            </span>{" "}
                            {nfr.description}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="mt-1 text-gray-500">None selected.</p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <button
              type="button"
              className="mt-2 rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500 disabled:cursor-not-allowed disabled:bg-blue-900"
              onClick={handleGenerateDomainModel}
              disabled={loading}
            >
              {loading
                ? "Generating domain model..."
                : "Generate domain model"}
            </button>

            {error && (
              <p className="mt-2 text-xs text-red-400">
                Error: {error}
              </p>
            )}
          </div>
        ) : (
          <p className="text-xs text-red-400">
            No requirements in memory. Please complete Stage 1 first.
          </p>
        )}
      </section>

      {domainModel && (
        <section className="space-y-3 rounded-lg border border-gray-700 bg-gray-950 p-4">
          <h2 className="text-sm font-semibold text-gray-100">
            AI‑generated domain model
          </h2>
          <p className="text-xs text-gray-400">
            Edit descriptions, refine field meanings, and choose which
            entities to carry into Stage 3 (Services).
          </p>

          {isDomainModelStale && (
            <p className="text-xs text-amber-400">
              The domain model might be out of sync with your latest
              Stage 1 selections. Please generate a new domain model
              before continuing.
            </p>
          )}

          <DomainModelEditor
            initialModel={domainModel}
            selectedEntityNames={selectedEntityNames}
            selectedRelationshipNames={selectedRelationshipNames}
            onChange={handleDomainModelChange}
          />

          <div className="mt-4 flex items-center justify-between text-xs text-gray-400">
            <div>
              Selected entities for Stage 3:{" "}
              {actualSelectedEntityNames?.join(", ") || "none"}
            </div>
            <button
              type="button"
              className="rounded-md border border-green-500 px-4 py-2 text-xs font-semibold text-green-300 hover:bg-green-500/10 disabled:cursor-not-allowed disabled:opacity-40"
              onClick={handleContinueToStage3}
              disabled={!hasEntitySelections || isDomainModelStale || loading}
            >
              Continue to Stage 3 →
            </button>
          </div>
        </section>
      )}
    </div>
  );
};

export default Stage2Page;
