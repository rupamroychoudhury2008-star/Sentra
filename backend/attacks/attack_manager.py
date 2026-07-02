"""
Attack Manager
"""
from backend.attacks.dos_attack import DoSAttack
from backend.attacks.replay_attack import ReplayAttack
from backend.attacks.fuzzy_attack import FuzzyAttack
from backend.attacks.rpm_spoof import RPMSpoofAttack
from backend.attacks.speed_spoof import SpeedSpoofAttack
from backend.attacks.gear_spoof import GearSpoofAttack
from backend.attacks.spoof_attacks import (
    BrakeSpoofAttack,
    SteeringSpoofAttack,
    FuelSpoofAttack,
    TemperatureSpoofAttack,
)


class AttackManager:

    def __init__(self):

        self.attacks = [

            DoSAttack(),

            ReplayAttack(),

            FuzzyAttack(),

            RPMSpoofAttack(),

            SpeedSpoofAttack(),

            GearSpoofAttack(),

            BrakeSpoofAttack(),

            SteeringSpoofAttack(),

            FuelSpoofAttack(),

            TemperatureSpoofAttack(),

        ]

        # Enable every attack for now
        for attack in self.attacks:
            attack.enable()


class AttackManager:

    def __init__(self):
        self.attacks = []

    def add_attack(self, attack):
        self.attacks.append(attack)

    def enable_all(self):
        for attack in self.attacks:
            attack.enable()

    def disable_all(self):
        for attack in self.attacks:
            attack.disable()

    def clear(self):
        self.attacks.clear()

    def process(self, frames):

        for attack in self.attacks:
            frames = attack.apply(frames)

        return frames