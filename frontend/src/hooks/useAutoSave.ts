"use client";

import { useEffect, useRef } from "react";
import { useSystemArchitectStore } from "@/store/systemArchitectStore";
import { useProjectsStore } from "@/store/projectsStore";
import { StageProgress } from "@/types/project";

const deriveCompletedStage = (
  state: ReturnType<typeof useSystemArchitectStore.getState>
): StageProgress => {
  if (state.flows !== null) return 4;
  if (state.services !== null) return 3;
  if (state.domainModel !== null) return 2;
  if (state.requirements !== null) return 1;
  return 0;
};

export const useAutoSave = () => {
  const getSnapshot = useSystemArchitectStore((s) => s.getSnapshot);
  const storeState = useSystemArchitectStore();
  const { activeProjectId, saveProjectState } = useProjectsStore();

  const prevSnapshotRef = useRef<string>("");

  useEffect(() => {
    if (!activeProjectId) return;

    const snapshot = getSnapshot();
    const snapshotStr = JSON.stringify(snapshot);

    if (snapshotStr === prevSnapshotRef.current) return;

    prevSnapshotRef.current = snapshotStr;

    // Derive completed stage from actual generated data
    const completedStage = deriveCompletedStage(storeState);
    saveProjectState(activeProjectId, snapshot, completedStage);
  });
};
