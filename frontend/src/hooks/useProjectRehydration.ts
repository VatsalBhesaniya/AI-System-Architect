"use client";

import { useProjectsStore } from "@/store/projectsStore";
import { useSystemArchitectStore } from "@/store/systemArchitectStore";

export const useProjectRehydration = () => {
  const { _hasHydrated: projectsHydrated } =
    useProjectsStore();
  const { _hasHydrated: storeHydrated } =
    useSystemArchitectStore();

  const isReady = projectsHydrated && storeHydrated;

  return { isReady };
};
