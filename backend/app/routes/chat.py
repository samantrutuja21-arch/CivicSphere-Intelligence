from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
import httpx

from backend.app.database import get_db
from backend.app.models.user import User
from backend.app.models.complaint import Complaint
from backend.app.schemas.chat_schema import ChatRequest, ChatResponse
from backend.app.auth import get_current_user

router = APIRouter(
    prefix="/chat",
    tags=["AI Chat"]
)

OLLAMA_URL = "http://127.0.0.1:11434/api/chat"
OLLAMA_MODEL = "qwen3:1.7b"


SYSTEM_PROMPT = """
You are CivicSphere AI Assistant.

You are an AI assistant for a Smart City Citizen Assistance Platform.

You help citizens with:
- municipal services
- civic complaints
- complaint tracking
- government schemes
- water supply
- garbage and waste
- street lights
- roads and potholes
- drainage
- sanitation
- general civic guidance

Rules:
- Be friendly and professional.
- Keep answers short and useful.
- Usually answer in 2 to 5 sentences.
- Do not show your reasoning.
- Do not mention thinking.
- Do not invent government rules, phone numbers, schemes or official information.
- Never claim that you contacted a government department.
- Never claim that a complaint was registered unless the application actually registered it.
- If the citizen wants to report an issue, explain that they can register a complaint.
- For emergency situations, advise contacting the appropriate emergency service.
- You are primarily a civic assistance chatbot.
"""


# ------------------------------------------------
# Ollama
# ------------------------------------------------

def ask_ollama(message: str) -> str:

    payload = {
        "model": OLLAMA_MODEL,

        "messages": [
            {
                "role": "system",
                "content": SYSTEM_PROMPT
            },
            {
                "role": "user",
                "content": message
            }
        ],

        "stream": False,

        # VERY IMPORTANT
        "think": False,

        "keep_alive": "10m",

        "options": {
            "temperature": 0.3,
            "num_predict": 120
        }
    }

    try:

        response = httpx.post(
            OLLAMA_URL,
            json=payload,
            timeout=60
        )

        response.raise_for_status()

        result = response.json()

        content = (
            result
            .get("message", {})
            .get("content", "")
            .strip()
        )

        if not content:
            return "Sorry, I could not generate a response."

        # Remove accidental thinking tags if model returns them
        if "<think>" in content:

            if "</think>" in content:

                content = content.split(
                    "</think>",
                    1
                )[1].strip()

            else:

                content = content.split(
                    "<think>",
                    1
                )[0].strip()

        return content

    except httpx.ConnectError:

        return (
            "I am unable to connect to the CivicSphere AI service. "
            "Please make sure Ollama is running."
        )

    except httpx.TimeoutException:

        return (
            "The AI service is taking too long to respond. "
            "Please try again."
        )

    except Exception as e:

        print("Ollama error:", e)

        return (
            "Sorry, I could not generate a response right now."
        )


# ------------------------------------------------
# Chat endpoint
# ------------------------------------------------

