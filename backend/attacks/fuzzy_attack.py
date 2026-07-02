"""
Sentra Fuzzy Attack

Randomly mutates CAN frames to simulate a CAN fuzzing attack.

Author: Sentra
"""

from __future__ import annotations


import random
from copy import deepcopy

from backend.attacks.attack_engine import Attack


class FuzzyAttack(Attack):
    """
    CAN Fuzzing Attack

    Randomly corrupts:

    - CAN ID
    - DLC
    - Payload bytes

    Used for IDS training.
    """

    NAME = "Fuzzy Attack"

    def __init__(
        self,
        mutation_probability: float = 0.40,
    ):

        super().__init__("Fuzzy Attack")

        self.mutation_probability = mutation_probability

        self.frames_mutated = 0

        self.frames_passed = 0

    # --------------------------------------------------
    # Random Mutations
    # --------------------------------------------------

    def mutate_can_id(self, frame):

        frame.can_id = random.randint(
            0,
            0x7FF,
        )

    def mutate_dlc(self, frame):

        frame.dlc = random.randint(
            0,
            8,
        )

        frame.data = frame.data[: frame.dlc]

        while len(frame.data) < frame.dlc:

            frame.data.append(

                random.randint(0, 255)

            )

    def mutate_payload(self, frame):

        if frame.dlc == 0:

            return

        mutations = random.randint(
            1,
            frame.dlc,
        )

        indexes = random.sample(

            range(frame.dlc),

            mutations,

        )

        for index in indexes:

            frame.data[index] = random.randint(
                0,
                255,
            )

    # --------------------------------------------------
    # Main Processing
    # --------------------------------------------------

    def apply(self, frames):

        if not self.enabled:

            self.frames_passed += len(frames)

            return frames

        modified_frames = []

        for frame in frames:

            if random.random() > self.mutation_probability:

                self.frames_passed += 1

                modified_frames.append(frame)

                continue

            mutated = deepcopy(frame)

            operation = random.choice(

                [

                    self.mutate_can_id,

                    self.mutate_dlc,

                    self.mutate_payload,

                ]

            )

            operation(mutated)

            mutated.is_malicious = True

            mutated.attack_type = self.NAME

            self.frames_mutated += 1

            modified_frames.append(mutated)

        return modified_frames

    # --------------------------------------------------
    # Controls
    # --------------------------------------------------

    def set_probability(
        self,
        probability: float,
    ):

        self.mutation_probability = max(

            0.0,

            min(1.0, probability),

        )

    def reset(self):

        self.frames_mutated = 0

        self.frames_passed = 0

    def statistics(self):

        return {

            "attack": self.NAME,

            "enabled": self.enabled,

            "mutation_probability": self.mutation_probability,

            "frames_mutated": self.frames_mutated,

            "frames_passed": self.frames_passed,

        }

    def __str__(self):

        return (

            f"{self.NAME}("

            f"enabled={self.enabled}, "

            f"mutated={self.frames_mutated}, "

            f"passed={self.frames_passed}, "

            f"probability={self.mutation_probability:.2f}"

            f")"

        )