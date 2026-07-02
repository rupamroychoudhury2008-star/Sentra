"""
Sentra WebSocket Events

Defines every event sent from the backend
to connected dashboard clients.

Author: Sentra
"""

from __future__ import annotations

import time


# --------------------------------------------------
# Base Event
# --------------------------------------------------

def base_event(event_type: str) -> dict:

    return {

        "type": event_type,

        "timestamp": time.time(),

    }


# --------------------------------------------------
# Prediction
# --------------------------------------------------

def prediction_event(result: dict) -> dict:

    event = base_event("prediction")

    event.update(

        {

            "attack": result.get("attack"),

            "confidence": result.get("confidence"),

            "is_attack": result.get("is_attack"),

            "threat": result.get("threat"),

            "severity": result.get("severity"),

            "recommended_action": result.get(

                "recommended_action"

            ),

            "probabilities": result.get(

                "probabilities",

                {},

            ),

        }

    )

    return event


# --------------------------------------------------
# Alert
# --------------------------------------------------

def alert_event(alert: dict) -> dict:

    event = base_event("alert")

    event.update(alert)

    return event


# --------------------------------------------------
# Statistics
# --------------------------------------------------

def statistics_event(stats: dict) -> dict:

    event = base_event("statistics")

    event.update(stats)

    return event


# --------------------------------------------------
# Runtime Status
# --------------------------------------------------

def runtime_event(status: dict) -> dict:

    event = base_event("runtime")

    event.update(status)

    return event


# --------------------------------------------------
# Vehicle State
# --------------------------------------------------

def vehicle_event(vehicle) -> dict:

    event = base_event("vehicle")

    event.update(

        {

            "speed": getattr(vehicle, "speed", 0),

            "rpm": getattr(vehicle, "rpm", 0),

            "gear": getattr(vehicle, "gear", 0),

            "throttle": getattr(vehicle, "throttle", 0),

            "brake": getattr(vehicle, "brake", 0),

            "steering": getattr(

                vehicle,

                "steering_angle",

                0,

            ),

            "fuel_level": getattr(

                vehicle,

                "fuel_level",

                0,

            ),

            "engine_temperature": getattr(

                vehicle,

                "engine_temperature",

                0,

            ),

        }

    )

    return event


# --------------------------------------------------
# CAN Frame
# --------------------------------------------------

def frame_event(frame) -> dict:

    event = base_event("frame")

    event.update(

        {

            "frame_timestamp": frame.timestamp,

            "can_id": frame.can_id,

            "dlc": frame.dlc,

            "data": list(frame.data),

            "source_ecu": frame.source_ecu,

            "malicious": frame.is_malicious,

            "attack_type": frame.attack_type,

            "length": len(frame.data),

        }

    )

    return event


# --------------------------------------------------
# Heartbeat
# --------------------------------------------------

def heartbeat_event() -> dict:

    return base_event("heartbeat")


# --------------------------------------------------
# Error
# --------------------------------------------------

def error_event(message: str) -> dict:

    event = base_event("error")

    event["message"] = message

    return event


# --------------------------------------------------
# Connected
# --------------------------------------------------

def connected_event() -> dict:

    event = base_event("connected")

    event["message"] = "Connected to Sentra."

    return event


# --------------------------------------------------
# Disconnected
# --------------------------------------------------

def disconnected_event() -> dict:

    event = base_event("disconnected")

    event["message"] = "Disconnected."

    return event