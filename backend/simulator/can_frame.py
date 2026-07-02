"""
Sentra
CAN Frame Definition

Represents a single CAN Bus frame transmitted by a vehicle ECU.
"""

from dataclasses import dataclass, field
from typing import List
import time


@dataclass(slots=True)
class CANFrame:
    """
    Represents one CAN bus message.

    Attributes
    ----------
    timestamp : float
        Unix timestamp when the frame was generated.

    can_id : int
        11-bit CAN Identifier.

    dlc : int
        Data Length Code (0-8 bytes).

    data : List[int]
        Payload bytes.

    source_ecu : str
        ECU that generated the frame.

    is_malicious : bool
        Whether this frame belongs to an attack.

    attack_type : str
        Name of attack (Normal, DoS, Replay, etc.).
    """

    can_id: int
    dlc: int
    data: List[int]

    source_ecu: str

    timestamp: float = field(default_factory=time.time)

    is_malicious: bool = False

    attack_type: str = "Normal"

    def __post_init__(self):
        """
        Validate frame after initialization.
        """

        if not (0 <= self.can_id <= 0x7FF):
            raise ValueError(
                "CAN ID must be between 0x000 and 0x7FF."
            )

        if not (0 <= self.dlc <= 8):
            raise ValueError(
                "DLC must be between 0 and 8."
            )

        if len(self.data) != self.dlc:
            raise ValueError(
                "Length of data must equal DLC."
            )

        for byte in self.data:
            if not (0 <= byte <= 255):
                raise ValueError(
                    "CAN data bytes must be between 0 and 255."
                )

    def to_dict(self) -> dict:
        """
        Convert frame into dictionary.
        """

        return {
            "timestamp": self.timestamp,
            "can_id": hex(self.can_id),
            "dlc": self.dlc,
            "data": self.data,
            "source_ecu": self.source_ecu,
            "is_malicious": self.is_malicious,
            "attack_type": self.attack_type,
        }

    def __str__(self) -> str:
        """
        Human-readable representation.
        """

        data_hex = " ".join(f"{byte:02X}" for byte in self.data)

        return (
            f"[{self.source_ecu}] "
            f"ID={hex(self.can_id)} "
            f"DLC={self.dlc} "
            f"DATA=[{data_hex}] "
            f"Attack={self.attack_type}"
        )