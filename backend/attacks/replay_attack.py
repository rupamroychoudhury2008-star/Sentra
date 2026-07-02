"""
Sentra Replay Attack

Records legitimate CAN frames and later replays them to simulate
a CAN replay attack.

Author: Sentra
"""

from __future__ import annotations

from collections import deque
from copy import deepcopy
import random

from backend.attacks.attack_engine import Attack


class ReplayAttack(Attack):
    """
    CAN Replay Attack

    Workflow

    Normal Traffic
          ↓
      Record Frames
          ↓
      Buffer Filled
          ↓
      Replay Old Frames
    """

    NAME = "Replay Attack"

    def __init__(
        self,
        buffer_size: int = 300,
        replay_probability: float = 0.30,
    ):

        super().__init__(self.NAME)

        self.buffer = deque(maxlen=buffer_size)

        self.replay_probability = replay_probability

        self.frames_recorded = 0

        self.frames_replayed = 0

    # --------------------------------------------------
    # Recording
    # --------------------------------------------------

    def record(self, frame):

        self.buffer.append(

            deepcopy(frame)

        )

        self.frames_recorded += 1

    # --------------------------------------------------
    # Replay
    # --------------------------------------------------

    def replay(self):

        if not self.buffer:

            return None

        frame = deepcopy(

            random.choice(

                list(self.buffer)

            )

        )

        frame.is_malicious = True

        frame.attack_type = self.NAME

        self.frames_replayed += 1

        return frame

    # --------------------------------------------------
    # Processing
    # --------------------------------------------------

    def apply(self, frames):

        if not self.enabled:

            for frame in frames:
                self.record(frame)

            return frames

        for frame in frames:
            self.record(frame)

        if len(self.buffer) < 10:

            return frames

        if random.random() > self.replay_probability:

            return frames

        replay = self.replay()

        if replay is None:
            return frames
        frames.append(replay)
        
        return frames

    # --------------------------------------------------
    # Utilities
    # --------------------------------------------------

    def clear(self):

        self.buffer.clear()

        self.frames_recorded = 0

        self.frames_replayed = 0

    def statistics(self):

        return {

            "attack": self.NAME,

            "enabled": self.enabled,

            "buffer_size": len(self.buffer),

            "frames_recorded": self.frames_recorded,

            "frames_replayed": self.frames_replayed,

        }

    def __len__(self):

        return len(self.buffer)

    def __str__(self):

        return (

            f"{self.NAME}("

            f"enabled={self.enabled}, "

            f"buffer={len(self.buffer)}, "

            f"recorded={self.frames_recorded}, "

            f"replayed={self.frames_replayed}"

            f")"

        )