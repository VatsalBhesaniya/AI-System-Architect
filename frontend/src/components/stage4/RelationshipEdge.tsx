"use client";

import { memo } from "react";
import {
  BaseEdge,
  EdgeLabelRenderer,
  getSmoothStepPath,
  type EdgeProps,
} from "@xyflow/react";

export const RelationshipEdge = memo(
  (props: EdgeProps) => {
    const {
      id,
      sourceX,
      sourceY,
      targetX,
      targetY,
      sourcePosition,
      targetPosition,
      style,
      markerEnd,
      label,
      data,
    } = props;

    const offsetIndex = (data as any)?.offsetIndex ?? 0;

    // fan edges horizontally based on index
    const horizontalOffset = 20 + (offsetIndex % 5) * 12;
    const direction = offsetIndex % 2 === 0 ? 1 : -1;

    const [edgePath, labelX, labelY] = getSmoothStepPath({
      sourceX,
      sourceY,
      sourcePosition,
      targetX,
      targetY,
      targetPosition,
      borderRadius: 40,
      offset: direction * horizontalOffset,
    });

    return (
      <>
        <BaseEdge id={id} path={edgePath} style={style} markerEnd={markerEnd} />
        {label && (
          <EdgeLabelRenderer>
            <div
              style={{
                position: "absolute",
                transform: `translate(-50%, -50%) translate(0px, ${
                  offsetIndex % 2 === 0 ? -8 : 8
                }px)`,
                left: labelX,
                top: labelY,
                pointerEvents: "none",
              }}
              className="rounded bg-slate-900/90 px-1.5 py-0.5 text-[10px] text-slate-100 shadow-sm border border-slate-600"
            >
              {label}
            </div>
          </EdgeLabelRenderer>
        )}
      </>
    );
  }
);
