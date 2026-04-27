# /design/* endpoints (router)

from fastapi import APIRouter
from core.llm_client import LLMClient
from services.orchestrator import DesignOrchestrator
from schemas.requirements import DesignRequest, RequirementsResponse
from schemas.domain_model import DomainModelRequest, DomainModelResponse
from schemas.services import ServicesRequest, ServicesResponse
from schemas.flows import FlowsRequest, FlowsResponse
from services.filters import filter_requirements, filter_domain_model, filter_services

router = APIRouter(prefix="/design", tags=["design"])
llm_client = LLMClient()
orchestrator = DesignOrchestrator(llm_client)

@router.post("/requirements", response_model=RequirementsResponse)
def design_requirements(body: DesignRequest):
    pack = orchestrator.extract_requirements(body)
    return RequirementsResponse(requirements=pack)

@router.post("/domain-model", response_model=DomainModelResponse)
def design_domain_model(body: DomainModelRequest):
    filtered_reqs = filter_requirements(
        body.requirements,
        body.selected_functional_ids,
        body.selected_non_functional_ids,
    )
    domain_pack = orchestrator.generate_domain_model(body.idea, filtered_reqs)
    return DomainModelResponse(
        requirements=filtered_reqs,
        domain_model=domain_pack,
    )

@router.post("/services", response_model=ServicesResponse)
def design_services(body: ServicesRequest):
    """
    Stage 3: Generate services from curated domain model.
    """
    filtered_model = filter_domain_model(
        body.domain_model,
        body.selected_entity_names,
    )
    
    services_pack = orchestrator.generate_services(
        body.idea,
        body.requirements,
        filtered_model,
    )
    
    return ServicesResponse(
        requirements=body.requirements,
        domain_model=filtered_model,
        services=services_pack,
    )

@router.post("/flows", response_model=FlowsResponse)
def design_flows(body: FlowsRequest):
    """
    Stage 4: Generate flows from curated services.
    """
    filtered_services = filter_services(
        body.services,
        body.selected_service_names,
    )
    
    flows_pack = orchestrator.generate_flows(
        body.idea,
        body.domain_model,
        filtered_services,
    )
    
    return FlowsResponse(
        domain_model=body.domain_model,
        services=filtered_services,
        flows=flows_pack,
    )

export = router