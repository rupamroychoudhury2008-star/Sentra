"""
Gear Spoof Attack
"""

from backend.attacks.attack_engine import Attack
from backend.config.can_ids import GEAR


class GearSpoofAttack(Attack):

    def __init__(self):
        super().__init__("Gear Spoof")

    def apply(self, frames):

        if not self.enabled:
            return frames

        for frame in frames:
            if frame.can_id == GEAR:
                frame.data = [7]      # Invalid gear
                frame.is_malicious = True
                frame.attack_type = self.name

        return frames