"use client";

import React, { useEffect, useState, useRef } from "react";
import { ServicesPack, Service } from "@/types/systemDesign";

interface EditableService extends Service {
  selected: boolean;
  editing: boolean;
}

interface ServicesEditorProps {
  initialServices: ServicesPack;
  selectedServiceNames: string[] | null;
  onChange: (updated: ServicesPack, selectedServiceNames: string[]) => void;
}

export const ServicesEditor: React.FC<ServicesEditorProps> = ({
  initialServices,
  selectedServiceNames,
  onChange,
}) => {
  const [services, setServices] = useState<EditableService[]>([]);

  const prevServicesRef = useRef<ServicesPack | null>(null);

  useEffect(() => {
    if (prevServicesRef.current === initialServices) return;
    prevServicesRef.current = initialServices;
  
    setServices(
      initialServices.services.map((s) => ({
        ...s,
        selected:
          selectedServiceNames === null || selectedServiceNames === undefined
            ? true
            : selectedServiceNames.includes(s.name),
        editing: false,
      }))
    );
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialServices]);

  const syncParent = (updated: EditableService[]) => {
    setServices(updated);

    const plainServices: Service[] = updated.map(
      ({ selected, editing, ...rest }) => rest
    );
    const selectedNames = updated
      .filter((s) => s.selected)
      .map((s) => s.name);

    onChange({ services: plainServices }, selectedNames);
  };

  const toggleSelection = (name: string) => {
    const updated = services.map((s) =>
      s.name === name ? { ...s, selected: !s.selected } : s
    );
    syncParent(updated);
  };

  const toggleEditing = (name: string) => {
    const updated = services.map((s) =>
      s.name === name ? { ...s, editing: !s.editing } : s
    );
    syncParent(updated);
  };

  const updateDescription = (name: string, newText: string) => {
    const updated = services.map((s) =>
      s.name === name ? { ...s, description: newText } : s
    );
    syncParent(updated);
  };

  const updateAPIDescription = (
    serviceName: string,
    apiName: string,
    newText: string
  ) => {
    const updated = services.map((s) => {
      if (s.name !== serviceName) return s;
      return {
        ...s,
        apis: s.apis.map((api) =>
          api.name === apiName ? { ...api, description: newText } : api
        ),
      };
    });
    syncParent(updated);
  };

  return (
    <div className="space-y-4">
      <div className="mb-2 flex items-center justify-between">
        <div className="space-y-1">
          <h3 className="text-sm font-semibold text-gray-100">Services</h3>
          <p className="text-xs text-gray-400">
            Select the services you want to carry into flow design.
          </p>
        </div>
        <div className="space-x-2 text-xs">
          <button
            type="button"
            className="rounded-md border border-gray-500 px-2 py-1 text-gray-100 hover:bg-gray-700"
            onClick={() => {
              const updated = services.map((s) => ({ ...s, selected: true }));
              syncParent(updated);
            }}
          >
            Select all
          </button>
          <button
            type="button"
            className="rounded-md border border-gray-500 px-2 py-1 text-gray-100 hover:bg-gray-700"
            onClick={() => {
              const updated = services.map((s) => ({ ...s, selected: false }));
              syncParent(updated);
            }}
          >
            Deselect all
          </button>
        </div>
      </div>
      <div className="space-y-3">
        {services.map((service) => (
          <div
            key={service.name}
            className="space-y-2 rounded-md border border-gray-700 bg-gray-900 p-3"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={service.selected}
                  onChange={() => toggleSelection(service.name)}
                />
                <span className="text-sm font-semibold text-gray-100">
                  {service.name}
                </span>
              </div>
            </div>

            {service.editing ? (
              <textarea
                className="w-full rounded-md border border-gray-600 bg-gray-950 p-1 text-xs text-gray-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
                rows={2}
                value={service.description}
                onChange={(e) =>
                  updateDescription(service.name, e.target.value)
                }
              />
            ) : (
              <p className="text-xs text-gray-200">{service.description}</p>
            )}

            <div className="mt-2 space-y-1">
              <p className="text-xs font-semibold text-gray-300">
                Owns entities:{" "}
                <span className="font-normal text-gray-400">
                  {service.owns_entities.join(", ") || "none"}
                </span>
              </p>
            </div>

            <div className="mt-2 space-y-1">
              <p className="text-xs font-semibold text-gray-300">APIs</p>
              {service.apis.map((api) => (
                <div
                  key={api.name}
                  className="flex items-start gap-2 rounded border border-gray-800 bg-gray-950 p-2"
                >
                  <div className="w-1/4 text-xs font-mono text-gray-400">
                    <span className="rounded bg-blue-700 px-1 text-[10px] uppercase text-white">
                      {api.method}
                    </span>{" "}
                    {api.path}
                  </div>
                  <div className="flex-1">
                    <p className="text-xs font-semibold text-gray-300">
                      {api.name}
                    </p>
                    <textarea
                      className="mt-1 w-full rounded-md border border-gray-700 bg-gray-950 p-1 text-xs text-gray-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
                      rows={2}
                      value={api.description}
                      onChange={(e) =>
                        updateAPIDescription(
                          service.name,
                          api.name,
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
