"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  RequirementsPack,
  DomainModelPack,
  ServicesPack,
  FlowsPack,
} from "@/types/systemDesign";

// Helper to check if arrays are equal (order-independent)
const arraysEqual = (a: string[] | null, b: string[] | null): boolean => {
  if (a === null && b === null) return true;
  if (a === null || b === null) return false;
  if (a.length !== b.length) return false;
  const sortedA = [...a].sort();
  const sortedB = [...b].sort();
  return sortedA.every((val, idx) => val === sortedB[idx]);
};

const requirementsEqual = (
  a: RequirementsPack | null,
  b: RequirementsPack | null
): boolean => {
  if (a === null && b === null) return true;
  if (a === null || b === null) return false;
  return (
    JSON.stringify(a.functional.sort((x, y) => x.id.localeCompare(y.id))) ===
      JSON.stringify(b.functional.sort((x, y) => x.id.localeCompare(y.id))) &&
    JSON.stringify(
      a.non_functional.sort((x, y) => x.id.localeCompare(y.id))
    ) ===
      JSON.stringify(
        b.non_functional.sort((x, y) => x.id.localeCompare(y.id))
      )
  );
};

const constraintsEqual = (
  a: Record<string, string>,
  b: Record<string, string>
): boolean => {
  const keysA = Object.keys(a).sort();
  const keysB = Object.keys(b).sort();
  
  if (keysA.length !== keysB.length) return false;
  
  return keysA.every(
    (key, idx) => key.toLocaleLowerCase() === keysB[idx].toLocaleLowerCase() && 
      a[key].toLocaleLowerCase() === b[key].toLocaleLowerCase()
  );
};

const domainModelEqual = (
  a: DomainModelPack | null,
  b: DomainModelPack | null
): boolean => {
  if (a === null && b === null) return true;
  if (a === null || b === null) return false;
  return (
    JSON.stringify(a.entities.sort((x, y) => x.name.localeCompare(y.name))) ===
      JSON.stringify(b.entities.sort((x, y) => x.name.localeCompare(y.name))) &&
    JSON.stringify(
      a.relationships.sort((x, y) => x.name.localeCompare(y.name))
    ) ===
      JSON.stringify(
        b.relationships.sort((x, y) => x.name.localeCompare(y.name))
      )
  );
};

const servicesEqual = (
  a: ServicesPack | null,
  b: ServicesPack | null
): boolean => {
  if (a === null && b === null) return true;
  if (a === null || b === null) return false;
  return (
    JSON.stringify(a.services.sort((x, y) => x.name.localeCompare(y.name))) ===
    JSON.stringify(b.services.sort((x, y) => x.name.localeCompare(y.name)))
  );
};

interface SystemArchitectState {
  idea: string;
  constraints: Record<string, string>;
  requirements: RequirementsPack | null;
  selectedFunctionalIds: string[] | null;
  selectedNonFunctionalIds: string[] | null;

  requirementsGenerationSnapshot: {
    idea: string;
    constraints: Record<string, string>;
    requirements: RequirementsPack;
  } | null;


  domainModel: DomainModelPack | null;
  selectedEntityNames: string[] | null;
  selectedRelationshipNames: string[] | null;

  domainModelGenerationSnapshot: {
    requirements: RequirementsPack | null;
    selectedFunctionalIds: string[] | null;
    selectedNonFunctionalIds: string[] | null;
  } | null;

  services: ServicesPack | null;
  selectedServiceNames: string[] | null;

  servicesGenerationSnapshot: {
    domainModel: DomainModelPack | null;
    selectedEntityNames: string[] | null;
    selectedRelationshipNames: string[] | null;
  } | null;

  flows: FlowsPack | null;
  selectedFlowNames: string[] | null;

  flowsGenerationSnapshot: {
    services: ServicesPack | null;
    selectedServiceNames: string[] | null;
  } | null;

  _hasHydrated: boolean;
  setHasHydrated: (val: boolean) => void;

  setIdea: (idea: string) => void;
  setConstraints: (c: Record<string, string>) => void;
  setRequirements: (r: RequirementsPack | null) => void;
  setRequirementsGenerationSnapshot: (snapshot: {
    idea: string;
    constraints: Record<string, string>;
    requirements: RequirementsPack;
  } | null) => void;
  setSelectedFunctionalIds: (ids: string[] | null) => void;
  setSelectedNonFunctionalIds: (ids: string[] | null) => void;
  setDomainModel: (dm: DomainModelPack | null) => void;
  setSelectedEntityNames: (names: string[] | null) => void;
  setSelectedRelationshipNames: (names: string[] | null) => void;
  setDomainModelGenerationSnapshot: (snapshot: {
    requirements: RequirementsPack | null;
    selectedFunctionalIds: string[] | null;
    selectedNonFunctionalIds: string[] | null;
  }) => void;

  setServices: (s: ServicesPack | null) => void;
  setSelectedServiceNames: (names: string[] | null) => void;
  setServicesGenerationSnapshot: (snapshot: {
    domainModel: DomainModelPack | null;
    selectedEntityNames: string[] | null;
    selectedRelationshipNames: string[] | null;
  }) => void;

  setFlows: (f: FlowsPack | null) => void;
  setSelectedFlowNames: (names: string[] | null) => void;
  setFlowsGenerationSnapshot: (snapshot: {
    services: ServicesPack | null;
    selectedServiceNames: string[] | null;
  }) => void;


