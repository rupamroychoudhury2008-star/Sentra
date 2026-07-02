"""
Base Attack Class
"""

from abc import ABC, abstractmethod


class Attack(ABC):

    def __init__(self, name: str):
        self.name = name
        self.enabled = False

    def enable(self):
        self.enabled = True

    def disable(self):
        self.enabled = False

    @abstractmethod
    def apply(self, frames):
        """
        Modify a list of CAN frames.
        Must return a list of CAN frames.
        """
        raise NotImplementedError