"use client";

import React, { useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  FlowsPack,
  FlowsRequest,
  FlowsResponse,
  DomainEntity,
  Relationship,
  FunctionalRequirement,
  NonFunctionalRequirement,
  Service,
} from "@/types/systemDesign";
import { fetchFlows } from "@/lib/apiClient";
import { FlowsEditor } from "@/components/stage4/FlowsEditor";
import { StageHeader } from "@/components/shared/StageHeader";
import { arraysEqual, servicesEqual, useSystemArchitectStore } from "@/store/systemArchitectStore";
import { useAutoSave } from "@/hooks/useAutoSave";
import { useProjectRehydration } from "@/hooks/useProjectRehydration";
import { SystemDiagramModal } from "@/components/stage4/SystemDiagramModal";

const Stage4Page: React.FC = () => {
  useAutoSave();
  const router = useRouter();

  const {
    idea,
    constraints,
    requirements,
    selectedFunctionalIds,
    selectedNonFunctionalIds,
    domainModel,
    selectedEntityNames,
    selectedRelationshipNames,
    services,
    selectedServiceNames,
    flows,
    setFlows,
    selectedFlowNames,
    setSelectedFlowNames,
    flowsGenerationSnapshot,
    setFlowsGenerationSnapshot,
  } = useSystemArchitectStore();

  const { isReady } = useProjectRehydration();
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [diagramOpen, setDiagramOpen] = React.useState(false);

  // Redirect if user skipped previous stages
  useEffect(() => {
    if (!requirements || !domainModel || !services) {
      router.push("/system-architect/dashboard");
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [requirements, domainModel, services]);

  // Actual selections from Stage 1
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

  // Derive selected items from Stage 1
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

  // Actual selections from Stage 2
  const actualSelectedEntityNames = useMemo(() => {
    if (!domainModel) return [];
    if (selectedEntityNames === null) {
      return domainModel.entities.map((e) => e.name);
    }
    return selectedEntityNames;
  }, [domainModel, selectedEntityNames]);

  const actualSelectedRelationshipNames = useMemo(() => {
    if (!domainModel) return [];
    if (selectedRelationshipNames === null) {
      return domainModel.relationships.map((r) => r.name);
    }
    return selectedRelationshipNames;
  }, [domainModel, selectedRelationshipNames]);

  // Derive selected items from Stage 2
  const selectedEntities: DomainEntity[] = useMemo(() => {
    if (!domainModel) return [];
    return domainModel.entities.filter((e) =>
      actualSelectedEntityNames.includes(e.name)
    );
  }, [domainModel, actualSelectedEntityNames]);

  const selectedRelationships: Relationship[] = useMemo(() => {
    if (!domainModel) return [];
    return domainModel.relationships.filter((r) =>
      actualSelectedRelationshipNames.includes(r.name)
    );
  }, [domainModel, actualSelectedRelationshipNames]);

  // Actual selections from Stage 3 (you already have this)
  const actualSelectedServiceNames = useMemo(() => {
    if (!services) return [];
    if (selectedServiceNames === null) {
      return services.services.map((s) => s.name);
    }
    return selectedServiceNames;
  }, [services, selectedServiceNames]);

  const selectedServices: Service[] = useMemo(() => {
    if (!services) return [];
    return services.services.filter((s) =>
      actualSelectedServiceNames.includes(s.name)
    );
  }, [services, actualSelectedServiceNames]);

  // Compute stale based on snapshot comparison
  const isFlowsStale =
    flowsGenerationSnapshot === null ||
    !servicesEqual(
      flowsGenerationSnapshot.services,
      services
    ) ||
    !arraysEqual(
      flowsGenerationSnapshot.selectedServiceNames,
      selectedServiceNames
    );

  const actualSelectedFlowNames = useMemo(() => {
    if (!flows) return [];
    if (selectedFlowNames === null) {
      return flows.flows.map((f) => f.name);
    }
    return selectedFlowNames;
  }, [flows, selectedFlowNames]);

  const handleGenerateFlows = async () => {
    if (!requirements || !domainModel || !services) {
      setError(
        "No data found. Please complete previous stages."
      );
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const payload: FlowsRequest = {
        idea,
        constraints,
        domain_model: domainModel,
        services,
        selected_service_names: selectedServiceNames ?? undefined,
      };
      const res: FlowsResponse = await fetchFlows(payload);
      const updatedFlows: FlowsPack = res.flows;

      setFlows(updatedFlows);
      setSelectedFlowNames(null);
      // Snapshot full services + selections
      setFlowsGenerationSnapshot({
        services: services,
        selectedServiceNames: selectedServiceNames,
      });
    } catch (e: any) {
      setError(e.message || "Failed to generate flows");
    } finally {
      setLoading(false);
    }
  };

  const handleFlowsChange = (
    updated: FlowsPack,
    selectedNames: string[]
  ) => {
    setFlows(updated);
    setSelectedFlowNames(selectedNames);
  };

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
        title="Stage 4 – Design Flows"
        description="The AI generates main user/system flows showing how your services interact step-by-step. This is the final design output."
        backLabel="Back to Stage 3"
        backPath="/system-architect/stage3"
        disabled={loading}
      />

      {/* Summary from all previous stages */}
      <section className="space-y-4 rounded-lg border border-gray-700 bg-gray-950 p-4">
        <h2 className="text-sm font-semibold text-gray-100">
          Complete system design summary
        </h2>
        {requirements && domainModel && services ? (
          <div className="space-y-3">
            {/* Product idea */}
            <div className="rounded-md border border-gray-800 bg-gray-900 p-3">
              <h3 className="text-xs font-semibold text-gray-300">
                Product idea
              </h3>
              <p className="mt-1 text-sm text-gray-100">{idea}</p>
            </div>

            {/* Constraints and Requirements */}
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

              {/* Requirements */}
              <div className="rounded-md border border-gray-800 bg-gray-900 p-3">
                <h3 className="text-xs font-semibold text-gray-300">
                  Requirements (Stage 1)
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

              {/* Entities */}
              <div className="rounded-md border border-gray-800 bg-gray-900 p-3">
                <h3 className="text-xs font-semibold text-gray-300">
                  Entities (Stage 2)
                </h3>
                {selectedEntities.length > 0 ? (
                  <ul className="mt-1 space-y-1 text-xs text-gray-100">
                    {selectedEntities.map((e) => (
                      <li key={e.name}>
                        <span className="font-mono text-gray-400">
                          {e.name}:
                        </span>{" "}
                        {e.description}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-1 text-xs text-gray-500">
                    No entities selected.
                  </p>
                )}
              </div>

              {/* Relationships */}
              <div className="rounded-md border border-gray-800 bg-gray-900 p-3">
                <h3 className="text-xs font-semibold text-gray-300">
                  Relationships (Stage 2)
                </h3>
                {selectedRelationships.length > 0 ? (
                  <ul className="mt-1 space-y-1 text-xs text-gray-100">
                    {selectedRelationships.map((r) => (
                      <li key={r.name}>
                        <span className="font-mono text-gray-400">
                          {r.name}:
                        </span>{" "}
                        {r.from_entity} → {r.to_entity}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-1 text-xs text-gray-500">
                    No relationships selected.
                  </p>
                )}
              </div>

            </div>

            {/* Services from Stage 3 */}
            <div className="rounded-md border border-gray-800 bg-gray-900 p-3">
              <h3 className="text-xs font-semibold text-gray-300">
                Services (Stage 3)
              </h3>
              {selectedServices.length > 0 ? (
                <ul className="mt-1 space-y-1 text-xs text-gray-100">
                  {selectedServices.map((s) => (
                    <li key={s.name}>
                      <span className="font-mono text-gray-400">
                        {s.name}:
                      </span>{" "}
                      {s.description}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-1 text-xs text-gray-500">
                  No services selected.
                </p>
              )}
            </div>

            <button
              type="button"
              className="mt-2 rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500 disabled:cursor-not-allowed disabled:bg-blue-900"
              onClick={handleGenerateFlows}
              disabled={loading}
            >
              {loading ? "Generating flows..." : "Generate flows"}
            </button>

            {error && (
              <p className="mt-2 text-xs text-red-400">Error: {error}</p>
            )}
          </div>
        ) : (
          <p className="text-xs text-red-400">
            No data in memory. Please complete previous stages.
          </p>
        )}
      </section>

      {flows && (
        <section className="space-y-3 rounded-lg border border-gray-700 bg-gray-950 p-4">
          <h2 className="text-sm font-semibold text-gray-100">
            AI‑generated flows
          </h2>
          <p className="text-xs text-gray-400">
            Review and edit the main user/system flows. This is your complete
            system design.
          </p>

          {isFlowsStale && (
            <p className="text-xs text-amber-400">
              The flows might be out of sync with your latest Stage 3
              selections. Please generate new flows.
            </p>
          )}

          <FlowsEditor
            initialFlows={flows}
            selectedFlowNames={selectedFlowNames}
            onChange={handleFlowsChange}
          />

          <div className="mt-4 text-xs text-gray-400">
            Selected flows: {actualSelectedFlowNames.join(", ") || "none"}
          </div>

          <div className="mt-4 rounded-md border border-green-700 bg-green-950/30 p-3">
            <p className="text-sm font-semibold text-green-300">
              ✓ System design complete!
            </p>
            <p className="mt-1 text-xs text-gray-400">
              You've completed all 4 stages. Your AI-generated system
              architecture is ready for review and implementation.
            </p>
          </div>
        </section>
      )}

      <div className="mt-6 flex items-center justify-between">
        <div className="text-xs text-gray-400">
          View your project as an interactive system diagram.
        </div>
        <button
          type="button"
          className="rounded-md border border-indigo-500 px-3 py-1.5 text-xs font-semibold text-indigo-300 hover:bg-indigo-500/10 disabled:cursor-not-allowed disabled:opacity-40"
          onClick={() => setDiagramOpen(true)}
          disabled={!flows}
        >
          Open system diagram
        </button>
      </div>

      <SystemDiagramModal
        open={diagramOpen}
        onClose={() => setDiagramOpen(false)}
      />
    </div>
  );
};

export default Stage4Page;
