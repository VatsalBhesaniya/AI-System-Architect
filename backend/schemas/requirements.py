# Stage 1 Pydantic models

from typing import List, Optional, Dict
from pydantic import BaseModel, Field

class FunctionalRequirement(BaseModel):
    id: str = Field(..., description="Short identifier, e.g. FR1")
    description: str = Field(..., description="Clear, testable functional requirement")

class NonFunctionalRequirement(BaseModel):
    id: str = Field(..., description="Short identifier, e.g. NFR1")
    category: str = Field(..., description="e.g. performance, security, reliability")
    description: str = Field(..., description="Non-functional requirement description")

class RequirementsPack(BaseModel):
    functional: List[FunctionalRequirement]
    non_functional: List[NonFunctionalRequirement]

class DesignRequest(BaseModel):
    idea: str = Field(..., description="High-level product/app idea in natural language")
    constraints: Optional[Dict[str, str]] = None

class RequirementsResponse(BaseModel):
    requirements: RequirementsPack
