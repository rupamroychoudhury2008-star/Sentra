"""
Sentra Dataset Schema

Defines the structure of every dataset record.
"""

from dataclasses import dataclass, asdict
from typing import Dict

from backend.features.extractor import FEATURE_NAMES


@dataclass(slots=True)
class DatasetRecord:
    """
    Represents one ML sample.

    Every CAN frame eventually becomes one DatasetRecord.
    """

    timestamp: float

    can_id: int

    dlc: int

    byte_mean: float

    byte_std: float

    byte_max: int

    byte_min: int

    entropy: float

    id_frequency: float

    mean_interval: float

    std_interval: float

    window_size: int

    speed: float

    rpm: float

    gear: int

    throttle: float

    brake: float

    steering: float

    engine_temp: float

    fuel_level: float

    is_malicious: int

    attack_label: str

    attack_id: int

    def to_dict(self) -> Dict:
        return asdict(self)

    def to_csv(self):
        return [
            self.timestamp,
            self.can_id,
            self.dlc,
            self.byte_mean,
            self.byte_std,
            self.byte_max,
            self.byte_min,
            self.entropy,
            self.id_frequency,
            self.mean_interval,
            self.std_interval,
            self.window_size,
            self.speed,
            self.rpm,
            self.gear,
            self.throttle,
            self.brake,
            self.steering,
            self.engine_temp,
            self.fuel_level,
            self.is_malicious,
            self.attack_label,
            self.attack_id,
        ]

    @classmethod
    def headers(cls):
        return [
            *FEATURE_NAMES,
            "attack_label",
            "attack_id",
        ]

    @classmethod
    def from_features(
        cls,
        features: Dict,
        attack_label: str,
        attack_id: int,
    ):
        """
        Build DatasetRecord from extracted features.
        """

        return cls(

            timestamp=features["timestamp"],

            can_id=features["can_id"],

            dlc=features["dlc"],

            byte_mean=features["byte_mean"],

            byte_std=features["byte_std"],

            byte_max=features["byte_max"],

            byte_min=features["byte_min"],

            entropy=features["entropy"],

            id_frequency=features["id_frequency"],

            mean_interval=features["mean_interval"],

            std_interval=features["std_interval"],

            window_size=features["window_size"],

            speed=features["speed"],

            rpm=features["rpm"],

            gear=features["gear"],

            throttle=features["throttle"],

            brake=features["brake"],

            steering=features["steering"],

            engine_temp=features["engine_temp"],

            fuel_level=features["fuel_level"],

            is_malicious=features["is_malicious"],

            attack_label=attack_label,

            attack_id=attack_id,
        )