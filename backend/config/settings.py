"""
Global configuration for Sentra.
"""

# ==========================
# Simulation
# ==========================

SIMULATION_FREQUENCY = 50          # Hz
TIME_STEP = 1 / SIMULATION_FREQUENCY

# ==========================
# Vehicle Limits
# ==========================

MAX_SPEED = 220          # km/h
MAX_RPM = 7000
IDLE_RPM = 850

MAX_GEAR = 6
MIN_GEAR = 1

MAX_ENGINE_TEMP = 110
NORMAL_ENGINE_TEMP = 90

MAX_STEERING = 45        # degrees

MAX_THROTTLE = 100
MAX_BRAKE = 100

FUEL_CAPACITY = 50       # Litres