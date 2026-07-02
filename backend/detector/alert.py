"""
Sentra Alert Engine

Receives detector predictions and converts them into
structured security alerts.

Author: Sentra
"""

from __future__ import annotations

import uuid
from time import time
from dataclasses import dataclass, asdict
from collections import deque


# ==========================================================
# Alert Object
# ==========================================================

@dataclass
class Alert:

    id: str

    timestamp: float

    attack: str

    confidence: float

    threat: str

    severity: int

    message: str

    recommended_action: str


# ==========================================================
# Alert Engine
# ==========================================================

class AlertEngine:

    """
    Sentra Alert Manager
    """

    HISTORY_SIZE = 1000

    def __init__(self):

        self.alerts = deque(

            maxlen=self.HISTORY_SIZE

        )

        self.total_alerts = 0

        self.critical_alerts = 0

        self.high_alerts = 0

        self.medium_alerts = 0

        self.low_alerts = 0

    # --------------------------------------------------
    # Create Alert
    # --------------------------------------------------

    def create(

        self,

        prediction: dict,

    ) -> Alert:

        return Alert(

            id=str(

                uuid.uuid4()

            ),

            timestamp=time(),

            attack=prediction["attack"],

            confidence=prediction["confidence"],

            threat=prediction["threat"],

            severity=prediction["severity"],

            message=f"{prediction['attack']} detected.",

            recommended_action=prediction[

                "recommended_action"

            ],

        )

    # --------------------------------------------------
    # Store
    # --------------------------------------------------

    def add(

        self,

        alert: Alert,

    ):

        self.alerts.append(

            alert

        )

        self.total_alerts += 1

        match alert.threat:

            case "CRITICAL":

                self.critical_alerts += 1

            case "HIGH":

                self.high_alerts += 1

            case "MEDIUM":

                self.medium_alerts += 1

            case _:

                self.low_alerts += 1
    # --------------------------------------------------
    # Process Prediction
    # --------------------------------------------------

    def process(
        self,
        prediction: dict,
    ) -> Alert:

        if not prediction.get("is_attack", False):
            return None

        alert = self.create(
            prediction
        )

        self.add(
            alert
        )

        return alert

    # --------------------------------------------------
    # Latest Alert
    # --------------------------------------------------

    def last_alert(self):

        if not self.alerts:
            return None

        return self.alerts[-1]

    # --------------------------------------------------
    # Get History
    # --------------------------------------------------

    def history(self):

        return list(self.alerts)

    # --------------------------------------------------
    # Clear History
    # --------------------------------------------------

    def clear(self):

        self.alerts.clear()

        self.total_alerts = 0

        self.critical_alerts = 0

        self.high_alerts = 0

        self.medium_alerts = 0

        self.low_alerts = 0

    # --------------------------------------------------
    # Total Alerts
    # --------------------------------------------------

    def __len__(self):

        return len(self.alerts)

    # --------------------------------------------------
    # Iterator
    # --------------------------------------------------

    def __iter__(self):

        return iter(self.alerts)
    # --------------------------------------------------
    # Pretty Print
    # --------------------------------------------------

    def print_alert(
        self,
        alert: Alert,
    ):

        print()

        print("=" * 60)

        print("SENTRA SECURITY ALERT")

        print("=" * 60)

        print(f"Alert ID     : {alert.id}")

        print(f"Attack       : {alert.attack}")

        print(f"Threat       : {alert.threat}")

        print(f"Severity     : {alert.severity}")

        print(f"Confidence   : {alert.confidence:.4f}")

        print(f"Timestamp    : {alert.timestamp}")

        print()

        print("Recommended Action")

        print("------------------------------")

        print(alert.recommended_action)

        print()

    # --------------------------------------------------
    # Print History
    # --------------------------------------------------

    def print_history(self):

        print()

        print("=" * 60)

        print("Alert History")

        print("=" * 60)

        print()

        if not self.alerts:

            print("No alerts.")

            return

        for alert in self.alerts:

            print(

                f"[{alert.threat:<8}] "

                f"{alert.attack:<20}"

                f"{alert.confidence:.3f}"

            )

        print()
    # --------------------------------------------------
    # Statistics
    # --------------------------------------------------

    def statistics(self):

        return {

            "total_alerts": self.total_alerts,

            "critical": self.critical_alerts,

            "high": self.high_alerts,

            "medium": self.medium_alerts,

            "low": self.low_alerts,

            "history_size": len(self.alerts),

        }

    # --------------------------------------------------
    # Export
    # --------------------------------------------------

    def export(self):

        return [

            asdict(alert)

            for alert in self.alerts

        ]

    # --------------------------------------------------
    # Health
    # --------------------------------------------------

    def health(self):

        return {

            "running": True,

            "history_size": len(self.alerts),

            "capacity": self.HISTORY_SIZE,

            **self.statistics(),

        }