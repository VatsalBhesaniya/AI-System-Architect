"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useProjectsStore } from "@/store/projectsStore";
import { useSystemArchitectStore } from "@/store/systemArchitectStore";
import { Project } from "@/types/project";
import { CreateProjectModal } from "@/components/shared/CreateProjectModal";

const STAGE_LABELS: Record<number, string> = {
  0: "Not started",
  1: "Requirements",
  2: "Domain Model",
  3: "Services",
  4: "Flows – Complete",
};

const STAGE_COLORS: Record<number, string> = {
  0: "text-gray-500",
  1: "text-blue-400",
  2: "text-purple-400",
  3: "text-yellow-400",
  4: "text-green-400",
};

const DashboardPage: React.FC = () => {
  const router = useRouter();
  const {
    projects,
    createProject,
    deleteProject,
    renameProject,
    setActiveProject,
    _hasHydrated,
  } = useProjectsStore();
  const { resetAll, loadSnapshot } = useSystemArchitectStore();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState<string>("");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [openingId, setOpeningId] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);

  const handleNewProjectClick = () => {
    setShowModal(true);
  };

  const handleCreateProject = (name: string) => {
    setShowModal(false);
    setCreating(true);
    resetAll();
    const project = createProject(name);
    setActiveProject(project.id);
    router.push("/system-architect/stage1");
  };

  const handleModalCancel = () => {
    setShowModal(false);
  };

  const handleOpenProject = (project: Project) => {
    setOpeningId(project.id);
    resetAll();
    if (project.state) {
      loadSnapshot(project.state);
    }
    setActiveProject(project.id);

    // Navigate to last completed stage, or stage 1 if nothing completed
    const stage = project.completedStage;
    if (stage >= 4) {
      router.push("/system-architect/stage4");
    } else if (stage >= 3) {
      router.push("/system-architect/stage3");
    } else if (stage >= 2) {
      router.push("/system-architect/stage2");
    } else {
      router.push("/system-architect/stage1");
    }
  };

  const handleStartRename = (project: Project) => {
    setEditingId(project.id);
    setEditingName(project.name);
  };

  const handleSaveRename = (id: string) => {
    if (editingName.trim()) {
      renameProject(id, editingName.trim());
    }
    setEditingId(null);
    setEditingName("");
  };

  const handleDeleteConfirm = (id: string) => {
    deleteProject(id);
    setDeletingId(null);
  };

  const formatDate = (iso: string) => {
    return new Date(iso).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  // Loading state
  if (!_hasHydrated) {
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
          <p className="text-sm text-gray-400">Loading projects...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-950 p-8">
      {/* Modal */}
      {showModal && (
        <CreateProjectModal
          onConfirm={handleCreateProject}
          onCancel={handleModalCancel}
        />
      )}

      {/* Header */}
      <header className="mb-8">
        <h1 className="text-2xl font-bold text-gray-100">
          AI System Architect
        </h1>
        <p className="mt-1 text-sm text-gray-400">
          Design production-ready system architectures with AI assistance.
        </p>
      </header>

      {/* Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {/* Create new project card */}
        <button
          type="button"
          className="flex min-h-40 flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-gray-600 bg-gray-900 p-6 text-gray-400 transition hover:border-blue-500 hover:bg-gray-800 hover:text-blue-400 disabled:cursor-not-allowed disabled:opacity-40"
          onClick={handleNewProjectClick}
          disabled={creating || openingId !== null}
        >
          {creating ? (
              <>
                <svg
                  className="h-6 w-6 animate-spin text-blue-400"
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
                <span className="text-sm font-medium text-blue-400">
                  Opening...
                </span>
              </>
            ) : (
              <>
                <span className="text-3xl font-light">+</span>
                <span className="text-sm font-medium">New project</span>
              </>
            )}
        </button>

        {/* Project cards */}
        {projects
          .filter((p) => !(creating && p.id === projects[0]?.id)).map((project) => (
          <div
            key={project.id}
            className="relative flex min-h-40 flex-col justify-between rounded-lg border border-gray-700 bg-gray-900 p-4 transition hover:border-gray-500"
          >
            {/* Project name */}
            <div>
              {editingId === project.id ? (
                <input
                  autoFocus
                  className="w-full rounded border border-blue-500 bg-gray-800 px-2 py-1 text-sm font-semibold text-gray-100 focus:outline-none"
                  value={editingName}
                  onChange={(e) => setEditingName(e.target.value)}
                  onBlur={() => handleSaveRename(project.id)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleSaveRename(project.id);
                    if (e.key === "Escape") setEditingId(null);
                  }}
                />
              ) : (
                <h2
                  className="cursor-pointer text-sm font-semibold text-gray-100 hover:text-blue-400"
                  onClick={() => handleStartRename(project)}
                  title="Click to rename"
                >
                  {project.name}
                </h2>
              )}

              {/* Idea preview */}
              {project.state?.idea && (
                <p className="mt-1 line-clamp-2 text-xs text-gray-400">
                  {project.state.idea}
                </p>
              )}
            </div>

            {/* Stage progress + date */}
            <div className="mt-4 space-y-2">
              <div className="flex items-center gap-2">
                <span
                  className={`text-xs font-semibold ${
                    STAGE_COLORS[project.completedStage]
                  }`}
                >
                  {project.completedStage === 0
                    ? "Not started"
                    : `Stage ${project.completedStage}: ${STAGE_LABELS[project.completedStage]}`
                  }
                </span>
              </div>

              {/* Progress bar */}
              <div className="h-1.5 w-full rounded-full bg-gray-700">
                <div
                  className="h-1.5 rounded-full bg-blue-500 transition-all"
                  style={{
                    width: `${(project.completedStage / 4) * 100}%`,
                  }}
                />
              </div>

              <p className="text-xs text-gray-500">
                Updated {formatDate(project.updatedAt)}
              </p>
            </div>

            {/* Actions */}
            <div className="mt-3 flex gap-2">
              <button
                type="button"
                className="flex-1 rounded-md bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-500"
                onClick={() => handleOpenProject(project)}
              >
                Open
              </button>
              {deletingId === project.id ? (
                <div className="flex gap-1">
                  <button
                    type="button"
                    className="rounded-md border border-red-500 px-2 py-1.5 text-xs font-semibold text-red-400 hover:bg-red-500/10"
                    onClick={() => handleDeleteConfirm(project.id)}
                  >
                    Confirm
                  </button>
                  <button
                    type="button"
                    className="rounded-md border border-gray-600 px-2 py-1.5 text-xs text-gray-400 hover:bg-gray-700"
                    onClick={() => setDeletingId(null)}
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  className="rounded-md border border-gray-600 px-2 py-1.5 text-xs text-gray-400 hover:border-red-500 hover:text-red-400"
                  onClick={() => setDeletingId(project.id)}
                >
                  Delete
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Empty state */}
      {projects.length === 0 && (
        <div className="mt-16 flex flex-col items-center justify-center gap-3 text-center">
          <p className="text-lg font-semibold text-gray-400">
            No projects yet
          </p>
          <p className="text-sm text-gray-500">
            Click "New project" to start designing your first system
            architecture.
          </p>
        </div>
      )}
    </div>
  );
};

export default DashboardPage;