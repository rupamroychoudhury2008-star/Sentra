"""
Sentra API Routes

REST API endpoints for the Sentra Intrusion Detection System.

Author: Sentra
"""

from __future__ import annotations

from fastapi import APIRouter, HTTPException

from backend.detector.detector import Detector
from backend.detector.alert import AlertEngine
from backend.api.schemas import (
    CANFrameRequest,
    BatchRequest,
    PredictionResponse,
    HealthResponse,
    StatisticsResponse,
    ModelInfoResponse,
)

from backend.simulator.can_frame import CANFrame

# ==========================================================
# Global Objects
# ==========================================================

router = APIRouter()

detector = Detector()

alert_engine = AlertEngine()


# ==========================================================
# Helpers
# ==========================================================

def create_frame(request: CANFrameRequest) -> CANFrame:

    frame = CANFrame(

        can_id=request.can_id,

        dlc=request.dlc,

        data=request.data,

        source_ecu=request.source_ecu,

    )

    if request.timestamp is not None:

        frame.timestamp = request.timestamp

    return frame


# ==========================================================
# Health
# ==========================================================

@router.get(
    "/health",
    response_model=HealthResponse,
    tags=["System"],
)

def health():

    return detector.health()


# ==========================================================
# Model Information
# ==========================================================

@router.get(
    "/model",
    response_model=ModelInfoResponse,
    tags=["System"],
)

def model():

    return {

        "classes": detector.classes,

        "features": detector.features,

        "metadata": detector.metadata,

    }


# ==========================================================
# Predict
# ==========================================================

@router.post(
    "/predict",
    response_model=PredictionResponse,
    tags=["Prediction"],
)

def predict(

    request: CANFrameRequest,

):

    try:

        frame = create_frame(request)

        result = detector.predict(frame)

        alert_engine.process(result)

        return result

    except Exception as exc:

        raise HTTPException(

            status_code=500,

            detail=str(exc),

        )


# ==========================================================
# Batch Prediction
# ==========================================================

@router.post(
    "/predict_batch",
    tags=["Prediction"],
)

def predict_batch(

    request: BatchRequest,

):

    results = []

    for item in request.frames:

        frame = create_frame(item)

        result = detector.predict(frame)

        alert_engine.process(result)

        results.append(result)

    return {

        "count": len(results),

        "results": results,

    }


# ==========================================================
# Alerts
# ==========================================================

@router.get(
    "/alerts",
    tags=["Alerts"],
)

def alerts():

    return alert_engine.export()


# ==========================================================
# Statistics
# ==========================================================

@router.get(
    "/statistics",
    response_model=StatisticsResponse,
    tags=["Alerts"],
)

def statistics():

    return alert_engine.statistics()


# ==========================================================
# Reload Model
# ==========================================================

@router.post(
    "/reload",
    tags=["System"],
)

def reload_model():

    detector.reload()

    return {

        "status": "success",

        "message": "Model reloaded successfully."

    }