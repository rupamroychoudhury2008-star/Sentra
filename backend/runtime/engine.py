"""
Sentra Runtime Engine

Coordinates the real-time IDS pipeline.
"""

from __future__ import annotations

import time
from collections import deque

from backend.attacks.attack_manager import AttackManager
from backend.detector.detector import Detector
from backend.detector.threat import ThreatEngine


class RuntimeEngine:

    MAX_HISTORY = 500

    def __init__(
        self,
        detector: Detector = None,
        attack_manager: AttackManager = None,
        statistics=None,
    ):

        self.detector = detector or Detector()
        self.attack_manager = attack_manager or AttackManager()
        self.threat_engine = ThreatEngine()

        self.statistics = statistics

        self.running = False
        self.paused = False

        self.start_time = 0.0
        self.stop_time = 0.0

        self.last_frame = None
        self.last_prediction = None
        self.last_alert = None

        self.prediction_history = deque(maxlen=self.MAX_HISTORY)
        self.alert_history = deque(maxlen=self.MAX_HISTORY)
        self.frame_history = deque(maxlen=self.MAX_HISTORY)

    # --------------------------------------------------
    # Runtime Controls
    # --------------------------------------------------

    def start(self):

        if self.running:
            return

        self.running = True
        self.paused = False
        self.start_time = time.time()

        print("Runtime Started")

    def stop(self):

        if not self.running:
            return

        self.running = False
        self.paused = False
        self.stop_time = time.time()

        print("Runtime Stopped")

    def pause(self):

        if self.running:
            self.paused = True

    def resume(self):

        if self.running:
            self.paused = False

    def reset(self):

        self.last_frame = None
        self.last_prediction = None
        self.last_alert = None

        self.prediction_history.clear()
        self.alert_history.clear()
        self.frame_history.clear()

        if self.statistics:
            self.statistics.reset()

    @property
    def uptime(self):

        if not self.running:
            return 0.0

        return time.time() - self.start_time

    @property
    def status(self):

        if not self.running:
            return "STOPPED"

        if self.paused:
            return "PAUSED"

        return "RUNNING"

    # --------------------------------------------------
    # Process Frame
    # --------------------------------------------------

    def process_frame(
        self,
        frame,
        vehicle=None,
    ):

        if not self.running:
            return None

        if self.paused:
            return None

        self.last_frame = frame

        start = time.perf_counter()

        prediction = self.detector.predict(
            frame,
            vehicle,
        )

        latency = time.perf_counter() - start

        if self.statistics:
            self.statistics.record_latency(latency)

        #
        # Threat Evaluation
        #

        if hasattr(self.threat_engine, "evaluate"):

            threat = self.threat_engine.evaluate(prediction)

            result = {
                **prediction,
                **threat,
            }

        else:

            result = prediction

        #
        # Statistics
        #

        if self.statistics:

            self.statistics.record_frame()

            if result.get("is_attack", False):
                self.statistics.record_attack()
            else:
                self.statistics.record_normal()

            if result.get("severity", 1) >= 3:
                self.statistics.record_alert()

        #
        # History
        #

        self.last_prediction = result

        self.prediction_history.append(result)

        self.frame_history.append(frame)

        if result.get("severity", 1) >= 3:

            self.last_alert = result

            self.alert_history.append(result)

        return result

    # --------------------------------------------------

    def step(
        self,
        frame,
        vehicle=None,
    ):
        return self.process_frame(
            frame,
            vehicle,
        )

    # --------------------------------------------------

    def run(
        self,
        frame_source,
        vehicle=None,
        delay=0.0,
    ):

        self.start()

        try:

            for frame in frame_source:

                if not self.running:
                    break

                while self.paused and self.running:
                    time.sleep(0.05)

                result = self.process_frame(
                    frame,
                    vehicle,
                )

                if result is not None:
                    yield result

                if delay:
                    time.sleep(delay)

        finally:

            self.stop()

    # --------------------------------------------------

    def latest_prediction(self):
        return self.last_prediction

    def latest_alert(self):
        return self.last_alert

    def prediction_history_list(self):
        return list(self.prediction_history)

    def alert_history_list(self):
        return list(self.alert_history)

    def frame_history_list(self):
        return list(self.frame_history)