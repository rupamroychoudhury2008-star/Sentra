"""
Sentra WebSocket Broadcaster

Continuously broadcasts runtime events to all
connected dashboard clients.
"""

from __future__ import annotations

import asyncio
from typing import Optional

from backend.runtime.session import runtime
from backend.websocket.manager import manager
from backend.websocket.events import (
    runtime_event,
    statistics_event,
    prediction_event,
    alert_event,
    vehicle_event,
    frame_event,
)


class Broadcaster:

    def __init__(
        self,
        interval: float = 0.10,
    ):

        self.interval = interval

        self.running = False

        self.task: Optional[asyncio.Task] = None

        self._last_runtime = None
        self._last_statistics = None
        self._last_prediction = None
        self._last_alert = None
        self._last_vehicle = None
        self._last_frame = None

    # --------------------------------------------------

    async def run(self):

        self.running = True

        print()
        print("=" * 60)
        print("WebSocket Broadcaster Started")
        print("=" * 60)

        while self.running:

            try:

                await self.broadcast()

            except Exception as e:

                print("[Broadcaster]", e)

            await asyncio.sleep(self.interval)

    # --------------------------------------------------

    async def broadcast(self):

        #
        # Runtime
        #

        runtime_state = runtime.runtime_status()

        if runtime_state != self._last_runtime:

            self._last_runtime = runtime_state

            await manager.broadcast_json(
                runtime_event(runtime_state)
            )

        #
        # Statistics
        #

        statistics = runtime.statistics_summary()

        if statistics != self._last_statistics:

            self._last_statistics = statistics

            await manager.broadcast_json(
                statistics_event(statistics)
            )

        #
        # Vehicle
        #

        vehicle = runtime.latest_vehicle()

        if (
            vehicle is not None
            and vehicle != self._last_vehicle
        ):

            self._last_vehicle = vehicle

            await manager.broadcast_json(
                vehicle_event(vehicle)
            )

        #
        # Frame
        #

        frame = runtime.latest_frame()

        if (
            frame is not None
            and frame != self._last_frame
        ):

            self._last_frame = frame

            await manager.broadcast_json(
                frame_event(frame)
            )

        #
        # Prediction
        #

        prediction = runtime.latest_prediction()

        if (
            prediction is not None
            and prediction != self._last_prediction
        ):

            self._last_prediction = prediction

            await manager.broadcast_json(
                prediction_event(prediction)
            )

        #
        # Alert
        #

        alert = runtime.latest_alert()

        if (
            alert is not None
            and alert != self._last_alert
        ):

            self._last_alert = alert

            await manager.broadcast_json(
                alert_event(alert)
            )

    # --------------------------------------------------

    async def start(self):

        if self.running:
            return

        self.task = asyncio.create_task(
            self.run()
        )

    async def stop(self):

        self.running = False

        if self.task:
            await self.task

    # --------------------------------------------------

    def status(self):

        return {
            "running": self.running,
            "clients": manager.connected_clients,
            "interval": self.interval,
        }


broadcaster = Broadcaster()