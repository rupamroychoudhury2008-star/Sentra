"""
CAN Bus
"""

from backend.simulator.ecus import (
    EngineECU,
    TransmissionECU,
    BrakeECU,
    SteeringECU,
    FuelECU,
    ClimateECU,
    BodyECU,
    ABSECU,
)


class CANBus:

    def __init__(self):

        self.ecus = [

            EngineECU(),

            TransmissionECU(),

            BrakeECU(),

            SteeringECU(),

            FuelECU(),

            ClimateECU(),

            BodyECU(),

            ABSECU()

        ]

    def generate(self, vehicle):

        frames = []

        for ecu in self.ecus:
            frames.extend(ecu.generate_frames(vehicle))

        return frames