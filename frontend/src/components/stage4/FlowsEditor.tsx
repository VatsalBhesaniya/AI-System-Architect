"use client";

import React, { useEffect, useState, useRef } from "react";
import { FlowsPack, Flow } from "@/types/systemDesign";

interface EditableFlow extends Flow {
  selected: boolean;
  editing: boolean;
}

interface FlowsEditorProps {
  initialFlows: FlowsPack;
  selectedFlowNames: string[] | null;
  onChange: (updated: FlowsPack, selectedFlowNames: string[]) => void;
}

export const FlowsEditor: React.FC<FlowsEditorProps> = ({
  initialFlows,
  selectedFlowNames,
  onChange,
}) => {
  const [flows, setFlows] = useState<EditableFlow[]>([]);

  const prevFlowsRef = useRef<FlowsPack | null>(null);

  useEffect(() => {
    // Only reinitialize if initialFlows is a different object
    if (prevFlowsRef.current === initialFlows) return;
    prevFlowsRef.current = initialFlows;

    setFlows(
      initialFlows.flows.map((f) => ({
        ...f,
        selected:
          selectedFlowNames === null || selectedFlowNames === undefined
            ? true
            : selectedFlowNames.includes(f.name),
        editing: false,
      }))
    );
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialFlows]);

  const syncParent = (updated: EditableFlow[]) => {
    setFlows(updated);

    const plainFlows: Flow[] = updated.map(
      ({ selected, editing, ...rest }) => rest
    );
    const selectedNames = updated
      .filter((f) => f.selected)
      .map((f) => f.name);

    onChange({ flows: plainFlows }, selectedNames);
  };

  const toggleSelection = (name: string) => {
    const updated = flows.map((f) =>
      f.name === name ? { ...f, selected: !f.selected } : f
    );
    syncParent(updated);
  };

  const updateDescription = (name: string, newText: string) => {
    const updated = flows.map((f) =>
      f.name === name ? { ...f, description: newText } : f
    );
    syncParent(updated);
  };

  const updateStepAction = (
    flowName: string,
    stepOrder: number,
    newAction: string
  ) => {
    const updated = flows.map((f) => {
      if (f.name !== flowName) return f;
      return {
        ...f,
        steps: f.steps.map((step) =>
          step.order === stepOrder ? { ...step, action: newAction } : step
        ),
      };
    });
    syncParent(updated);
  };

  return (
    <div className="space-y-4">
      <div className="mb-2 flex items-center justify-between">
        <div className="space-y-1">
          <h3 className="text-sm font-semibold text-gray-100">Flows</h3>
          <p className="text-xs text-gray-400">
          Review the main user/system flows showing how services interact.
          </p>
        </div>
        <div className="space-x-2 text-xs">
          <button
          type="button"
          className="rounded-md border border-gray-500 px-2 py-1 text-gray-100 hover:bg-gray-700"
          onClick={() => {
              const updated = flows.map((f) => ({ ...f, selected: true }));
              syncParent(updated);
          }}
          >
          Select all
          </button>
          <button
          type="button"
          className="rounded-md border border-gray-500 px-2 py-1 text-gray-100 hover:bg-gray-700"
          onClick={() => {
              const updated = flows.map((f) => ({ ...f, selected: false }));
              syncParent(updated);
          }}
          >
          Deselect all
          </button>
        </div>
      </div>
      <div className="space-y-3">
        {flows.map((flow) => (
          <div
            key={flow.name}
            className="space-y-2 rounded-md border border-gray-700 bg-gray-900 p-3"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={flow.selected}
                  onChange={() => toggleSelection(flow.name)}
                />
                <span className="text-sm font-semibold text-gray-100">
                  {flow.name}
                </span>
              </div>
            </div>

            {flow.editing ? (
              <textarea
                className="w-full rounded-md border border-gray-600 bg-gray-950 p-1 text-xs text-gray-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
                rows={2}
                value={flow.description}
                onChange={(e) =>
                  updateDescription(flow.name, e.target.value)
                }
              />
            ) : (
              <p className="text-xs text-gray-200">{flow.description}</p>
            )}

            <div className="mt-2 space-y-1">
              <p className="text-xs font-semibold text-gray-300">
                Trigger:{" "}
                <span className="font-normal text-gray-400">
                  {flow.trigger}
                </span>
              </p>
            </div>

            <div className="mt-2 space-y-1">
              <p className="text-xs font-semibold text-gray-300">Steps</p>
              {flow.steps.map((step) => (
                <div
                  key={step.order}
                  className="flex items-start gap-2 rounded border border-gray-800 bg-gray-950 p-2"
                >
                  <div className="w-16 text-xs font-mono text-gray-400">
                    Step {step.order}
                  </div>
                  <div className="flex-1 space-y-1">
                    <p className="text-xs font-semibold text-gray-300">
                      {step.service}
                    </p>
                    <textarea
                      className="w-full rounded-md border border-gray-700 bg-gray-950 p-1 text-xs text-gray-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
                      rows={2}
                      value={step.action}
                      onChange={(e) =>
                        updateStepAction(
                          flow.name,
                          step.order,
                          e.target.value
                        )
                      }
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
