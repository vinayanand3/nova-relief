from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
import os

load_dotenv()

# Ensure upload dir exists
os.makedirs(os.getenv("UPLOAD_DIR", "/tmp/nova-relief-uploads"), exist_ok=True)

from app.routes import health, analyze

app = FastAPI(title="NovaRelief API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health.router)
app.include_router(analyze.router)
