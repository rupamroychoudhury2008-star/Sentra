"""
Sentra Dataset Labels

Defines all attack labels and helper utilities used across
dataset generation, training and inference.
"""

from enum import IntEnum
from typing import Dict


# ---------------------------------------------------------
# Attack Enumeration
# ---------------------------------------------------------

class AttackID(IntEnum):

    NORMAL = 0

    RPM_SPOOF = 1

    SPEED_SPOOF = 2

    GEAR_SPOOF = 3

    BRAKE_SPOOF = 4

    STEERING_SPOOF = 5

    TEMPERATURE_SPOOF = 6

    FUEL_SPOOF = 7

    REPLAY = 8

    DOS = 9

    FUZZY = 10

    COMBINED = 11


# ---------------------------------------------------------
# Label Maps
# ---------------------------------------------------------

ID_TO_LABEL: Dict[int, str] = {

    AttackID.NORMAL: "Normal",

    AttackID.RPM_SPOOF: "RPM Spoof",

    AttackID.SPEED_SPOOF: "Speed Spoof",

    AttackID.GEAR_SPOOF: "Gear Spoof",

    AttackID.BRAKE_SPOOF: "Brake Spoof",

    AttackID.STEERING_SPOOF: "Steering Spoof",

    AttackID.TEMPERATURE_SPOOF: "Temperature Spoof",

    AttackID.FUEL_SPOOF: "Fuel Spoof",

    AttackID.REPLAY: "Replay",

    AttackID.DOS: "DoS",

    AttackID.FUZZY: "Fuzzy",

    AttackID.COMBINED: "Combined",

}

LABEL_TO_ID = {

    value: key

    for key, value in ID_TO_LABEL.items()

}


# ---------------------------------------------------------
# Dataset File Names
# ---------------------------------------------------------

DATASET_FILES = {

    AttackID.NORMAL: "normal.csv",

    AttackID.RPM_SPOOF: "rpm_spoof.csv",

    AttackID.SPEED_SPOOF: "speed_spoof.csv",

    AttackID.GEAR_SPOOF: "gear_spoof.csv",

    AttackID.BRAKE_SPOOF: "brake_spoof.csv",

    AttackID.STEERING_SPOOF: "steering_spoof.csv",

    AttackID.TEMPERATURE_SPOOF: "temperature_spoof.csv",

    AttackID.FUEL_SPOOF: "fuel_spoof.csv",

    AttackID.REPLAY: "replay_attack.csv",

    AttackID.DOS: "dos_attack.csv",

    AttackID.FUZZY: "fuzzy_attack.csv",

    AttackID.COMBINED: "combined_attack.csv",

}


# ---------------------------------------------------------
# Attack Categories
# ---------------------------------------------------------

SPOOF_ATTACKS = {

    AttackID.RPM_SPOOF,

    AttackID.SPEED_SPOOF,

    AttackID.GEAR_SPOOF,

    AttackID.BRAKE_SPOOF,

    AttackID.STEERING_SPOOF,

    AttackID.TEMPERATURE_SPOOF,

    AttackID.FUEL_SPOOF,

}

ACTIVE_ATTACKS = {

    AttackID.RPM_SPOOF,

    AttackID.SPEED_SPOOF,

    AttackID.GEAR_SPOOF,

    AttackID.BRAKE_SPOOF,

    AttackID.STEERING_SPOOF,

    AttackID.TEMPERATURE_SPOOF,

    AttackID.FUEL_SPOOF,

    AttackID.REPLAY,

    AttackID.DOS,

    AttackID.FUZZY,

    AttackID.COMBINED,

}


# ---------------------------------------------------------
# Helper Functions
# ---------------------------------------------------------

def get_attack_name(attack_id: int) -> str:
    """
    Convert integer ID to attack name.
    """
    return ID_TO_LABEL.get(
        attack_id,
        "Unknown",
    )


def get_attack_id(label: str) -> int:
    """
    Convert attack label to integer ID.
    """
    return LABEL_TO_ID.get(
        label,
        AttackID.NORMAL,
    )


def is_attack(attack_id: int) -> bool:
    """
    Returns True if attack is malicious.
    """
    return attack_id != AttackID.NORMAL


def is_spoof_attack(attack_id: int) -> bool:
    """
    Returns True for spoof attacks.
    """
    return attack_id in SPOOF_ATTACKS


def dataset_filename(attack_id: int) -> str:
    """
    Returns CSV filename for attack dataset.
    """
    return DATASET_FILES.get(
        attack_id,
        "unknown.csv",
    )


def all_labels():
    """
    Returns ordered list of labels.
    """
    return list(ID_TO_LABEL.values())


def all_ids():
    """
    Returns ordered list of attack IDs.
    """
    return list(ID_TO_LABEL.keys())


def attack_count():
    """
    Number of supported attack classes.
    """
    return len(ID_TO_LABEL)


def summary():
    """
    Human-readable dataset summary.
    """
    return {

        "classes": attack_count(),

        "normal": get_attack_name(
            AttackID.NORMAL
        ),

        "attacks": [

            get_attack_name(i)

            for i in ACTIVE_ATTACKS

        ]

    }