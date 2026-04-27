import json
from typing import Optional

def build_requirements_prompt(idea: str, constraints: Optional[dict]) -> str:
    constraints_text = json.dumps(constraints, indent=2) if constraints else "None"

    return f"""
You are a senior software architect.

Your ONLY job is to output valid JSON for functional and non-functional requirements.

Follow this JSON schema shape exactly:

SCHEMA_START
{{
  "functional": [
    {{
      "id": "FR1",
      "description": "..."
    }}
  ],
  "non_functional": [
    {{
      "id": "NFR1",
      "category": "performance | security | reliability | usability | maintainability | other",
      "description": "..."
    }}
  ]
}}
SCHEMA_END

Rules:
- Output ONLY JSON matching the schema above.
- Do NOT wrap the JSON in ``` fences.
- Do NOT add any explanation before or after the JSON.
- Use short, unique IDs like FR1, FR2..., NFR1, NFR2...
- Descriptions must be clear and testable.

Product idea:
\"\"\"{idea}\"\"\"

Constraints (may be empty):
{constraints_text}
"""