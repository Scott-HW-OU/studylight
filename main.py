import json
import os
from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse, StreamingResponse
from pydantic import BaseModel
from dotenv import load_dotenv
import openai

load_dotenv()

app = FastAPI()

app.mount("/static", StaticFiles(directory="static"), name="static")

client = openai.AsyncOpenAI(
    api_key=os.getenv("OPENAI_API_KEY"),
    base_url="https://api.groq.com/openai/v1"
)


class ExplainRequest(BaseModel):
    text: str


@app.get("/")
def root():
    return FileResponse("static/index.html")


def sse_event(data: dict) -> str:
    return f"data: {json.dumps(data)}\n\n"


async def call_openai(text: str) -> dict:
    system_prompt = """You are an expert at explaining complex academic concepts in plain, accessible English.
You write clear explanations using analogies drawn from common, everyday events that
everyone has experienced — ordering food, catching a bus, switching on a light.

Your analogies follow these rules:
- Short and to the point — never lengthy
- Explain the concept and the analogy step by step at the same time (concurrent, parallel
  structure — not the analogy dumped at the end)
- Based on physically experienced, universally recognisable situations

You return structured JSON only. No prose outside the JSON."""

    user_prompt = f"""Explain the following study material in plain English. Break it into clear sections.

For each section provide:
- heading: a short, clear section title
- plain_text: a plain English explanation of that section
- analogy: a short analogy based on a common everyday experience, structured so the
  concept and analogy steps run in parallel

Also provide a summary: a single paragraph (max 5 sentences) summarising the overall content.

Return this exact JSON structure:
{{
  "summary": "...",
  "sections": [
    {{
      "heading": "...",
      "plain_text": "...",
      "analogy": "..."
    }}
  ]
}}

Study material:
{text}"""

    response = await client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        response_format={"type": "json_object"},
        messages=[
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt}
        ]
    )

    result = json.loads(response.choices[0].message.content)

    if not result.get("sections") or len(result["sections"]) == 0:
        raise ValueError("Missing or empty sections in response")

    return result


async def generate_explanation(text: str):
    yield sse_event({"type": "progress", "percent": 20, "task": "Analysing your text..."})

    yield sse_event({"type": "progress", "percent": 40, "task": "Writing plain English explanation..."})

    try:
        result = await call_openai(text)
    except openai.APIConnectionError:
        yield sse_event({"type": "error", "kind": "network"})
        return
    except Exception as e:
        print(f"ERROR in call_openai: {type(e).__name__}: {e}")
        yield sse_event({"type": "error", "kind": "application"})
        return

    yield sse_event({"type": "progress", "percent": 80, "task": "Structuring your explainer..."})

    yield sse_event({"type": "progress", "percent": 95, "task": "Almost ready..."})

    yield sse_event({"type": "result", "summary": result["summary"], "sections": result["sections"]})


@app.post("/explain")
async def explain(body: ExplainRequest):
    return StreamingResponse(
        generate_explanation(body.text),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"}
    )
