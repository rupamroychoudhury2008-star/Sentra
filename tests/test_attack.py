from backend.attacks.attack_manager import AttackManager

from backend.attacks.rpm_spoof import RPMSpoofAttack
from backend.attacks.speed_spoof import SpeedSpoofAttack
from backend.attacks.gear_spoof import GearSpoofAttack

from backend.simulator.can_frame import CANFrame

from backend.config.can_ids import (
    ENGINE_RPM,
    VEHICLE_SPEED,
    GEAR,
)


def test_rpm_spoof():

    frame = CANFrame(
        can_id=ENGINE_RPM,
        dlc=2,
        data=[0x20, 0x03],
        source_ecu="Engine ECU",
    )

    attack = RPMSpoofAttack()
    attack.enable()

    manager = AttackManager()
    manager.add_attack(attack)

    frame = manager.process(frame)

    assert frame.is_malicious is True
    assert frame.attack_type == "RPM Spoof"
    assert frame.data == [0xFF, 0xFF]


def test_speed_spoof():

    frame = CANFrame(
        can_id=VEHICLE_SPEED,
        dlc=2,
        data=[50, 0],
        source_ecu="Transmission ECU",
    )

    attack = SpeedSpoofAttack()
    attack.enable()

    manager = AttackManager()
    manager.add_attack(attack)

    frame = manager.process(frame)

    assert frame.is_malicious is True
    assert frame.attack_type == "Speed Spoof"
    assert frame.data == [255, 0]


def test_gear_spoof():

    frame = CANFrame(
        can_id=GEAR,
        dlc=1,
        data=[3],
        source_ecu="Transmission ECU",
    )

    attack = GearSpoofAttack()
    attack.enable()

    manager = AttackManager()
    manager.add_attack(attack)

    frame = manager.process(frame)

    assert frame.is_malicious is True
    assert frame.attack_type == "Gear Spoof"
    assert frame.data == [7]