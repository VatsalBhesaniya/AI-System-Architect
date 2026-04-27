from schemas.requirements import RequirementsPack

def build_domain_model_prompt(idea: str, reqs: RequirementsPack) -> str:
    reqs_json = reqs.model_dump_json(indent=2)

    return f"""
You are a senior software architect.

Your ONLY job is to output a valid JSON domain model.

Follow this JSON schema shape exactly:

DOMAIN_MODEL_SCHEMA
{{
  "entities": [
    {{
      "name": "EntityName",
      "description": "What this entity represents",
      "fields": [
        {{
          "name": "field_name",
          "type": "string | int | uuid | datetime | boolean | other",
          "description": "What this field means",
          "is_key": true
        }}
      ]
    }}
  ],
  "relationships": [
    {{
      "name": "RelationshipName",
      "from_entity": "EntityA",
      "to_entity": "EntityB",
      "cardinality": "one-to-one | one-to-many | many-to-many",
      "description": "What this relationship means"
    }}
  ]
}}

Rules:
- Output ONLY JSON matching the schema above.
- Do NOT wrap the JSON in ``` fences.
- Do NOT add any explanation before or after the JSON.
- Entities should map clearly to the requirements.
- Primary/business keys should have is_key = true.

Product idea:
\"\"\"{idea}\"\"\"

Structured requirements:
{reqs_json}
"""