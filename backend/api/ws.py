"""
Sentra WebSocket API Router

Exposes the `/ws` WebSocket endpoint used by dashboard clients to
receive live Sentra runtime events (predictions, statistics, alerts).

This module owns all FastAPI-specific WebSocket wiring: accepting
connections, registering/unregistering clients with the
ConnectionManager, starting the shared Broadcaster, handling
ping/pong and heartbeat traffic, and gracefully handling client
disconnects.

It contains NO broadcasting logic of its own — all event
broadcasting is delegated entirely to
`backend.websocket.broadcaster.broadcaster`.

Author: Sentra
"""

from __future__ import annotations

import asyncio
import json
from typing import Optional

from fastapi import APIRouter, WebSocket, WebSocketDisconnect

from backend.websocket.broadcaster import broadcaster
from backend.websocket.manager import manager

router = APIRouter(
    tags=["WebSocket"],
)

# --------------------------------------------------
# Configuration
# --------------------------------------------------

# Interval, in seconds, between server-initiated heartbeat packets.
HEARTBEAT_INTERVAL: float = 15.0


# --------------------------------------------------
# Heartbeat
# --------------------------------------------------

async def _heartbeat(websocket: WebSocket) -> None:
    """
    Periodically send heartbeat packets to a single client.

    Runs until cancelled (i.e. when the owning connection's task
    group is torn down on disconnect) or until sending fails because
    the client has gone away.

    Args:
        websocket: The client connection to send heartbeats to.
    """

    try:

        while True:

            await asyncio.sleep(HEARTBEAT_INTERVAL)

            await manager.send_json(
                websocket,
                {"event": "heartbeat"},
            )

    except (asyncio.CancelledError, Exception):

        # Heartbeat failures are expected once the socket is closed;
        # the receive loop in `websocket_endpoint` is the source of
        # truth for disconnect handling, so we simply stop here.
        return


# --------------------------------------------------
# WebSocket Endpoint
# --------------------------------------------------

@router.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket) -> None:
    """
    Handle a single dashboard client's WebSocket lifecycle.

    Flow:
        1. Accept the connection and register it with the
           ConnectionManager.
        2. Start the shared Broadcaster if it is not already running.
        3. Send a "connected" event to the newly connected client.
        4. Launch a background heartbeat task for this client.
        5. Loop, receiving messages from the client and responding
           to "ping" messages with "pong".
        6. On disconnect (graceful or otherwise), clean up the
           heartbeat task and unregister the client from the
           ConnectionManager.

    Args:
        websocket: The incoming WebSocket connection from FastAPI.
    """

    await manager.connect(websocket)

    # Ensure the broadcast loop is running. Broadcaster.start() is a
    # no-op if it is already active, so this is safe to call on
    # every new connection.
    await broadcaster.start()

    # NOTE: `connected_event` was not present in the provided
    # events.py, so this sends an inline event dict rather than
    # inventing a new event-builder function. If a
    # `connected_event()` helper exists in your real events.py,
    # swap this line to use it for consistency with the other
    # event types.
    await manager.send_json(
        websocket,
        {
            "event": "connected",
            "data": {
                "clients": manager.connected_clients,
            },
        },
    )

    heartbeat_task: Optional[asyncio.Task] = asyncio.create_task(
        _heartbeat(websocket)
    )

    try:

        while True:

            raw_message = await websocket.receive_text()

            try:

                message = json.loads(raw_message)

            except (json.JSONDecodeError, TypeError):

                # Ignore malformed payloads rather than dropping
                # the connection over a single bad message.
                continue

            message_type = message.get("type") if isinstance(message, dict) else None

            if message_type == "ping":

                await manager.send_json(
                    websocket,
                    {"event": "pong"},
                )

    except WebSocketDisconnect:

        # Expected when the client closes the connection normally.
        pass

    finally:

        heartbeat_task.cancel()

        manager.disconnect(websocket)