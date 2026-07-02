"""
Sentra API Schemas

Request and response models used by FastAPI.

Author: Sentra
"""

from __future__ import annotations

from typing import List, Dict, Any

from pydantic import BaseModel, Field


# ==========================================================
# Request Models
# ==========================================================

class CANFrameRequest(BaseModel):

    can_id: int = Field(..., ge=0, le=0x7FF)

    dlc: int = Field(..., ge=0, le=8)

    data: List[int]

    timestamp: float | None = None

    source_ecu: str = "Unknown"


class BatchRequest(BaseModel):

    frames: List[CANFrameRequest]


# ==========================================================
# Response Models
# ==========================================================

class PredictionResponse(BaseModel):

    attack: str

    confidence: float

    is_attack: bool

    threat: str

    severity: int

    recommended_action: str

    probabilities: Dict[str, float]

    timestamp: float | None


class HealthResponse(BaseModel):

    model_loaded: bool

    model_version: str

    predictions: int

    attacks_detected: int

    uptime: float


class StatisticsResponse(BaseModel):

    total_alerts: int

    critical: int

    high: int

    medium: int

    low: int

    history_size: int


class ModelInfoResponse(BaseModel):

    classes: List[str]

    features: List[str]

    metadata: Dict[str, Any]