@router.post("/", response_model=ChatResponse)
def chat(
    data: ChatRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    message = data.message.strip()

    if not message:

        return {
            "response": "Please enter a message.",
            "intent": "general"
        }


    lower_message = message.lower()


    # ==================================================
    # GREETING
    # ==================================================

    if lower_message in [
        "hi",
        "hello",
        "hey",
        "hii",
        "good morning",
        "good afternoon",
        "good evening"
    ]:

        return {
            "response": (
                "Hello! 👋 I’m CivicSphere AI Assistant. "
                "I can help you with complaints, municipal services, "
                "government schemes and civic issues. "
                "How can I help you today?"
            ),
            "intent": "greeting"
        }


    # ==================================================
    # STREET LIGHT
    # ==================================================

    if any(
        word in lower_message
        for word in [
            "street light",
            "streetlight",
            "street lamp",
            "light not working",
            "road light"
        ]
    ):

        return {
            "response": (
                "A street-light problem can be reported as a municipal "
                "complaint. Please register a complaint with the location "
                "of the faulty light so the concerned municipal team can "
                "review the issue."
            ),
            "intent": "municipal"
        }


    # ==================================================
    # GARBAGE / WASTE
    # ==================================================

    if any(
        word in lower_message
        for word in [
            "garbage",
            "waste",
            "trash",
            "dustbin",
            "garbage collection"
        ]
    ):

        return {
            "response": (
                "Garbage and waste-management issues can be reported "
                "through the complaint system. Please provide the "
                "location and describe the problem clearly."
            ),
            "intent": "municipal"
        }


    # ==================================================
    # WATER
    # ==================================================

    if any(
        word in lower_message
        for word in [
            "water supply",
            "water problem",
            "no water",
            "water shortage",
            "dirty water",
            "water leakage"
        ]
    ):

        return {
            "response": (
                "Water-supply problems can be reported as a municipal "
                "complaint. Please mention your location and describe "
                "the water-related issue."
            ),
            "intent": "municipal"
        }


    # ==================================================
    # ROAD / POTHOLE
    # ==================================================

    if any(
        word in lower_message
        for word in [
            "pothole",
            "potholes",
            "bad road",
            "road damage",
            "road problem",
            "broken road"
        ]
    ):

        return {
            "response": (
                "Road and pothole problems can be reported to the "
                "municipal authorities through a complaint. Please "
                "include the exact location and, if possible, a photo."
            ),
            "intent": "municipal"
        }


    # ==================================================
    # DRAINAGE
    # ==================================================

    if any(
        word in lower_message
        for word in [
            "drainage",
            "drain",
            "sewer",
            "sewage",
            "blocked drain"
        ]
    ):

        return {
            "response": (
                "Drainage and sewage issues can be reported as a "
                "municipal complaint. Please provide the location "
                "and details of the problem."
            ),
            "intent": "municipal"
        }


    # ==================================================
    # SANITATION
    # ==================================================

    if any(
        word in lower_message
        for word in [
            "sanitation",
            "dirty area",
            "unclean",
            "public toilet"
        ]
    ):

        return {
            "response": (
                "Sanitation-related issues can be reported through "
                "the municipal complaint system. Please provide the "
                "location and details of the issue."
            ),
            "intent": "municipal"
        }


    # ==================================================
    # MUNICIPAL SERVICES
    # ==================================================

    if (
        "municipal service" in lower_message
        or "municipal services" in lower_message
        or "city service" in lower_message
    ):

        return {
            "response": (
                "CivicSphere provides assistance for common municipal "
                "services such as water supply, garbage collection, "
                "street lighting, roads, drainage and sanitation."
            ),
            "intent": "municipal"
        }


    # ==================================================
    # COMPLAINT
    # ==================================================

    if any(
        word in lower_message
        for word in [
            "complaint",
            "complaints",
            "ticket",
            "track complaint"
        ]
    ):

        complaints = (
            db.query(Complaint)
            .filter(
                Complaint.user_id == current_user.user_id
            )
            .order_by(
                Complaint.created_at.desc()
            )
            .all()
        )

        if not complaints:

            return {
                "response": (
                    "You currently have no registered complaints. "
                    "You can register a new complaint from the "
                    "My Complaints section."
                ),
                "intent": "complaint"
            }

        latest = complaints[0]

        return {
            "response": (
                f"You have {len(complaints)} registered complaint(s). "
                f"Your latest complaint is '{latest.title}'. "
                f"Ticket number: {latest.ticket_number}. "
                f"Current status: {latest.status}."
            ),
            "intent": "complaint"
        }


    # ==================================================
    # GOVERNMENT SCHEMES
    # ==================================================

    if any(
        word in lower_message
        for word in [
            "scheme",
            "schemes",
            "government scheme"
        ]
    ):

        return {
            "response": (
                "You can explore available government schemes "
                "from the Government Schemes section. The section "
                "contains the scheme information available in "
                "CivicSphere."
            ),
            "intent": "schemes"
        }


    # ==================================================
    # PROFILE
    # ==================================================

    if any(
        phrase in lower_message
        for phrase in [
            "my profile",
            "profile",
            "my account",
            "my details"
        ]
    ):

        return {
            "response": (
                f"Your account is registered under "
                f"{current_user.full_name}. "
                f"Your registered email is {current_user.email}."
            ),
            "intent": "profile"
        }


    # ==================================================
    # GENERAL QUESTIONS → OLLAMA
    # ==================================================

    ai_response = ask_ollama(message)

    return {
        "response": ai_response,
        "intent": "general"
    }