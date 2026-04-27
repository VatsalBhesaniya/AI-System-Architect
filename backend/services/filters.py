from typing import List, Optional
from schemas.domain_model import DomainModelPack
from schemas.requirements import RequirementsPack
from schemas.services import ServicesPack

def filter_requirements(
    reqs: RequirementsPack,
    selected_f: Optional[List[str]],
    selected_n: Optional[List[str]],
) -> RequirementsPack:
    if not selected_f and not selected_n:
        return reqs
    return RequirementsPack(
        functional=[
            fr for fr in reqs.functional
            if not selected_f or fr.id in selected_f
        ],
        non_functional=[
            nfr for nfr in reqs.non_functional
            if not selected_n or nfr.id in selected_n
        ],
    )

def filter_domain_model(
    model: DomainModelPack,
    selected_entities: Optional[List[str]],
) -> DomainModelPack:
    if not selected_entities:
        return model
    
    # Filter entities
    filtered_entities = [
        e for e in model.entities
        if e.name in selected_entities
    ]
    
    # Filter relationships to only those between selected entities
    filtered_relationships = [
        r for r in model.relationships
        if r.from_entity in selected_entities and r.to_entity in selected_entities
    ]
    
    return DomainModelPack(
        entities=filtered_entities,
        relationships=filtered_relationships,
    )

def filter_services(
    services: ServicesPack,
    selected_services: Optional[List[str]],
) -> ServicesPack:
    if not selected_services:
        return services
    
    filtered = [
        s for s in services.services
        if s.name in selected_services
    ]
    
    return ServicesPack(services=filtered)