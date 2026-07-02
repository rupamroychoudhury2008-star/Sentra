from backend.simulator.vehicle import Vehicle


def test_vehicle_accelerates():
    car = Vehicle()

    initial_speed = car.speed

    car.accelerate(60)
    car.update()

    assert car.speed > initial_speed
    assert car.rpm > 850


def test_vehicle_brakes():
    car = Vehicle()

    car.accelerate(100)

    for _ in range(30):
        car.update()

    moving_speed = car.speed

    car.apply_brake(100)

    for _ in range(10):
        car.update()

    assert car.speed < moving_speed