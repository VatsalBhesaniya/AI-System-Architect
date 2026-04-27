import {
  DomainModelPack,
  ServicesPack,
  FlowsPack,
  Flow,
  FlowStep,
} from "@/types/systemDesign";
import { Node, Edge, Position } from "@xyflow/react";

export type DiagramMode = "all" | "single";

export interface DiagramInput {
  domainModel: DomainModelPack | null;
  services: ServicesPack | null;
  flows: FlowsPack | null;
  mode: DiagramMode;
  activeFlowName?: string | null;
}

export interface DiagramOutput {
  nodes: Node[];
  edges: Edge[];
}

const ENTITY_COLOR = "#3b82f6"; // blue
const SERVICE_COLOR = "#a855f7"; // purple
const FLOW_NAME_COLOR = "#ffb981"; // green;
const FLOW_STEP_COLOR = "#22c55e"; // green;

const ENTITY_LAYER_X = 0;
const SERVICE_LAYER_X = 400;
const FLOW_LAYER_X = 800;

const LAYER_VERTICAL_GAP = 240;
const FLOW_STEP_VERTICAL_GAP = 80;

export function generateSystemDiagram({
  domainModel,
  services,
  flows,
  mode,
  activeFlowName,
}: DiagramInput): DiagramOutput {
  if (!domainModel || !services || !flows) {
    return { nodes: [], edges: [] };
  }

  const nodes: Node[] = [];
  const edges: Edge[] = [];

  // ---- Entities (Layer 1, blue) ----
  const entityNames = domainModel.entities.map((e) => e.name);
  entityNames.forEach((name, index) => {
    const entity = domainModel.entities.find((e) => e.name === name);
    nodes.push({
      id: `entity-${name}`,
      position: {
        x: ENTITY_LAYER_X,
        y: index * LAYER_VERTICAL_GAP,
      },
      data: {
        label: name,
        type: "entity",
        description: entity?.description ?? "",
      },
      sourcePosition: Position.Right,
      targetPosition: Position.Left,
      style: {
        borderRadius: 8,
        padding: 8,
        border: `1px solid ${ENTITY_COLOR}`,
        background: "#020617",
        color: ENTITY_COLOR,
        fontSize: 12,
        width: "auto",
      },
    });
  });

  // ---- Services (Layer 2, purple) ----
  const serviceNames = services.services.map((s) => s.name);
  serviceNames.forEach((name, index) => {
    const svc = services.services.find((s) => s.name === name);
    nodes.push({
      id: `service-${name}`,
      position: {
        x: SERVICE_LAYER_X,
        y: index * LAYER_VERTICAL_GAP,
      },
      data: {
        label: name,
        type: "service",
        description: svc?.description ?? "",
      },
      sourcePosition: Position.Right,
      targetPosition: Position.Left,
      style: {
        borderRadius: 8,
        padding: 8,
        border: `1px solid ${SERVICE_COLOR}`,
        background: "#020617",
        color: SERVICE_COLOR,
        fontSize: 12,
        wordWrap: "break-word",
        width: "auto",
      },
    });

    // Entity → Service edges based on owns_entities
    (svc?.owns_entities ?? []).forEach((entityName) => {
      if (!entityNames.includes(entityName)) return;
      edges.push({
        id: `edge-entity-${entityName}-service-${name}`,
        source: `entity-${entityName}`,
        target: `service-${name}`,
        label: "owns",
        style: { stroke: "#64748b" },
        markerEnd: {
          type: "arrowclosed",
        },
      });
    });
  });

  // ---- Flows & flow steps (Layer 3, green) ----
  const visibleFlows = getVisibleFlows(flows, mode, activeFlowName);
  const allFlows = flows.flows;

  visibleFlows.forEach((flow, flowIndex) => {
    const baseY = flowIndex * LAYER_VERTICAL_GAP * 2;

    nodes.push({
      id: `flow-${flow.name}`,
      position: {
        x: FLOW_LAYER_X + (flowIndex * 300),
        y: baseY - FLOW_STEP_VERTICAL_GAP,
      },
      data: {
        label: flow.name,
        type: "flow",
        description: flow.description,
      },

      sourcePosition: Position.Right,
      targetPosition: Position.Left,
      style: {
        borderRadius: 8,
        padding: 8,
        border: `1px solid ${FLOW_NAME_COLOR}`,
        background: "#020617",
        color: FLOW_NAME_COLOR,
        fontSize: 14,
        width: "auto",
      },
    });

    // Steps as nodes + edges between services
    const sortedSteps = [...flow.steps].sort(
      (a, b) => a.order - b.order
    ) as FlowStep[];

    sortedSteps.forEach((step, stepIndex) => {
      const stepNodeId = `flow-${flow.name}-step-${step.order}`;
      const y = baseY + stepIndex * FLOW_STEP_VERTICAL_GAP;

      nodes.push({
        id: stepNodeId,
        position: {
          x: FLOW_LAYER_X + (flowIndex * 300),
          y,
        },
        data: {
          label: `${step.order}. ${step.service}`,
          type: "flowStep",
          action: step.action,
          flowName: flow.name,
        },
        sourcePosition: Position.Right,
        targetPosition: Position.Left,
        style: {
          borderRadius: 8,
          padding: 8,
          border: `1px solid ${FLOW_STEP_COLOR}`,
          background: "#052e16",
          color: FLOW_STEP_COLOR,
          fontSize: 12,
          width: "auto",
        },
      });

      // Service → flow step edge (shows which service performs this step)
      if (serviceNames.includes(step.service)) {
        edges.push({
          id: `edge-service-${step.service}-flow-${flow.name}-step-${step.order}`,
          source: `service-${step.service}`,
          target: stepNodeId,
          label: `step ${step.order}`,
          style: { stroke: "#16a34a" },
          markerEnd: {
            type: "arrowclosed",
          },
        });
      }

      // Previous step service → this step service (flow path)
      if (stepIndex > 0) {
        const prev = sortedSteps[stepIndex - 1];
        if (
          serviceNames.includes(prev.service) &&
          serviceNames.includes(step.service)
        ) {
          edges.push({
            id: `edge-flow-${flow.name}-svc-${prev.service}-to-${step.service}-step-${step.order}`,
            source: `service-${prev.service}`,
            target: `service-${step.service}`,
            label: `${prev.order}→${step.order}`,
            style: {
              stroke: "#22c55e",
              strokeWidth: 2,
            },
            markerEnd: {
              type: "arrowclosed",
            },
          });
        }
      }
    });
  });

  if (mode === "single" && activeFlowName) {
    const activeIds = new Set<string>();
    allFlows.forEach((flow) => {
        if (flow.name !== activeFlowName) return;
        activeIds.add(`flow-${flow.name}`);
        flow.steps.forEach((s) => {
        activeIds.add(`flow-${flow.name}-step-${s.order}`);
        activeIds.add(`service-${s.service}`);
        });
    });

    nodes.forEach((n) => {
        const nodeType = (n.data as any)?.type;
        const baseStyle = n.style ?? {};

        // Entities always stay fully visible
        if (nodeType === "entity") {
        n.style = {
            ...baseStyle,
            opacity: 1,
        };
        return;
        }

        const isActive = activeIds.has(n.id);
        n.style = {
        ...baseStyle,
        opacity: isActive ? 1 : 0.25,
        };
    });

    edges.forEach((e) => {
        const isActive =
        activeIds.has(e.source as string) || activeIds.has(e.target as string);
        const baseStyle = e.style ?? {};
        e.style = {
        ...baseStyle,
        opacity: isActive ? 1 : 0.15,
        };
    });
    }

  return { nodes, edges };
}

function getVisibleFlows(
  flows: FlowsPack,
  mode: DiagramMode,
  activeFlowName?: string | null
): Flow[] {
  if (mode === "single" && activeFlowName) {
    return flows.flows.filter((f) => f.name === activeFlowName);
  }
  return flows.flows;
}
