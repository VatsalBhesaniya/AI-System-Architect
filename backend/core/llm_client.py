# LLMClient interface + Ollama implementation

import os
from dotenv import load_dotenv
from fastapi import HTTPException
from ollama import Client

class LLMClient:
    """
    Ollama Cloud client for qwen3-coder:480b-cloud.
    """

    def __init__(self, model_name: str = "qwen3-coder:480b-cloud"):
        self.model_name = model_name
        load_dotenv()
        api_key = os.getenv("OLLAMA_API_KEY")
        if not api_key:
            raise RuntimeError("OLLAMA_API_KEY not set in environment")
        self.client = Client(
            host="https://ollama.com",
            headers={"Authorization": f"Bearer {api_key}"}
        )

    def generate(self, prompt: str) -> str:
        system_msg = (
            "You are a backend JSON generator.\n"
            "Rules:\n"
            "- Respond with ONLY valid JSON.\n"
            "- Do NOT wrap JSON in code fences.\n"
            "- Do NOT add comments or explanations.\n"
        )

        try:
            result = self.client.chat(
                self.model_name,
                messages=[
                    {"role": "system", "content": system_msg},
                    {"role": "user", "content": prompt},
                ],
                stream=False,
            )
        except Exception as e:
            raise HTTPException(status_code=500, detail=f"Ollama cloud request failed: {e}")

        content = result.get("message", {}).get("content", "")
        if not content:
            raise HTTPException(status_code=500, detail="Empty response from LLM")

        return content