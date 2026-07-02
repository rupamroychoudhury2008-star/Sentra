"""
Sentra Runtime Statistics

Tracks real-time runtime statistics for the IDS.

Author: Sentra
"""

from __future__ import annotations

import time
from dataclasses import dataclass, field


@dataclass
class RuntimeStatistics:
    """
    Runtime statistics collector.
    """

    # Frame Statistics
    frames_processed: int = 0
    normal_frames: int = 0
    attack_frames: int = 0
    alerts_generated: int = 0

    # Timing
    start_time: float = field(default_factory=time.time)
    last_prediction_time: float = 0.0

    # Latency
    total_latency: float = 0.0
    max_latency: float = 0.0

    # --------------------------------------------------
    # Recording
    # --------------------------------------------------

    def record_frame(self):

        self.frames_processed += 1

    def record_normal(self):

        self.normal_frames += 1

    def record_attack(self):

        self.attack_frames += 1

    def record_alert(self):

        self.alerts_generated += 1

    def record_latency(
        self,
        latency: float,
    ):

        self.total_latency += latency

        self.max_latency = max(
            self.max_latency,
            latency,
        )

        self.last_prediction_time = time.time()

    # --------------------------------------------------
    # Properties
    # --------------------------------------------------

    @property
    def uptime(self):

        return time.time() - self.start_time

    @property
    def fps(self):

        if self.uptime <= 0:

            return 0.0

        return self.frames_processed / self.uptime

    @property
    def average_latency(self):

        if self.frames_processed == 0:

            return 0.0

        return self.total_latency / self.frames_processed

    # --------------------------------------------------
    # Summary
    # --------------------------------------------------

    def summary(self):

        return {

            "frames_processed": self.frames_processed,

            "normal_frames": self.normal_frames,

            "attack_frames": self.attack_frames,

            "alerts_generated": self.alerts_generated,

            "uptime_seconds": round(self.uptime, 2),

            "fps": round(self.fps, 2),

            "average_latency_ms": round(
                self.average_latency * 1000,
                3,
            ),

            "max_latency_ms": round(
                self.max_latency * 1000,
                3,
            ),

            "last_prediction_time": self.last_prediction_time,

        }

    # --------------------------------------------------
    # Reset
    # --------------------------------------------------

    def reset(self):

        self.frames_processed = 0
        self.normal_frames = 0
        self.attack_frames = 0
        self.alerts_generated = 0

        self.total_latency = 0.0
        self.max_latency = 0.0

        self.start_time = time.time()

        self.last_prediction_time = 0.0

    # --------------------------------------------------
    # String Representation
    # --------------------------------------------------

    def __repr__(self):

        return (

            f"RuntimeStatistics("

            f"frames={self.frames_processed}, "

            f"attacks={self.attack_frames}, "

            f"alerts={self.alerts_generated}, "

            f"fps={self.fps:.2f}"

            f")"

        )