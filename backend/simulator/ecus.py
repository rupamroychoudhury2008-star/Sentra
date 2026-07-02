"""
ECU Implementations
"""

from backend.simulator.ecu import ECU
from backend.simulator.can_frame import CANFrame

from backend.config.can_ids import *


class EngineECU(ECU):

    def __init__(self):
        super().__init__("Engine ECU")

    def generate_frames(self, vehicle):

        return [

            CANFrame(
                can_id=ENGINE_RPM,
                dlc=2,
                data=[
                    vehicle.rpm & 0xFF,
                    (vehicle.rpm >> 8) & 0xFF
                ],
                source_ecu=self.name
            ),

            CANFrame(
                can_id=ENGINE_TEMP,
                dlc=1,
                data=[int(vehicle.engine_temperature)],
                source_ecu=self.name
            ),

            CANFrame(
                can_id=THROTTLE,
                dlc=1,
                data=[int(vehicle.throttle)],
                source_ecu=self.name
            )

        ]


class TransmissionECU(ECU):

    def __init__(self):
        super().__init__("Transmission ECU")

    def generate_frames(self, vehicle):

        return [

            CANFrame(
                can_id=VEHICLE_SPEED,
                dlc=2,
                data=[int(vehicle.speed), 0],
                source_ecu=self.name
            ),

            CANFrame(
                can_id=GEAR,
                dlc=1,
                data=[vehicle.gear],
                source_ecu=self.name
            )

        ]


class BrakeECU(ECU):

    def __init__(self):
        super().__init__("Brake ECU")

    def generate_frames(self, vehicle):

        return [

            CANFrame(
                can_id=BRAKE,
                dlc=1,
                data=[int(vehicle.brake)],
                source_ecu=self.name
            )

        ]


class SteeringECU(ECU):

    def __init__(self):
        super().__init__("Steering ECU")

    def generate_frames(self, vehicle):

        return [

            CANFrame(
                can_id=STEERING,
                dlc=2,
                data=[int(vehicle.steering_angle) & 0xFF, 0],
                source_ecu=self.name
            )

        ]


class FuelECU(ECU):

    def __init__(self):
        super().__init__("Fuel ECU")

    def generate_frames(self, vehicle):

        return [

            CANFrame(
                can_id=FUEL_LEVEL,
                dlc=1,
                data=[int(vehicle.fuel_level)],
                source_ecu=self.name
            )

        ]


class ClimateECU(ECU):

    def __init__(self):
        super().__init__("Climate ECU")

    def generate_frames(self, vehicle):

        return []


class BodyECU(ECU):

    def __init__(self):
        super().__init__("Body ECU")

    def generate_frames(self, vehicle):

        return []


class ABSECU(ECU):

    def __init__(self):
        super().__init__("ABS ECU")

    def generate_frames(self, vehicle):

        return []