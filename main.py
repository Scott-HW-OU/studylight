import json
import asyncio
from fastapi import FastAPI, Request
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse, StreamingResponse
from pydantic import BaseModel
from dotenv import load_dotenv

load_dotenv()

app = FastAPI()

app.mount("/static", StaticFiles(directory="static"), name="static")


class ExplainRequest(BaseModel):
    text: str


@app.get("/")
def root():
    return FileResponse("static/index.html")


@app.post("/explain")
async def explain(body: ExplainRequest):
    async def generate():
        data = {
            "type": "result",
            "summary": "test",
            "sections": [
                {
                    "heading": "Test",
                    "plain_text": "Test text",
                    "analogy": "Test analogy"
                }
            ]
        }
        yield f"data: {json.dumps(data)}\n\n"

    return StreamingResponse(generate(), media_type="text/event-stream")
