"""
Base ECU Class
"""

from abc import ABC, abstractmethod


class ECU(ABC):
    def __init__(self, name: str):
        self.name = name

    @abstractmethod
    def generate_frames(self, vehicle):
        """
        Return a list of CANFrame objects.
        """
        pass