"""
Sentra Vehicle Model
"""

from dataclasses import dataclass

from backend.config.settings import *


@dataclass
class Vehicle:
    # ------------------------
    # Vehicle State
    # ------------------------

    speed: float = 0.0          # km/h
    rpm: int = IDLE_RPM
    gear: int = 1

    throttle: float = 0.0       # %
    brake: float = 0.0          # %

    steering_angle: float = 0.0

    engine_temperature: float = NORMAL_ENGINE_TEMP
    fuel_level: float = FUEL_CAPACITY

    engine_running: bool = True

    # ------------------------
    # Driver Inputs
    # ------------------------

    def accelerate(self, amount: float):
        self.throttle = max(0.0, min(MAX_THROTTLE, amount))
        self.brake = 0.0

    def apply_brake(self, amount: float):
        self.brake = max(0.0, min(MAX_BRAKE, amount))
        self.throttle = 0.0

    def steer(self, angle: float):
        self.steering_angle = max(
            -MAX_STEERING,
            min(MAX_STEERING, angle)
        )

    # ------------------------
    # Physics Update
    # ------------------------

    def update(self):
        """
        Update vehicle physics for one simulation tick.
        """

        # ------------------------
        # Acceleration
        # ------------------------

        acceleration = self.throttle * 0.05

        # Rolling resistance + aerodynamic drag
        drag = self.speed * 0.02

        # Braking force
        braking = self.brake * 0.10

        # Update speed
        self.speed += acceleration
        self.speed -= drag
        self.speed -= braking

        self.speed = max(0.0, min(MAX_SPEED, self.speed))

        # ------------------------
        # Engine RPM
        # ------------------------

        if self.speed < 1:
            self.rpm = IDLE_RPM
        else:
            self.rpm = int(IDLE_RPM + self.speed * 35)

        self.rpm = min(MAX_RPM, self.rpm)

        # ------------------------
        # Automatic Gearbox
        # ------------------------

        if self.speed >= 120:
            self.gear = 6
        elif self.speed >= 90:
            self.gear = 5
        elif self.speed >= 60:
            self.gear = 4
        elif self.speed >= 35:
            self.gear = 3
        elif self.speed >= 15:
            self.gear = 2
        else:
            self.gear = 1

        # ------------------------
        # Engine Temperature
        # ------------------------

        if self.engine_running:

            if self.speed > 0:
                self.engine_temperature += 0.015
            else:
                self.engine_temperature -= 0.01

        self.engine_temperature = max(
            NORMAL_ENGINE_TEMP,
            min(MAX_ENGINE_TEMP, self.engine_temperature)
        )

        # ------------------------
        # Fuel Consumption
        # ------------------------

        fuel_used = (
            self.throttle * 0.00005 +
            self.speed * 0.00001
        )

        self.fuel_level -= fuel_used

        self.fuel_level = max(0.0, self.fuel_level)

        # ------------------------
        # Engine Shutdown
        # ------------------------

        if self.fuel_level <= 0:
            self.engine_running = False
            self.speed = 0
            self.rpm = 0