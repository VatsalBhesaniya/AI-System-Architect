// types/project.ts

import { SystemArchitectState } from "@/store/systemArchitectStore";

export type StageProgress = 0 | 1 | 2 | 3 | 4;

export interface Project {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  completedStage: StageProgress;
  state: Partial<SystemArchitectState>;
}
