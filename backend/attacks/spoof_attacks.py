"""
Sentra Additional Spoof Attacks

Contains:

- Brake Spoof
- Steering Spoof
- Temperature Spoof
- Fuel Spoof
"""

from __future__ import annotations

from copy import deepcopy
import random


from backend.attacks.attack_engine import Attack

from backend.config.can_ids import (
    BRAKE,
    STEERING,
    ENGINE_TEMP,
    FUEL_LEVEL,
)


# ============================================================
# Base Spoof Attack
# ============================================================

class _SpoofAttack(Attack):

    NAME = "Spoof"

    TARGET_CAN_ID = None

    def __init__(
        self,
        spoof_probability: float = 0.35,
    ):

        super().__init__(self.NAME)

        self.spoof_probability = spoof_probability

        self.frames_modified = 0

        self.frames_passed = 0

    def should_attack(self):

        return (

            self.enabled

            and

            random.random()

            <

            self.spoof_probability

        )

    def apply(self, frames):

        if not self.enabled:
            return frames

        if not self.should_attack():

            self.frames_passed += 1

            return frames

        modified_frames = []

        for frame in frames:

            if frame.can_id == self.TARGET_CAN_ID:

                spoof = deepcopy(frame)

                spoof.data = self.spoof_payload(spoof)

                spoof.is_malicious = True

                spoof.attack_type = self.NAME

                self.frames_modified += 1

                modified_frames.append(spoof)

            else:

                modified_frames.append(frame)

        return modified_frames

    def spoof_payload(self, frame):

        raise NotImplementedError

    def reset(self):

        self.frames_modified = 0

        self.frames_passed = 0

    def statistics(self):

        return {

            "attack": self.NAME,

            "enabled": self.enabled,

            "modified": self.frames_modified,

            "passed": self.frames_passed,

        }


# ============================================================
# Brake Spoof
# ============================================================

class BrakeSpoofAttack(_SpoofAttack):

    NAME = "Brake Spoof"

    TARGET_CAN_ID = BRAKE

    def __init__(
        self,
        brake_value: int = 100,
        **kwargs,
    ):

        super().__init__(**kwargs)

        self.brake_value = max(
            0,
            min(100, brake_value),
        )

    def spoof_payload(self, frame):

        return [

            self.brake_value

        ]


# ============================================================
# Steering Spoof
# ============================================================

class SteeringSpoofAttack(_SpoofAttack):

    NAME = "Steering Spoof"

    TARGET_CAN_ID = STEERING

    def __init__(
        self,
        steering_angle: int = 120,
        **kwargs,
    ):

        super().__init__(**kwargs)

        self.angle = steering_angle

    def spoof_payload(self, frame):

        return [

            self.angle & 0xFF,

            (self.angle >> 8) & 0xFF,

        ]


# ============================================================
# Temperature Spoof
# ============================================================

class TemperatureSpoofAttack(_SpoofAttack):

    NAME = "Temperature Spoof"

    TARGET_CAN_ID = ENGINE_TEMP

    def __init__(
        self,
        temperature: int = 150,
        **kwargs,
    ):

        super().__init__(**kwargs)

        self.temperature = temperature

    def spoof_payload(self, frame):

        return [

            self.temperature

        ]


# ============================================================
# Fuel Spoof
# ============================================================

class FuelSpoofAttack(_SpoofAttack):

    NAME = "Fuel Spoof"

    TARGET_CAN_ID = FUEL_LEVEL

    def __init__(
        self,
        fuel_level: int = 100,
        **kwargs,
    ):

        super().__init__(**kwargs)

        self.level = max(
            0,
            min(100, fuel_level),
        )

    def spoof_payload(self, frame):

        return [

            self.level

        ]


# ============================================================
# Registry
# ============================================================

ALL_SPOOF_ATTACKS = [

    BrakeSpoofAttack,

    SteeringSpoofAttack,

    TemperatureSpoofAttack,

    FuelSpoofAttack,

]