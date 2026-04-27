# DesignOrchestrator, pure app logic

import json
from fastapi import HTTPException
from pydantic import ValidationError
from core.llm_client import LLMClient
from schemas.requirements import (
    DesignRequest,
    RequirementsPack,
)
from schemas.domain_model import DomainModelPack
from schemas.services import ServicesPack
from schemas.flows import FlowsPack
from prompts.requirements import build_requirements_prompt
from prompts.domain_model import build_domain_model_prompt
from prompts.services import build_services_prompt
from prompts.flows import build_flows_prompt

class DesignOrchestrator:
    def __init__(self, llm_client: LLMClient) -> None:
        self._llm = llm_client
    
    def _extract_json(self, text: str) -> str:
        text = text.strip()
        if text.startswith("```"):
            parts = text.split("```")
            candidates = [p.strip() for p in parts if "{" in p and "}" in p]
            if candidates:
                text = candidates[0]

        start = text.find("{")
        end = text.rfind("}")
        if start != -1 and end != -1 and end > start:
            return text[start:end+1]
        return text

    def _parse_model(self, raw: str, model_cls):
        cleaned = self._extract_json(raw)
        try:
            data = json.loads(cleaned)
        except json.JSONDecodeError as e:
            raise HTTPException(status_code=500, detail=f"LLM output was not valid JSON: {e}")
        try:
            return model_cls(**data)
        except ValidationError as e:
            raise HTTPException(status_code=500, detail=e.errors())

    def extract_requirements(self, req: DesignRequest) -> RequirementsPack:
        prompt = build_requirements_prompt(req.idea, req.constraints)
        raw = self._llm.generate(prompt)
        return self._parse_model(raw, RequirementsPack)

    def generate_domain_model(self, idea: str, reqs: RequirementsPack) -> DomainModelPack:
        prompt = build_domain_model_prompt(idea, reqs)
        raw = self._llm.generate(prompt)
        return self._parse_model(raw, DomainModelPack)

    def generate_services(
        self,
        idea: str,
        reqs: RequirementsPack,
        domain: DomainModelPack,
    ) -> ServicesPack:
        prompt = build_services_prompt(idea, reqs, domain)
        raw = self._llm.generate(prompt)
        return self._parse_model(raw, ServicesPack)

    def generate_flows(
        self,
        idea: str,
        domain: DomainModelPack,
        services: ServicesPack,
    ) -> FlowsPack:
        prompt = build_flows_prompt(idea, domain, services)
        raw = self._llm.generate(prompt)
        return self._parse_model(raw, FlowsPack)