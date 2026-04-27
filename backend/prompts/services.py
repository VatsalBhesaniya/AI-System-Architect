from schemas.requirements import RequirementsPack
from schemas.domain_model import DomainModelPack

def build_services_prompt(idea: str, reqs: RequirementsPack, domain: DomainModelPack) -> str:
    reqs_json = reqs.model_dump_json(indent=2)
    domain_json = domain.model_dump_json(indent=2)

    return f"""
You are a senior software architect.

Based on the product idea, structured requirements, and domain model below,
propose a set of SERVICES. Each service should:
- have a clear name and description
- own a subset of entities
- expose a few key APIs

Return ONLY valid JSON matching this SERVICES_SCHEMA:

SERVICES_SCHEMA
{{
  "services": [
    {{
      "name": "ServiceName",
      "description": "What this service is responsible for",
      "owns_entities": ["EntityA"],
      "apis": [
        {{
          "name": "OperationName",
          "method": "GET | POST | PUT | DELETE | other",
          "path": "/resource",
          "description": "What this API does"
        }}
      ]
    }}
  ]
}}

Rules:
- Services should follow separation of concerns.
- Entities should generally be owned by a single primary service.
- APIs should be high-level, not low-level CRUD for every field.
- Do NOT include any explanation outside of the JSON.

Product idea:
\"\"\"{idea}\"\"\"

Structured requirements:
{reqs_json}

Domain model:
{domain_json}
"""