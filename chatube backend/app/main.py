from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import uuid
from youtube_url import extract_video_id
from youtube_transcript import get_transcript
from chatbot import ChatbotManager
from youtube_video_metadata import get_video_metadata
import threading, time
from langchain_core.messages import HumanMessage, AIMessage

app = FastAPI(title="ChatTube API")

# Allow CORS for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

chatbot_manager = ChatbotManager()
active_sessions = {}
API_KEY = None  # stored only in memory (reset on server restart)

# Cleanup thread
def cleanup_task():
    while True:
        chatbot_manager.cleanup_old_indexes()
        time.sleep(3600)

threading.Thread(target=cleanup_task, daemon=True).start()

# ---------------------- MODELS ----------------------
class VideoPayload(BaseModel):
    video_url: str

class ChatPayload(BaseModel):
    session_id: str
    question: str

class ApiKeyPayload(BaseModel):
    api_key: str

# ---------------------- ROUTES ----------------------
@app.get("/")
def read_root():
    return {"message": "ChatTube API is running!"}


@app.post("/api/save_api_key")
async def save_api_key(payload: ApiKeyPayload):
    global API_KEY
    if not payload.api_key.strip():
        raise HTTPException(status_code=400, detail="Invalid API key")
    API_KEY = payload.api_key.strip()
    return {"message": "API key saved successfully."}

@app.post("/api/load_video")
async def load_video(payload: VideoPayload):
    global API_KEY
    if not API_KEY:
        raise HTTPException(status_code=400, detail="No API key set. Please save your Gemini API key first.")

    video_id = extract_video_id(payload.video_url)
    if not video_id:
        raise HTTPException(status_code=400, detail="Invalid YouTube URL provided.")

    # Get transcript
    result = get_transcript(video_id)
    if not result["success"]:
        raise HTTPException(status_code=400, detail=result["error"])
    transcript = result["transcript"]

    # Get video metadata
    metadata = get_video_metadata(video_id)

    # Create session
    session_id = str(uuid.uuid4())
    active_sessions[session_id] = chatbot_manager.build_chatbot_chain(transcript, video_id)

    return {
        "message": "Video loaded successfully.",
        "session_id": session_id,
        "title": metadata["title"],
        "channel_name": metadata["channel_name"],
        "channel_url": metadata["channel_url"],
    }

@app.post("/api/chat")
async def chat_with_video(payload: ChatPayload):
    global API_KEY
    if not API_KEY:
        raise HTTPException(status_code=400, detail="No API key set. Please save your Gemini API key first.")

    if payload.session_id not in active_sessions:
        return {"answer": "⚠️ Session not found. Please load a video first."}
    
    chatbot = active_sessions[payload.session_id]

    try:
        response = chatbot.invoke(
            {"question": payload.question},
            config={"configurable": {"session_id": payload.session_id}}
        )

        # Optional: log history
        history = chatbot_manager.get_history(payload.session_id).messages
        for msg in history:
            role = "User" if isinstance(msg, HumanMessage) else "AI"

        return {"answer": response["answer"]}
    except Exception:
        return {"answer": "⚠️ Sorry, something went wrong while processing your question. Please try again."}
