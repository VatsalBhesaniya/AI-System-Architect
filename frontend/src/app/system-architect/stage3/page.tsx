"use client";

import React, { useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  ServicesPack,
  ServicesRequest,
  ServicesResponse,
  DomainEntity,
  Relationship,
  FunctionalRequirement,
  NonFunctionalRequirement,
} from "@/types/systemDesign";
import { fetchServices } from "@/lib/apiClient";
import { ServicesEditor } from "@/components/stage3/ServicesEditor";
import { StageHeader } from "@/components/shared/StageHeader";
import { arraysEqual, domainModelEqual, useSystemArchitectStore } from "@/store/systemArchitectStore";
import { useAutoSave } from "@/hooks/useAutoSave";
import { useProjectRehydration } from "@/hooks/useProjectRehydration";

const Stage3Page: React.FC = () => {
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
    setServices,
    selectedServiceNames,
    setSelectedServiceNames,
    servicesGenerationSnapshot,
    setServicesGenerationSnapshot,
  } = useSystemArchitectStore();

  const { isReady } = useProjectRehydration();
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  // Redirect if user skipped previous stages
  useEffect(() => {
    if (!requirements || !domainModel) {
      router.push("/system-architect/dashboard");
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [requirements, domainModel]);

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

  // Compute stale based on snapshot comparison
  const isServicesStale =
    servicesGenerationSnapshot === null ||
    !domainModelEqual(
      servicesGenerationSnapshot.domainModel,
      domainModel
    ) ||
    !arraysEqual(
      servicesGenerationSnapshot.selectedEntityNames,
      selectedEntityNames
    ) ||
    !arraysEqual(
      servicesGenerationSnapshot.selectedRelationshipNames,
      selectedRelationshipNames
    );

  const actualSelectedServiceNames = useMemo(() => {
    if (!services) return [];
    if (selectedServiceNames === null) {
      return services.services.map((s) => s.name);
    }
    return selectedServiceNames;
  }, [services, selectedServiceNames]);

  const hasServiceSelections = actualSelectedServiceNames.length > 0;

  const handleGenerateServices = async () => {
    if (!requirements || !domainModel) {
      setError(
        "No requirements or domain model found. Please complete previous stages."
      );
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const payload: ServicesRequest = {
        idea,
        constraints,
        requirements,
        domain_model: domainModel,
        selected_entity_names: selectedEntityNames ?? undefined,
      };
      const res: ServicesResponse = await fetchServices(payload);
      const updatedServices: ServicesPack = res.services;

      setServices(updatedServices);
      setSelectedServiceNames(null);
      // Snapshot full domain model + selections
      setServicesGenerationSnapshot({
        domainModel: domainModel,
        selectedEntityNames: selectedEntityNames,
        selectedRelationshipNames: selectedRelationshipNames,
      });
    } catch (e: any) {
      setError(e.message || "Failed to generate services");
    } finally {
      setLoading(false);
    }
  };

  const handleServicesChange = (
    updated: ServicesPack,
    selectedNames: string[]
  ) => {
    setServices(updated);
    setSelectedServiceNames(selectedNames);
  };

  const handleContinueToStage4 = () => {
    if (!services || isServicesStale) return;
    router.push("/system-architect/stage4");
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
        title="Stage 3 – Decompose into Services"
        description="Based on your domain model, the AI proposes services with their responsibilities and APIs. Select and refine the services you want to carry into flow design."
        backLabel="Back to Stage 2"
        backPath="/system-architect/stage2"
        disabled={loading}
      />

      {/* Summary from previous stages */}
      <section className="space-y-4 rounded-lg border border-gray-700 bg-gray-950 p-4">
        <h2 className="text-sm font-semibold text-gray-100">
          Summary from previous stages
        </h2>
        {requirements && domainModel ? (
          <div className="space-y-3">
            {/* Product idea */}
            <div className="rounded-md border border-gray-800 bg-gray-900 p-3">
              <h3 className="text-xs font-semibold text-gray-300">
                Product idea
              </h3>
              <p className="mt-1 text-sm text-gray-100">{idea}</p>
            </div>

            {/* Stage 1 & 2 in grid */}
            <div className="grid gap-3 md:grid-cols-2">
              {/* Constraints */}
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

              {/* Selected requirements */}
              <div className="rounded-md border border-gray-800 bg-gray-900 p-3">
                <h3 className="text-xs font-semibold text-gray-300">
                  Selected requirements (Stage 1)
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

            {/* Stage 2: Entities and Relationships */}
            <div className="grid gap-3 md:grid-cols-2">
              {/* Selected entities */}
              <div className="rounded-md border border-gray-800 bg-gray-900 p-3">
                <h3 className="text-xs font-semibold text-gray-300">
                  Selected entities (Stage 2)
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

              {/* Selected relationships */}
              <div className="rounded-md border border-gray-800 bg-gray-900 p-3">
                <h3 className="text-xs font-semibold text-gray-300">
                  Selected relationships (Stage 2)
                </h3>
                {selectedRelationships.length > 0 ? (
                  <ul className="mt-1 space-y-1 text-xs text-gray-100">
                    {selectedRelationships.map((r) => (
                      <li key={r.name}>
                        <span className="font-mono text-gray-400">
                          {r.name}:
                        </span>{" "}
                        {r.from_entity} → {r.to_entity} ({r.cardinality})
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

            <button
              type="button"
              className="mt-2 rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500 disabled:cursor-not-allowed disabled:bg-blue-900"
              onClick={handleGenerateServices}
              disabled={loading}
            >
              {loading ? "Generating services..." : "Generate services"}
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

      {services && (
        <section className="space-y-3 rounded-lg border border-gray-700 bg-gray-950 p-4">
          <h2 className="text-sm font-semibold text-gray-100">
            AI‑generated services
          </h2>
          <p className="text-xs text-gray-400">
            Edit service descriptions and API details, and choose which
            services to carry into Stage 4 (Flows).
          </p>

          {isServicesStale && (
            <p className="text-xs text-amber-400">
              The services might be out of sync with your latest Stage 2
              selections. Please generate new services before continuing.
            </p>
          )}

          <ServicesEditor
            initialServices={services}
            selectedServiceNames={selectedServiceNames}
            onChange={handleServicesChange}
          />

          <div className="mt-4 flex items-center justify-between text-xs text-gray-400">
            <div>
              Selected services for Stage 4:{" "}
              {actualSelectedServiceNames?.join(", ") || "none"}
            </div>
            <button
              type="button"
              className="rounded-md border border-green-500 px-4 py-2 text-xs font-semibold text-green-300 hover:bg-green-500/10 disabled:cursor-not-allowed disabled:opacity-40"
              onClick={handleContinueToStage4}
              disabled={!hasServiceSelections || isServicesStale || loading}
            >
              Continue to Stage 4 →
            </button>
          </div>
        </section>
      )}
    </div>
  );
};

export default Stage3Page;
