// Requirements types
export interface FunctionalRequirement {
  id: string;
  description: string;
}

export interface NonFunctionalRequirement {
  id: string;
  category: string;
  description: string;
}

export interface RequirementsPack {
  functional: FunctionalRequirement[];
  non_functional: NonFunctionalRequirement[];
}

export interface DesignRequest {
  idea: string;
  constraints?: Record<string, string>;
}

export interface RequirementsResponse {
  requirements: RequirementsPack;
}


// Domain model types
export interface EntityField {
  name: string;
  type: string;
  description: string;
  is_key: boolean;
}

export interface DomainEntity {
  name: string;
  description: string;
  fields: EntityField[];
}

export interface Relationship {
  name: string;
  from_entity: string;
  to_entity: string;
  cardinality: string;
  description: string;
}

export interface DomainModelPack {
  entities: DomainEntity[];
  relationships: Relationship[];
}

export interface DomainModelRequest {
  idea: string;
  constraints?: Record<string, string>;
  requirements: RequirementsPack;
  selected_functional_ids?: string[];
  selected_non_functional_ids?: string[];
}

export interface DomainModelResponse {
  requirements: RequirementsPack;
  domain_model: DomainModelPack;
}


// Services types
export interface ServicesRequest {
  idea: string;
  constraints?: Record<string, string>;
  requirements: RequirementsPack;
  domain_model: DomainModelPack;
  selected_entity_names?: string[];
}

export interface ServicesResponse {
  requirements: RequirementsPack;
  domain_model: DomainModelPack;
  services: ServicesPack;
}

export interface ServicesPack {
  services: Service[];
}

export interface Service {
  name: string;
  description: string;
  owns_entities: string[];
  apis: ServiceAPI[];
}

export interface ServiceAPI {
  name: string;
  method: string;
  path: string;
  description: string;
}


// Flows types
export interface FlowsRequest {
  idea: string;
  constraints?: Record<string, string>;
  domain_model: DomainModelPack;
  services: ServicesPack;
  selected_service_names?: string[];
}

export interface FlowsResponse {
  domain_model: DomainModelPack;
  services: ServicesPack;
  flows: FlowsPack;
}

export interface FlowsPack {
  flows: Flow[];
}

export interface Flow {
  name: string;
  description: string;
  trigger: string;
  steps: FlowStep[];
}

export interface FlowStep {
  order: number;
  service: string;
  action: string;
}
