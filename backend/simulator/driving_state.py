from enum import Enum


class DrivingState(Enum):
    IDLE = "IDLE"
    ACCELERATING = "ACCELERATING"
    CRUISING = "CRUISING"
    BRAKING = "BRAKING"
    STOPPED = "STOPPED"