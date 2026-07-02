"""
Sentra CAN Bus Simulator
"""

import time

from backend.simulator.vehicle import Vehicle
from backend.simulator.driving_state import DrivingState
from backend.simulator.bus import CANBus


class CANSimulator:

    def __init__(self):
        self.vehicle = Vehicle()
        self.bus = CANBus()

        self.state = DrivingState.IDLE
        self.state_timer = 0

    def update_vehicle(self):

        self.state_timer += 1

        if self.state == DrivingState.IDLE:

            self.vehicle.accelerate(0)

            if self.state_timer >= 20:
                self.state = DrivingState.ACCELERATING
                self.state_timer = 0

        elif self.state == DrivingState.ACCELERATING:

            self.vehicle.accelerate(60)

            if self.vehicle.speed >= 80:
                self.state = DrivingState.CRUISING
                self.state_timer = 0

        elif self.state == DrivingState.CRUISING:

            TARGET_SPEED = 80

            if self.vehicle.speed < TARGET_SPEED:
                self.vehicle.accelerate(25)
            else:
                self.vehicle.accelerate(5)

            if self.state_timer >= 40:
                self.state = DrivingState.BRAKING
                self.state_timer = 0

        elif self.state == DrivingState.BRAKING:

            self.vehicle.apply_brake(80)

            if self.vehicle.speed <= 5:
                self.state = DrivingState.STOPPED
                self.state_timer = 0

        elif self.state == DrivingState.STOPPED:

            self.vehicle.apply_brake(100)

            if self.state_timer >= 15:
                self.state = DrivingState.IDLE
                self.state_timer = 0

        self.vehicle.update()

    def generate_frames(self):
        return self.bus.generate(self.vehicle)


if __name__ == "__main__":

    simulator = CANSimulator()

    while True:

        simulator.update_vehicle()

        frames = simulator.generate_frames()

        print("\n" + "=" * 90)

        print(
            f"STATE : {simulator.state.value:<14}"
            f" SPEED : {simulator.vehicle.speed:6.1f} km/h"
            f" RPM : {simulator.vehicle.rpm:5}"
            f" GEAR : {simulator.vehicle.gear}"
            f" THROTTLE : {simulator.vehicle.throttle:5.1f}%"
            f" BRAKE : {simulator.vehicle.brake:5.1f}%"
        )

        print("-" * 90)

        for frame in frames:
            print(frame)

        time.sleep(0.2)