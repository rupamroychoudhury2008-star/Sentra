"""
Sentra WebSocket Connection Manager

Maintains all active websocket connections and
provides broadcast utilities.

Author: Sentra
"""

from __future__ import annotations

import asyncio
from typing import List

from fastapi import WebSocket


class ConnectionManager:
    """
    Manages active websocket clients.
    """

    def __init__(self):

        self.active_connections: List[WebSocket] = []

        self.total_connections = 0

    # --------------------------------------------------
    # Connection Management
    # --------------------------------------------------

    async def connect(
        self,
        websocket: WebSocket,
    ):

        await websocket.accept()

        self.active_connections.append(
            websocket
        )

        self.total_connections += 1

        print(
            f"[WebSocket] Connected "
            f"({len(self.active_connections)} clients)"
        )

    async def disconnect(
        self,
        websocket: WebSocket,
    ):

        if websocket in self.active_connections:

            self.active_connections.remove(
                websocket
            )

        print(
            f"[WebSocket] Disconnected "
            f"({len(self.active_connections)} clients)"
        )

    # --------------------------------------------------
    # Send
    # --------------------------------------------------

    async def send_json(
        self,
        websocket: WebSocket,
        data: dict,
    ):

        await websocket.send_json(data)

    async def send_text(
        self,
        websocket: WebSocket,
        text: str,
    ):

        await websocket.send_text(text)

    # --------------------------------------------------
    # Broadcast
    # --------------------------------------------------

    async def broadcast_json(
        self,
        data: dict,
    ):

        if not self.active_connections:
            return

        disconnected = []

        async def send(ws):
            try:
                await ws.send_json(data)
            except Exception:
                disconnected.append(ws)

        await asyncio.gather(
            *(send(ws) for ws in self.active_connections),
            return_exceptions=True,)
        
        for ws in disconnected:

            if ws in self.active_connections:

                self.active_connections.remove(
                    ws
                )

        for websocket in self.active_connections:

            try:

                await websocket.send_json(data)

            except Exception:

                disconnected.append(
                    websocket
                )

        for websocket in disconnected:

            if websocket in self.active_connections:

                self.active_connections.remove(
                    websocket
                )

    async def broadcast_text(
        self,
        text: str,
    ):

        if not self.active_connections:
            return

        disconnected = []

        for websocket in self.active_connections:

            try:

                await websocket.send_text(text)

            except Exception:

                disconnected.append(
                    websocket
                )

        for websocket in disconnected:

            if websocket in self.active_connections:

                self.active_connections.remove(
                    websocket
                )

    # --------------------------------------------------
    # Ping
    # --------------------------------------------------

    async def heartbeat(self):

        while True:

            await self.broadcast_json(

                {

                    "type": "heartbeat",

                    "clients": len(
                        self.active_connections
                    ),

                }

            )

            await asyncio.sleep(5)

    # --------------------------------------------------
    # Information
    # --------------------------------------------------

    @property
    def connected_clients(self):

        return len(self.active_connections)

    def statistics(self):

        return {

            "connected_clients": len(
                self.active_connections
            ),

            "total_connections": self.total_connections,

        }

    # --------------------------------------------------
    # Cleanup
    # --------------------------------------------------

    async def disconnect_all(self):

        for websocket in list(
            self.active_connections
        ):

            try:

                await websocket.close()

            except Exception:

                pass

        self.active_connections.clear()


manager = ConnectionManager()