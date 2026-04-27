"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { Project, StageProgress } from "@/types/project";
import { SystemArchitectState } from "@/store/systemArchitectStore";

interface ProjectsState {
  projects: Project[];
  activeProjectId: string | null;
  _hasHydrated: boolean;

  setHasHydrated: (val: boolean) => void;
  createProject: (name: string) => Project;
  deleteProject: (id: string) => void;
  renameProject: (id: string, name: string) => void;
  setActiveProject: (id: string | null) => void;
  saveProjectState: (
    id: string,
    state: Partial<SystemArchitectState>,
    completedStage: StageProgress
  ) => void;
  getProject: (id: string) => Project | undefined;
}

export const useProjectsStore = create<ProjectsState>()(
  persist(
    (set, get) => ({
      projects: [],
      activeProjectId: null,
      _hasHydrated: false,

      setHasHydrated: (val) => set({ _hasHydrated: val }),

      createProject: (name: string): Project => {
        const newProject: Project = {
          id: crypto.randomUUID(),
          name,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          completedStage: 0,
          state: {},
        };
        set((s) => ({ projects: [newProject, ...s.projects] }));
        return newProject;
      },

      deleteProject: (id: string) => {
        set((s) => ({
          projects: s.projects.filter((p) => p.id !== id),
          activeProjectId:
            s.activeProjectId === id ? null : s.activeProjectId,
        }));
      },

      renameProject: (id: string, name: string) => {
        set((s) => ({
          projects: s.projects.map((p) =>
            p.id === id
              ? { ...p, name, updatedAt: new Date().toISOString() }
              : p
          ),
        }));
      },

      setActiveProject: (id: string | null) => {
        set({ activeProjectId: id });
      },

      saveProjectState: (
        id: string,
        state: Partial<SystemArchitectState>,
        completedStage: StageProgress
      ) => {
        set((s) => ({
          projects: s.projects.map((p) =>
            p.id === id
              ? {
                  ...p,
                  state,
                  completedStage:
                    completedStage > p.completedStage
                      ? completedStage
                      : p.completedStage,
                  updatedAt: new Date().toISOString(),
                }
              : p
          ),
        }));
      },

      getProject: (id: string) => {
        return get().projects.find((p) => p.id === id);
      },
    }),
    {
      name: "ai-system-architect-projects",
      onRehydrateStorage: () => (state) => {
        // Called once localStorage data is loaded
        state?.setHasHydrated(true);
      },
    }
  )
);
