"""
RPM Spoof Attack
"""

from backend.attacks.attack_engine import Attack
from backend.config.can_ids import ENGINE_RPM


class RPMSpoofAttack(Attack):

    def __init__(self):
        super().__init__("RPM Spoof")

    def apply(self, frames):

        if not self.enabled:
            return frames

        for frame in frames:
            if frame.can_id == ENGINE_RPM:
                frame.data = [0xFF, 0xFF]
                frame.is_malicious = True
                frame.attack_type = self.name

        return frames