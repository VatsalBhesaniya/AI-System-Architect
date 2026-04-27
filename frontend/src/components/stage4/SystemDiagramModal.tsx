"use client";

import React from "react";
import {
  ReactFlow,
  Background,
  Controls,
  type Node,
  type Edge,
  BackgroundVariant,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { useSystemArchitectStore } from "@/store/systemArchitectStore";
import { generateSystemDiagram, DiagramMode } from "@/lib/diagramGenerator";
import { RelationshipEdge } from "@/components/stage4/RelationshipEdge";

interface SystemDiagramModalProps {
  open: boolean;
  onClose: () => void;
}

export const SystemDiagramModal: React.FC<SystemDiagramModalProps> = ({
  open,
  onClose,
}) => {
  // All hooks run unconditionally at the top
  const domainModel = useSystemArchitectStore((s) => s.domainModel);
  const services = useSystemArchitectStore((s) => s.services);
  const flows = useSystemArchitectStore((s) => s.flows);

  const [mode, setMode] = React.useState<DiagramMode>("all");
  const [activeFlowName, setActiveFlowName] = React.useState<string | null>(
    null
  );

  // If modal is closed, render nothing (hooks above still ran)
  if (!open) {
    return null;
  }

  const hasAllData = !!domainModel && !!services && !!flows;

  let flowNames: string[] = [];
  let effectiveActiveFlow: string | null = null;
  let nodes: Node[] = [];
  let edges: Edge[] = [];

  if (hasAllData) {
    flowNames = flows!.flows.map((f) => f.name);

    // derive effectiveActiveFlow without effects:
    if (mode === "single") {
      if (activeFlowName && flowNames.includes(activeFlowName)) {
        effectiveActiveFlow = activeFlowName;
      } else {
        effectiveActiveFlow = flowNames[0] ?? null;
      }
    } else {
      effectiveActiveFlow = null;
    }

    const result = generateSystemDiagram({
      domainModel: domainModel!,
      services: services!,
      flows: flows!,
      mode,
      activeFlowName: effectiveActiveFlow,
    });
    nodes = result.nodes;
    edges = result.edges;
  }

  const edgeTypes = {
    relationship: RelationshipEdge,
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/80">
      <div className="flex h-[90vh] w-[95vw] flex-col overflow-hidden rounded-xl border border-gray-800 bg-gray-950 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-800 px-5 py-3">
          <div>
            <h2 className="text-sm font-semibold text-gray-100">
              System Design Diagram
            </h2>
            <p className="text-xs text-gray-400">
              Entities (blue), services (purple), and flows (green).
            </p>
          </div>

          <div className="flex items-center gap-4 text-xs">
            <div className="flex items-center gap-1">
              <span className="text-gray-400">View:</span>
              <button
                type="button"
                className={`rounded-md px-2 py-1 ${
                  mode === "all"
                    ? "border border-green-500 text-green-300"
                    : "border border-gray-700 text-gray-300"
                }`}
                onClick={() => setMode("all")}
              >
                All flows
              </button>
              <button
                type="button"
                className={`rounded-md px-2 py-1 ${
                  mode === "single"
                    ? "border border-green-500 text-green-300"
                    : "border border-gray-700 text-gray-300"
                }`}
                onClick={() => setMode("single")}
                disabled={!hasAllData || flowNames.length === 0}
              >
                Single flow
              </button>
            </div>

            {mode === "single" && hasAllData && flowNames.length > 0 && (
              <div className="flex items-center gap-1">
                <span className="text-gray-400">Flow:</span>
                <select
                  className="rounded-md border border-gray-700 bg-gray-900 px-2 py-1 text-xs text-gray-100"
                  value={effectiveActiveFlow ?? ""}
                  onChange={(e) =>
                    setActiveFlowName(e.target.value || null)
                  }
                >
                  {flowNames.map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <button
              type="button"
              className="rounded-md border border-gray-600 px-3 py-1.5 text-xs font-semibold text-gray-200 hover:bg-gray-800"
              onClick={onClose}
            >
              Close
            </button>
          </div>
        </div>

        {/* Canvas or empty-state */}
        <div className="relative flex-1 bg-slate-950">
          {hasAllData ? (
            <ReactFlow
              nodes={nodes}
              edges={edges}
              fitView
              colorMode="dark"
              proOptions={{ hideAttribution: true }}
              minZoom={0.1}   // allow zooming out more
              maxZoom={1.5}
              edgeTypes={edgeTypes}
            >
              <Background
                variant={BackgroundVariant.Dots}
                gap={16}
                size={1}
                className="bg-slate-950!"
              />
              <Controls
                showInteractive={false}
                className="bg-slate-900! text-slate-100! border-slate-700!"
              />
            </ReactFlow>
          ) : (
            <div className="flex h-full items-center justify-center px-6 text-center text-xs text-gray-400">
              Generate a domain model, services, and flows first to see the
              system diagram.
            </div>
          )}

          <div className="pointer-events-none absolute bottom-2 left-4 rounded-md bg-black/60 px-3 py-1.5 text-[11px] text-gray-300">
            Zoom with mouse wheel, drag to pan. Hover nodes for details.
          </div>
        </div>
      </div>
    </div>
  );
};