  // Snapshot current state for saving
  getSnapshot: () => Partial<SystemArchitectState>;

  // Restore state from a saved project
  loadSnapshot: (snapshot: Partial<SystemArchitectState>) => void;


  resetAll: () => void;
}

const defaultIdea = "";
const defaultConstraints: Record<string, string> = {};

export const useSystemArchitectStore = create<SystemArchitectState>()(
  persist(
    (set) => ({
      idea: defaultIdea,
      constraints: defaultConstraints,
      requirements: null,
      selectedFunctionalIds: null,
      selectedNonFunctionalIds: null,
      requirementsGenerationSnapshot: null,

      domainModel: null,
      selectedEntityNames: null,
      selectedRelationshipNames: null,
      domainModelGenerationSnapshot: null,

      services: null,
      selectedServiceNames: null,
      servicesGenerationSnapshot: null,

      flows: null,
      selectedFlowNames: null,
      flowsGenerationSnapshot: null,

      _hasHydrated: false,
      setHasHydrated: (val) => set({ _hasHydrated: val }),

      setIdea: (idea) => set({ idea }),
      setConstraints: (constraints) => set({ constraints }),
      setRequirements: (requirements) => set({ requirements }),
      setRequirementsGenerationSnapshot: (snapshot) =>
        set({ requirementsGenerationSnapshot: snapshot }),
      setSelectedFunctionalIds: (ids) => set({ selectedFunctionalIds: ids }),
      setSelectedNonFunctionalIds: (ids) =>
        set({ selectedNonFunctionalIds: ids }),
      setDomainModel: (domainModel) => set({ domainModel }),
      setSelectedEntityNames: (names) => set({ selectedEntityNames: names }),
      setSelectedRelationshipNames: (names) =>
        set({ selectedRelationshipNames: names }),
      setDomainModelGenerationSnapshot: (snapshot) =>
        set({ domainModelGenerationSnapshot: snapshot }),

      setServices: (services) => set({ services }),
      setSelectedServiceNames: (names) => set({ selectedServiceNames: names }),
      setServicesGenerationSnapshot: (snapshot) =>
        set({ servicesGenerationSnapshot: snapshot }),

      setFlows: (flows) => set({ flows }),
      setSelectedFlowNames: (names) => set({ selectedFlowNames: names }),
      setFlowsGenerationSnapshot: (snapshot) =>
        set({ flowsGenerationSnapshot: snapshot }),


      getSnapshot: () => {
        const state: SystemArchitectState = useSystemArchitectStore.getState();
        return {
          idea: state.idea,
          constraints: state.constraints,
          requirements: state.requirements,
          selectedFunctionalIds: state.selectedFunctionalIds,
          selectedNonFunctionalIds: state.selectedNonFunctionalIds,
          requirementsGenerationSnapshot: state.requirementsGenerationSnapshot,
          domainModel: state.domainModel,
          selectedEntityNames: state.selectedEntityNames,
          selectedRelationshipNames: state.selectedRelationshipNames,
          domainModelGenerationSnapshot: state.domainModelGenerationSnapshot,
          services: state.services,
          selectedServiceNames: state.selectedServiceNames,
          servicesGenerationSnapshot: state.servicesGenerationSnapshot,
          flows: state.flows,
          selectedFlowNames: state.selectedFlowNames,
          flowsGenerationSnapshot: state.flowsGenerationSnapshot,
        };
      },

      loadSnapshot: (snapshot: Partial<SystemArchitectState>) => {
        set({
          idea: snapshot.idea ?? defaultIdea,
          constraints: snapshot.constraints ?? defaultConstraints,
          requirements: snapshot.requirements ?? null,
          selectedFunctionalIds: snapshot.selectedFunctionalIds ?? null,
          selectedNonFunctionalIds: snapshot.selectedNonFunctionalIds ?? null,
          requirementsGenerationSnapshot:
            snapshot.requirementsGenerationSnapshot ?? null,
          domainModel: snapshot.domainModel ?? null,
          selectedEntityNames: snapshot.selectedEntityNames ?? null,
          selectedRelationshipNames: snapshot.selectedRelationshipNames ?? null,
          domainModelGenerationSnapshot:
            snapshot.domainModelGenerationSnapshot ?? null,
          services: snapshot.services ?? null,
          selectedServiceNames: snapshot.selectedServiceNames ?? null,
          servicesGenerationSnapshot: snapshot.servicesGenerationSnapshot ?? null,
          flows: snapshot.flows ?? null,
          selectedFlowNames: snapshot.selectedFlowNames ?? null,
          flowsGenerationSnapshot: snapshot.flowsGenerationSnapshot ?? null,
        });
      },


      resetAll: () =>
        set({
          idea: defaultIdea,
          constraints: defaultConstraints,
          requirements: null,
          selectedFunctionalIds: null,
          selectedNonFunctionalIds: null,
          requirementsGenerationSnapshot: null,
          domainModel: null,
          selectedEntityNames: null,
          selectedRelationshipNames: null,
          domainModelGenerationSnapshot: null,
          services: null,
          selectedServiceNames: null,
          servicesGenerationSnapshot: null,
          flows: null,
          selectedFlowNames: null,
          flowsGenerationSnapshot: null,
        }),
    }),
    {
      name: "ai-system-architect-current",
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);

export { arraysEqual, requirementsEqual, constraintsEqual, domainModelEqual, servicesEqual };
export type { SystemArchitectState };