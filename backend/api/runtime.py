"""
Sentra Runtime API

Controls the real-time runtime engine.

Author: Sentra
"""

from __future__ import annotations

from fastapi import APIRouter

from backend.runtime.session import runtime

router = APIRouter(
    prefix="/runtime",
    tags=["Runtime"],
)

# --------------------------------------------------
# Runtime Controls
# --------------------------------------------------

@router.post("/start")
def start_runtime():

    runtime.start()

    return {
        "success": True,
        "message": "Runtime started.",
        "status": runtime.runtime_status(),
    }


@router.post("/stop")
def stop_runtime():

    runtime.stop()

    return {
        "success": True,
        "message": "Runtime stopped.",
        "status": runtime.runtime_status(),
    }


@router.post("/pause")
def pause_runtime():

    runtime.pause()

    return {
        "success": True,
        "message": "Runtime paused.",
        "status": runtime.runtime_status(),
    }


@router.post("/resume")
def resume_runtime():

    runtime.resume()

    return {
        "success": True,
        "message": "Runtime resumed.",
        "status": runtime.runtime_status(),
        "statistics": runtime.statistics_summary(),
    }


# --------------------------------------------------
# Runtime Information
# --------------------------------------------------

@router.get("/status")
def runtime_status():
    return runtime.runtime_status()


@router.get("/statistics")
def runtime_statistics():
    return runtime.statistics_summary()


@router.get("/prediction")
def latest_prediction():
    return runtime.latest_prediction()


@router.get("/alert")
def latest_alert():
    return runtime.latest_alert()


@router.get("/vehicle")
def latest_vehicle():
    return runtime.latest_vehicle()


@router.get("/frame")
def latest_frame():
    return runtime.latest_frame()


@router.get("/health")
def runtime_health():

    return {
        "status": runtime.runtime_status(),
        "statistics": runtime.statistics_summary(),
        "prediction": runtime.latest_prediction(),
        "alert": runtime.latest_alert(),
        "vehicle": runtime.latest_vehicle(),
        "frame": runtime.latest_frame(),
    }


@router.get("/snapshot")
def runtime_snapshot():

    return {
        "status": runtime.runtime_status(),
        "statistics": runtime.statistics_summary(),
        "prediction": runtime.latest_prediction(),
        "alert": runtime.latest_alert(),
        "vehicle": runtime.latest_vehicle(),
        "frame": runtime.latest_frame(),
    }