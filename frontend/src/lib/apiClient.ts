import {
  DesignRequest,
  RequirementsResponse,
  DomainModelRequest,
  DomainModelResponse,
  ServicesRequest,
  ServicesResponse,
  FlowsRequest,
  FlowsResponse,
} from "@/types/systemDesign";

const BACKEND_BASE_URL =
  process.env.NEXT_PUBLIC_BACKEND_BASE_URL ?? "http://localhost:8000";

export async function fetchRequirements(
  payload: DesignRequest
): Promise<RequirementsResponse> {
  const res = await fetch(`${BACKEND_BASE_URL}/design/requirements`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(
      `Backend error (${res.status}): ${text || res.statusText}`
    );
  }
  return res.json();
}

export async function fetchDomainModel(
  payload: DomainModelRequest
): Promise<DomainModelResponse> {
  const res = await fetch(`${BACKEND_BASE_URL}/design/domain-model`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(
      `Backend error (${res.status}): ${text || res.statusText}`
    );
  }
  return res.json();
}

export async function fetchServices(
  payload: ServicesRequest
): Promise<ServicesResponse> {
  const res = await fetch(`${BACKEND_BASE_URL}/design/services`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(
      `Backend error (${res.status}): ${text || res.statusText}`
    );
  }
  return res.json();
}

export async function fetchFlows(
  payload: FlowsRequest
): Promise<FlowsResponse> {
  const res = await fetch(`${BACKEND_BASE_URL}/design/flows`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(
      `Backend error (${res.status}): ${text || res.statusText}`
    );
  }
  return res.json();
}
