# Stage 4 Pydantic models

from typing import List, Optional
from pydantic import BaseModel, Field
from schemas.domain_model import DomainModelPack
from schemas.services import ServicesPack

class FlowStep(BaseModel):
    order: int = Field(..., description="Step number in the flow")
    service: str = Field(..., description="Service responsible for this step")
    action: str = Field(..., description="What the service does")


class Flow(BaseModel):
    name: str = Field(..., description="Flow name, e.g. UserBooksWalk")
    description: str = Field(..., description="What this flow achieves")
    trigger: str = Field(..., description="Who/what triggers this flow")
    steps: List[FlowStep] = Field(..., description="Ordered steps in the flow")


class FlowsPack(BaseModel):
    flows: List[Flow]


class FlowsRequest(BaseModel):
    idea: str
    constraints: Optional[dict] = None
    domain_model: DomainModelPack
    selected_service_names: Optional[List[str]] = None


class FlowsResponse(BaseModel):
    domain_model: DomainModelPack
    services: ServicesPack
    flows: FlowsPack