"""
Sentra Threat Assessment Engine

Converts model predictions into
human-readable threat levels.

Author: Sentra
"""

from __future__ import annotations

from dataclasses import dataclass


@dataclass
class ThreatResult:
    attack: str
    confidence: float
    threat: str
    severity: int
    recommended_action: str
    is_attack: bool


class ThreatEngine:

    LEVELS = {
        "LOW": 1,
        "MEDIUM": 2,
        "HIGH": 3,
        "CRITICAL": 4,
    }

    # --------------------------------------------------
    # Public API
    # --------------------------------------------------

    def evaluate(self, prediction: dict) -> dict:
        """
        Converts detector prediction into
        a threat assessment dictionary.
        """

        attack = prediction.get("attack", "Normal")
        confidence = prediction.get("confidence", 0.0)

        result = self.assess(
            attack,
            confidence,
        )

        return {
            "threat": result.threat,
            "severity": result.severity,
            "recommended_action": result.recommended_action,
            "is_attack": result.is_attack,
        }

    # --------------------------------------------------
    # Threat Assessment
    # --------------------------------------------------

    def assess(
        self,
        attack: str,
        confidence: float,
    ) -> ThreatResult:

        if attack == "Normal":

            return ThreatResult(
                attack=attack,
                confidence=confidence,
                threat="LOW",
                severity=1,
                recommended_action="No action required.",
                is_attack=False,
            )

        if confidence >= 0.99:
            level = "CRITICAL"

        elif confidence >= 0.95:
            level = "HIGH"

        elif confidence >= 0.80:
            level = "MEDIUM"

        else:
            level = "LOW"

        return ThreatResult(
            attack=attack,
            confidence=confidence,
            threat=level,
            severity=self.LEVELS[level],
            recommended_action=self.action(
                attack,
                level,
            ),
            is_attack=True,
        )

    # --------------------------------------------------
    # Recommended Actions
    # --------------------------------------------------

    def action(
        self,
        attack: str,
        level: str,
    ) -> str:

        actions = {

            "Replay":
                "Ignore repeated CAN frames and verify ECU synchronization.",

            "DoS":
                "Limit CAN traffic and isolate suspected ECU.",

            "RPM Spoof":
                "Validate engine RPM from redundant sensors.",

            "Speed Spoof":
                "Cross-check wheel speed sensors.",

            "Gear Spoof":
                "Verify transmission state.",

            "Brake Spoof":
                "Switch braking system into safe mode.",

            "Steering Spoof":
                "Limit steering assistance and alert driver.",

            "Fuel Spoof":
                "Validate fuel sensor values.",

            "Temperature Spoof":
                "Cross-check engine temperature sensor.",

            "Fuzzy":
                "Ignore malformed CAN frames.",

        }

        return actions.get(
            attack,
            "Investigate anomalous CAN traffic.",
        )