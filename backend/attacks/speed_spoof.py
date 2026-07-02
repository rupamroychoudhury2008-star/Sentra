"""
Speed Spoof Attack
"""

from backend.attacks.attack_engine import Attack
from backend.config.can_ids import VEHICLE_SPEED


class SpeedSpoofAttack(Attack):

    def __init__(self):
        super().__init__("Speed Spoof")

    def apply(self, frames):

        if not self.enabled:
            return frames

        for frame in frames:
            if frame.can_id == VEHICLE_SPEED:
                # Fake speed = 255 km/h
                frame.data = [255, 0]
                frame.is_malicious = True
                frame.attack_type = self.name

        return frames