# Stage 3 Pydantic models

from typing import List, Optional
from pydantic import BaseModel, Field
from schemas.domain_model import DomainModelPack
from schemas.requirements import RequirementsPack

class ServiceAPI(BaseModel):
    name: str = Field(..., description="Endpoint or operation name, e.g. CreateBooking")
    method: str = Field(..., description="HTTP method or RPC verb, e.g. POST, GET")
    path: str = Field(..., description="Path or RPC name, e.g. /bookings")
    description: str = Field(..., description="What this API does")


class Service(BaseModel):
    name: str = Field(..., description="Service name, e.g. BookingService")
    description: str = Field(..., description="High-level responsibilities of the service")
    owns_entities: List[str] = Field(..., description="Entity names primarily owned by this service")
    apis: List[ServiceAPI] = Field(..., description="Key APIs exposed by this service")


class ServicesPack(BaseModel):
    services: List[Service]


class ServicesRequest(BaseModel):
    idea: str
    constraints: Optional[dict] = None
    requirements: RequirementsPack
    domain_model: DomainModelPack
    selected_entity_names: Optional[List[str]] = None


class ServicesResponse(BaseModel):
    requirements: RequirementsPack
    domain_model: DomainModelPack
    services: ServicesPack