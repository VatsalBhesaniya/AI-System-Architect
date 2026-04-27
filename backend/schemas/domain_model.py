# Stage 2 Pydantic models

from typing import List, Optional
from pydantic import BaseModel, Field
from schemas.requirements import RequirementsPack

class EntityField(BaseModel):
    name: str = Field(..., description="Field name, e.g. user_id")
    type: str = Field(..., description="High-level type, e.g. string, int, uuid, datetime")
    description: str = Field(..., description="What this field represents")
    is_key: bool = Field(False, description="True if this is a primary or business key")


class DomainEntity(BaseModel):
    name: str = Field(..., description="Entity name, e.g. User, RideRequest")
    description: str = Field(..., description="Short description of the entity")
    fields: List[EntityField] = Field(..., description="Important fields for this entity")


class Relationship(BaseModel):
    name: str = Field(..., description="Relationship label, e.g. User-Owns-Dog")
    from_entity: str = Field(..., description="Source entity name")
    to_entity: str = Field(..., description="Target entity name")
    cardinality: str = Field(..., description="e.g. one-to-one, one-to-many, many-to-many")
    description: str = Field(..., description="Meaning of the relationship")


class DomainModelPack(BaseModel):
    entities: List[DomainEntity]
    relationships: List[Relationship]


class DomainModelRequest(BaseModel):
    idea: str
    constraints: Optional[dict] = None
    requirements: RequirementsPack
    selected_functional_ids: Optional[List[str]] = None
    selected_non_functional_ids: Optional[List[str]] = None


class DomainModelResponse(BaseModel):
    requirements: RequirementsPack
    domain_model: DomainModelPack