"use client";

import React, { useEffect, useState, useRef } from "react";
import {
  DomainModelPack,
  DomainEntity,
  Relationship,
} from "@/types/systemDesign";

interface EditableEntity extends DomainEntity {
  selected: boolean;
  editing: boolean;
}

interface EditableRelationship extends Relationship {
  selected: boolean;
  editing: boolean;
}

interface DomainModelEditorProps {
  initialModel: DomainModelPack;
  selectedEntityNames: string[] | null;
  selectedRelationshipNames: string[] | null;
  onChange: (
    updated: DomainModelPack,
    selectedEntityNames: string[],
    selectedRelationshipNames: string[]
  ) => void;
}

export const DomainModelEditor: React.FC<DomainModelEditorProps> = ({
  initialModel,
  selectedEntityNames,
  selectedRelationshipNames,
  onChange,
}) => {
  const [entities, setEntities] = useState<EditableEntity[]>([]);
  const [relationships, setRelationships] = useState<
    EditableRelationship[]
  >([]);

  const prevModelRef = useRef<DomainModelPack | null>(null);

  useEffect(() => {
    if (prevModelRef.current === initialModel) return;
    prevModelRef.current = initialModel;

    setEntities(
      initialModel.entities.map((e) => ({
        ...e,
        selected:
          selectedEntityNames === null || selectedEntityNames === undefined
            ? true
            : selectedEntityNames.includes(e.name),
        editing: false,
      }))
    );
    setRelationships(
      initialModel.relationships.map((r) => ({
        ...r,
        selected:
          selectedRelationshipNames === null ||
          selectedRelationshipNames === undefined
            ? true
            : selectedRelationshipNames.includes(r.name),
        editing: false,
      }))
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialModel]);

  const syncParent = (
    ents: EditableEntity[],
    rels: EditableRelationship[]
  ) => {
    setEntities(ents);
    setRelationships(rels);

    const plainEntities: DomainEntity[] = ents.map(
      ({ selected, editing, ...rest }) => rest
    );
    const plainRelationships: Relationship[] = rels.map(
      ({ selected, editing, ...rest }) => rest
    );

    const selectedNames = ents.filter((e) => e.selected).map((e) => e.name);
    const selectedRelNames = rels
      .filter((r) => r.selected)
      .map((r) => r.name);

    onChange(
      {
        entities: plainEntities,
        relationships: plainRelationships,
      },
      selectedNames,
      selectedRelNames
    );
  };

  const toggleEntitySelection = (name: string) => {
    const updated = entities.map((e) =>
      e.name === name ? { ...e, selected: !e.selected } : e
    );
    syncParent(updated, relationships);
  };

  const updateEntityDescription = (name: string, newText: string) => {
    const updated = entities.map((e) =>
      e.name === name ? { ...e, description: newText } : e
    );
    syncParent(updated, relationships);
  };

  const updateFieldDescription = (
    entityName: string,
    fieldName: string,
    newText: string
  ) => {
    const updated = entities.map((e) => {
      if (e.name !== entityName) return e;
      return {
        ...e,
        fields: e.fields.map((f) =>
          f.name === fieldName ? { ...f, description: newText } : f
        ),
      };
    });
    syncParent(updated, relationships);
  };

  const toggleRelationshipSelection = (name: string) => {
    const updated = relationships.map((r) =>
      r.name === name ? { ...r, selected: !r.selected } : r
    );
    syncParent(entities, updated);
  };

  const updateRelationshipDescription = (name: string, newText: string) => {
    const updated = relationships.map((r) =>
      r.name === name ? { ...r, description: newText } : r
    );
    syncParent(entities, updated);
  };

  return (
    <div className="space-y-6">
      {/* Entities */}
      <section>
        <div className="mb-2 flex items-center justify-between">
          <div className="space-y-1">
            <h3 className="text-sm font-semibold text-gray-100">
              Entities
            </h3>
            <p className="text-xs text-gray-400">
              Select the core entities you want to carry into service
              design.
            </p>
          </div>
          <div className="space-x-2 text-xs">
            <button
              type="button"
              className="rounded-md border border-gray-500 px-2 py-1 text-gray-100 hover:bg-gray-700"
              onClick={() => {
                const updated = entities.map((e) => ({ ...e, selected: true }));
                syncParent(updated, relationships);
              }}
            >
              Select all
            </button>
            <button
              type="button"
              className="rounded-md border border-gray-500 px-2 py-1 text-gray-100 hover:bg-gray-700"
              onClick={() => {
                const updated = entities.map((e) => ({ ...e, selected: false }));
                syncParent(updated, relationships);
              }}
            >
              Deselect all
            </button>
          </div>
        </div>
        <div className="space-y-3">
          {entities.map((entity) => (
            <div
              key={entity.name}
              className="space-y-2 rounded-md border border-gray-700 bg-gray-900 p-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={entity.selected}
                    onChange={() => toggleEntitySelection(entity.name)}
                  />
                  <span className="text-sm font-semibold text-gray-100">
                    {entity.name}
                  </span>
                </div>
              </div>

              {entity.editing ? (
                <textarea
                  className="w-full rounded-md border border-gray-600 bg-gray-950 p-1 text-xs text-gray-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  rows={2}
                  value={entity.description}
                  onChange={(e) =>
                    updateEntityDescription(entity.name, e.target.value)
                  }
                />
              ) : (
                <p className="text-xs text-gray-200">
                  {entity.description}
                </p>
              )}

              <div className="mt-2 space-y-1">
                <p className="text-xs font-semibold text-gray-300">
                  Fields
                </p>
                {entity.fields.map((field) => (
                  <div
                    key={field.name}
                    className="flex items-start gap-2 rounded border border-gray-800 bg-gray-950 p-2"
                  >
                    <div className="w-1/4 text-xs font-mono text-gray-400">
                      {field.name} : {field.type}
                      {field.is_key && (
                        <span className="ml-1 rounded bg-emerald-700 px-1 text-[10px] uppercase text-white">
                          key
                        </span>
                      )}
                    </div>
                    <textarea
                      className="flex-1 rounded-md border border-gray-700 bg-gray-950 p-1 text-xs text-gray-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
                      rows={2}
                      value={field.description}
                      onChange={(e) =>
                        updateFieldDescription(
                          entity.name,
                          field.name,
                          e.target.value
                        )
                      }
                    />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Relationships */}
      <section>
        <div className="mb-2 flex items-center justify-between">
          <div className="space-y-1">
            <h3 className="text-sm font-semibold text-gray-100">
              Relationships
            </h3>
            <p className="text-xs text-gray-400">
              Review and adjust relationships between entities.
            </p>
          </div>
          <div className="space-x-2 text-xs">
            <button
              type="button"
              className="rounded-md border border-gray-500 px-2 py-1 text-gray-100 hover:bg-gray-700"
              onClick={() => {
                const updated = relationships.map((r) => ({ ...r, selected: true }));
                syncParent(entities, updated);
              }}
            >
              Select all
            </button>
            <button
              type="button"
              className="rounded-md border border-gray-500 px-2 py-1 text-gray-100 hover:bg-gray-700"
              onClick={() => {
                const updated = relationships.map((r) => ({ ...r, selected: false }));
                syncParent(entities, updated);
              }}
            >
              Deselect all
            </button>
          </div>
        </div>
        <div className="space-y-3">
          {relationships.map((rel) => (
            <div
              key={rel.name}
              className="space-y-1 rounded-md border border-gray-700 bg-gray-900 p-3"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs text-gray-200">
                  <input
                    type="checkbox"
                    checked={rel.selected}
                    onChange={() => toggleRelationshipSelection(rel.name)}
                  />
                  <span className="font-mono text-gray-300">
                    {rel.name}
                  </span>
                  <span className="text-gray-500">
                    {rel.from_entity} → {rel.to_entity} (
                    {rel.cardinality})
                  </span>
                </div>
              </div>
              {rel.editing ? (
                <textarea
                  className="w-full rounded-md border border-gray-600 bg-gray-950 p-1 text-xs text-gray-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  rows={2}
                  value={rel.description}
                  onChange={(e) =>
                    updateRelationshipDescription(rel.name, e.target.value)
                  }
                />
              ) : (
                <p className="text-xs text-gray-200">
                  {rel.description}
                </p>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
