"""
Sentra DoS Attack

High-frequency CAN frame injection attack.

The attack simulates a Denial-of-Service attack by repeatedly
injecting malicious CAN frames onto the CAN bus.

Author: Sentra
"""

from __future__ import annotations

import random
import time


from backend.attacks.attack_engine import Attack

from backend.simulator.can_frame import CANFrame


class DoSAttack(Attack):
    """
    CAN Denial-of-Service Attack

    Generates malicious high-priority CAN frames.
    """

    NAME = "DoS Attack"

    def __init__(
        self,
        injection_probability: float = 0.50,
        target_can_id: int = 0x000,
    ):

        super().__init__("DoS Attack")

        self.injection_probability = injection_probability

        self.target_can_id = target_can_id

        self.frames_generated = 0

        self.frames_passed = 0

        self.last_attack_time = 0

    # --------------------------------------------------
    # Malicious Frame
    # --------------------------------------------------

    def malicious_frame(self):

        frame = CANFrame(

            can_id=self.target_can_id,

            dlc=8,

            data=[

                random.randint(0, 255)

                for _ in range(8)

            ],

            source_ecu="Attacker",

        )

        frame.timestamp = time.time()

        frame.is_malicious = True

        frame.attack_type = self.NAME

        return frame

    # --------------------------------------------------
    # Main Processing
    # --------------------------------------------------

    def apply(self, frames):

        if not self.enabled:

            self.frames_passed += 1

            return frames

        if random.random() > self.injection_probability:

            self.frames_passed += 1

            return frames

        attack_frame = self.malicious_frame()

        self.frames_generated += 1

        self.last_attack_time = attack_frame.timestamp
        
        return frames + [attack_frame]

    # --------------------------------------------------
    # Controls
    # --------------------------------------------------

    def set_probability(
        self,
        probability: float,
    ):

        self.injection_probability = max(

            0.0,

            min(1.0, probability)

        )

    def statistics(self):

        return {

            "attack": self.NAME,

            "enabled": self.enabled,

            "frames_generated": self.frames_generated,

            "frames_passed": self.frames_passed,

            "probability": self.injection_probability,

            "last_attack_time": self.last_attack_time,

        }

    def reset(self):

        self.frames_generated = 0

        self.frames_passed = 0

        self.last_attack_time = 0

    def __str__(self):

        return (

            f"{self.NAME}("

            f"enabled={self.enabled}, "

            f"generated={self.frames_generated}, "

            f"passed={self.frames_passed}, "

            f"probability={self.injection_probability:.2f}"

            f")"

        )