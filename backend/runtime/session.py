"""
Sentra Runtime Session

Creates and manages the global runtime session.

Author: Sentra
"""

import threading
import time

from backend.attacks.attack_manager import AttackManager
from backend.detector.detector import Detector
from backend.runtime.engine import RuntimeEngine
from backend.runtime.statistics import RuntimeStatistics
from backend.simulator.simulator import CANSimulator

LOOP_DELAY = 0.05  # seconds


class RuntimeSession:
    """
    Global runtime session.

    Holds every runtime component used by the
    FastAPI server.
    """

    def __init__(self):

        # Core Components
        self.detector = Detector()

        self.attack_manager = AttackManager()

        self.statistics = RuntimeStatistics()

        self.simulator = CANSimulator()

        self.worker = None

        self.engine = RuntimeEngine(
            detector=self.detector,
            attack_manager=self.attack_manager,
            statistics=self.statistics,
        )

    # --------------------------------------------------
    # Runtime Controls
    # --------------------------------------------------

    def start(self):
        if self.engine.running:
            return

        self.engine.start()

        if self.worker is None or not self.worker.is_alive():
            self.worker = threading.Thread(
                target=self.runtime_loop,
                daemon=True,
            )
            self.worker.start()

    def stop(self):
        self.engine.stop()

        if self.worker and self.worker.is_alive():
            self.worker.join(timeout=1.0)

        self.worker = None

    def pause(self):
        self.engine.pause()

    def resume(self):
        self.engine.resume()

    # --------------------------------------------------
    # Processing
    # --------------------------------------------------

    def process_frame(
        self,
        frame,
        vehicle=None,
    ):
        return self.engine.process_frame(
            frame,
            vehicle,
        )

    # --------------------------------------------------
    # Runtime Information
    # --------------------------------------------------

    def statistics_summary(self):
        return self.statistics.summary()

    def runtime_status(self):
        return {
            "status": self.engine.status,
            "running": self.engine.running,
            "paused": self.engine.paused,
            "uptime": round(
                self.engine.uptime,
                2,
            ),
        }

    def latest_prediction(self):
        return self.engine.latest_prediction()

    def latest_alert(self):
        return self.engine.latest_alert()

    def latest_vehicle(self):
        """
        Latest simulated vehicle telemetry.
        """
        return self.simulator.vehicle

    def latest_frame(self):
        """
        Latest processed CAN frame.
        """
        return getattr(self.engine, "last_frame", None)

    # --------------------------------------------------
    # Runtime Loop
    # --------------------------------------------------

    def runtime_loop(self):

        while self.engine.running:

            try:

                if self.engine.paused:
                    time.sleep(LOOP_DELAY)
                    continue

                #
                # Update vehicle state
                #
                self.simulator.update_vehicle()

                #
                # Generate CAN frames
                #
                frames = self.simulator.generate_frames()

                #
                # Inject attacks
                #
                frames = self.attack_manager.process(frames)

                #
                # Process every frame
                #
                for frame in frames:

                    # Store latest frame for WebSocket clients
                    self.engine.last_frame = frame

                    self.process_frame(
                        frame,
                        self.simulator.vehicle,
                    )

                time.sleep(LOOP_DELAY)

            except Exception as e:

                print(f"Runtime loop error: {e}")

                time.sleep(LOOP_DELAY)


# --------------------------------------------------
# Global Runtime Session
# --------------------------------------------------

runtime = RuntimeSession()