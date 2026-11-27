import os
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from openai import OpenAI
import uvicorn

load_dotenv()

app = FastAPI(title="Slitherlink AI Assistant")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

api_key = os.getenv("OPENAI_API_KEY")
client = OpenAI(api_key=api_key) if api_key else None

SYSTEM_PROMPT = os.getenv("PROMPT", "You are a helpful Slitherlink assistant.")

class Message(BaseModel):
    content: str


class AssistantResponse(BaseModel):
    content: str


@app.get("/health")
async def health_check():
    if client is None:
        raise HTTPException(status_code=503, detail="OPENAI_API_KEY is not configured")
    return {
        "status": "healthy",
        "service": "Slitherlink AI Assistant",
        "version": "1.0.0"
    }


@app.post("/chat", response_model=AssistantResponse)
async def chat(message: Message):
    if client is None:
        raise HTTPException(status_code=503, detail="AI assistant is not configured")
    try:
        response = client.chat.completions.create(
            model="gpt-3.5-turbo",
            messages=[
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "user", "content": message.content}
            ],
            temperature=0.7,
            max_tokens=1000
        )

        assistant_reply = response.choices[0].message.content

        return AssistantResponse(content=assistant_reply)

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    port = int(os.getenv("PORT", 8000))
    host = os.getenv("HOST", "0.0.0.0")
    uvicorn.run(app, host=host, port=port)
