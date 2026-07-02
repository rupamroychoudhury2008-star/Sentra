"""
Sentra FastAPI Application

Main FastAPI application.

Author: Sentra
"""

from __future__ import annotations

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from backend.api import runtime
from backend.api.routes import router
from contextlib import asynccontextmanager
from backend.api.runtime import router as runtime_router
from backend.api.ws import router as websocket_router
from backend.api.model import router as model_router
# ==========================================================
# FastAPI App
# ==========================================================


@asynccontextmanager
async def lifespan(app: FastAPI):
    runtime.start()
    print("Runtime auto started")

    yield

    runtime.stop()
    
app = FastAPI(

    title="Sentra IDS API",

    description="Real-Time CAN Bus Intrusion Detection System",

    version="2.0.0",

    docs_url="/docs",

    redoc_url="/redoc",

)

# ==========================================================
# CORS
# ==========================================================

app.add_middleware(

    CORSMiddleware,

    allow_origins=["*"],

    allow_credentials=True,

    allow_methods=["*"],

    allow_headers=["*"],

)

# ==========================================================
# Routes
# ==========================================================

app.include_router(router)

app.include_router(runtime_router)
app.include_router(websocket_router)
app.include_router(model_router)
# ==========================================================
# Root Endpoint
# ==========================================================

@app.get(
    "/",
    tags=["System"],
)

def root():

    return {

        "name": "Sentra IDS",

        "version": "2.0.0",

        "status": "running",

        "docs": "/docs",

        "redoc": "/redoc",

    }