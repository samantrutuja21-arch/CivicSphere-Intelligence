from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates
from fastapi import Request

from backend.app.routes.auth import router as auth_router
from backend.app.routes.complaints import router as complaint_router
from backend.app.routes.dashboard import router as dashboard_router
from backend.app.routes.admin import router as admin_router
from backend.app.routes.profile import router as profile_router
from backend.app.routes.notifications import router as notification_router
from backend.app.routes.schemes import router as schemes_router
from backend.app.routes.ai import router as ai_router
from backend.app.routes.chat import router as chat_router

app = FastAPI(
    title="CivicSphere AI",
    description="Smart City Citizen Assistance & Government Intelligence Platform",
    version="1.0.0"
)
app.mount(
    "/static",
    StaticFiles(directory="frontend/static"),
    name="static"
)

templates = Jinja2Templates(
    directory="frontend/templates"
)

app.include_router(auth_router)
app.include_router(complaint_router)
app.include_router(dashboard_router)
app.include_router(admin_router)
app.include_router(profile_router)
app.include_router(notification_router)
app.include_router(schemes_router)
app.include_router(ai_router)
app.include_router(chat_router)

@app.get("/")
def home(request: Request):
    return templates.TemplateResponse(
        request=request,
        name="index.html",
        context={"request": request}
    )

@app.get("/complaints")
def complaints_page(request: Request):
    return templates.TemplateResponse(
        request=request,
        name="complaints.html",
        context={"request": request}
    )

@app.get("/register")
def register_page(request: Request):
    return templates.TemplateResponse(
        request=request,
        name="register.html",
        context={"request": request}
    )


@app.get("/login")
def login_page(request: Request):
    return templates.TemplateResponse(
        request=request,
        name="login.html",
        context={"request": request}
    )

@app.get("/dashboard")
def dashboard_page(request: Request):
    return templates.TemplateResponse(
        request=request,
        name="dashboard.html",
        context={"request": request}
    )


@app.get("/admin")
def admin_page(request: Request):
    return templates.TemplateResponse(
        request=request,
        name="admin.html",
        context={"request": request}
    )

@app.get("/schemes")
def schemes_page(request: Request):
    return templates.TemplateResponse(
        request=request,
        name="schemes.html",
        context={"request": request}
    )

@app.get("/admin/schemes")
def admin_schemes_page(request: Request):
    return templates.TemplateResponse(
        request=request,
        name="schemes.html",
        context={"request": request}
    )

@app.get("/municipal-services")
def municipal_services_page(request: Request):
    return templates.TemplateResponse(
        request=request,
        name="municipal_services.html",
        context={"request": request}
    )    

@app.get("/chatbot")
def chatbot_page(request: Request):
    return templates.TemplateResponse(
        request=request,
        name="chatbot.html",
        context={"request": request}
    )

@app.get("/contact")
def contact_page(request: Request):
    return templates.TemplateResponse(
        request=request,
        name="contact.html",
        context={"request": request}
    )