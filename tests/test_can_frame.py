from backend.simulator.can_frame import CANFrame


def test_can_frame_creation():
    frame = CANFrame(
        can_id=0x0CF,
        dlc=8,
        data=[10, 20, 30, 40, 50, 60, 70, 80],
        source_ecu="Engine_ECU",
    )

    assert frame.can_id == 0x0CF
    assert frame.dlc == 8
    assert frame.is_malicious is False
    assert frame.attack_type == "Normal"