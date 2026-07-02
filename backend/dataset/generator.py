"""
Sentra Dataset Generator

Generates labeled CAN Bus datasets from the simulator and attack engine.

Capabilities
------------
- Normal traffic generation
- Attack traffic generation
- Mixed datasets
- Feature extraction
- CSV export
- Progress reporting
"""

from __future__ import annotations

import random
import time
from pathlib import Path
from typing import Dict, List, Optional

from backend.simulator.simulator import CANSimulator

from backend.features.extractor import FeatureExtractor

from backend.dataset.schema import DatasetRecord

from backend.dataset.writer import DatasetWriter

from backend.dataset.labels import (
    AttackID,
    get_attack_name,
    dataset_filename,
)

from backend.attacks.attack_manager import AttackManager

from backend.attacks.rpm_spoof import RPMSpoofAttack
from backend.attacks.speed_spoof import SpeedSpoofAttack
from backend.attacks.gear_spoof import GearSpoofAttack

from backend.attacks.replay_attack import ReplayAttack
from backend.attacks.dos_attack import DoSAttack
from backend.attacks.fuzzy_attack import FuzzyAttack

from backend.attacks.spoof_attacks import (
    BrakeSpoofAttack,
    SteeringSpoofAttack,
    TemperatureSpoofAttack,
    FuelSpoofAttack,
)


class DatasetGenerator:
    """
    Production Dataset Generator.

    Generates realistic CAN datasets from the simulator.

    Pipeline

    Vehicle

        ↓

    CAN Bus

        ↓

    Attack Manager

        ↓

    Feature Extraction

        ↓

    DatasetRecord

        ↓

    CSV
    """

    def __init__(
        self,
        output_directory: str = "data",
        random_seed: int = 42,
    ):

        random.seed(random_seed)

        self.output_directory = Path(output_directory)

        self.output_directory.mkdir(
            parents=True,
            exist_ok=True,
        )

        self.simulator = CANSimulator()

        self.extractor = FeatureExtractor()

        self.attack_manager = AttackManager()

        self.records_written = 0

        self.frames_processed = 0

        self.start_time = time.time()

        self._register_attacks()

    # ----------------------------------------------------
    # Attack Registration
    # ----------------------------------------------------

    def _register_attacks(self):

        self.attack_manager.add_attack(
            RPMSpoofAttack()
        )

        self.attack_manager.add_attack(
            SpeedSpoofAttack()
        )

        self.attack_manager.add_attack(
            GearSpoofAttack()
        )

        self.attack_manager.add_attack(
            BrakeSpoofAttack()
        )

        self.attack_manager.add_attack(
            SteeringSpoofAttack()
        )

        self.attack_manager.add_attack(
            TemperatureSpoofAttack()
        )

        self.attack_manager.add_attack(
            FuelSpoofAttack()
        )

        self.attack_manager.add_attack(
            ReplayAttack()
        )

        self.attack_manager.add_attack(
            DoSAttack()
        )

        self.attack_manager.add_attack(
            FuzzyAttack()
        )

    # ----------------------------------------------------
    # Helpers
    # ----------------------------------------------------

    @staticmethod
    def attack_name(
        attack_id: AttackID,
    ) -> str:

        return get_attack_name(
            attack_id
        )

    def dataset_path(
        self,
        attack_id: AttackID,
    ):

        return self.output_directory / dataset_filename(
            attack_id
        )

    # ----------------------------------------------------
    # Attack Control
    # ----------------------------------------------------

    def disable_all_attacks(self):

        for attack in self.attack_manager.attacks:

            attack.disable()

    def enable_attack(
        self,
        attack_id: AttackID,
    ):

        self.disable_all_attacks()

        mapping = {

            AttackID.RPM_SPOOF:
                RPMSpoofAttack,

            AttackID.SPEED_SPOOF:
                SpeedSpoofAttack,

            AttackID.GEAR_SPOOF:
                GearSpoofAttack,

            AttackID.BRAKE_SPOOF:
                BrakeSpoofAttack,

            AttackID.STEERING_SPOOF:
                SteeringSpoofAttack,

            AttackID.TEMPERATURE_SPOOF:
                TemperatureSpoofAttack,

            AttackID.FUEL_SPOOF:
                FuelSpoofAttack,

            AttackID.REPLAY:
                ReplayAttack,

            AttackID.DOS:
                DoSAttack,

            AttackID.FUZZY:
                FuzzyAttack,

        }

        attack_type = mapping.get(
            attack_id
        )

        if attack_type is None:
            return

        for attack in self.attack_manager.attacks:

            if isinstance(
                attack,
                attack_type,
            ):

                attack.enable()

                return

    # ----------------------------------------------------
    # Frame Processing
    # ----------------------------------------------------

    def process_frame(
        self,
        frame,
        attack_id: AttackID,
    ) -> DatasetRecord:



        features = self.extractor.extract(

            frame,

            self.simulator.vehicle,

        )

        record = DatasetRecord.from_features(

            features=features,

            attack_label=get_attack_name(
                attack_id
            ),

            attack_id=int(
                attack_id
            ),

        )

        self.frames_processed += 1

        return record
        # ----------------------------------------------------
    # Progress
    # ----------------------------------------------------

    def progress(
        self,
        current: int,
        total: int,
        attack_name: str,
    ):

        percent = (current / total) * 100

        bar_length = 40

        filled = int(bar_length * current / total)

        bar = "█" * filled + "-" * (bar_length - filled)

        print(
            f"\r[{bar}] "
            f"{percent:6.2f}% "
            f"{attack_name:<20} "
            f"{current}/{total}",
            end="",
            flush=True,
        )

    # ----------------------------------------------------
    # Frame Generation
    # ----------------------------------------------------

    def next_frames(self):

        self.simulator.update_vehicle()

        return self.simulator.generate_frames()

    # ----------------------------------------------------
    # Normal Dataset
    # ----------------------------------------------------

    def generate_normal(
        self,
        frames: int = 10000,
    ):

        self.disable_all_attacks()

        path = self.dataset_path(
            AttackID.NORMAL
        )

        with DatasetWriter(path) as writer:

            written = 0

            while written < frames:

                can_frames = self.next_frames()

                for frame in can_frames:

                    record = self.process_frame(

                        frame,

                        AttackID.NORMAL,

                    )

                    writer.write(record)

                    written += 1

                    self.records_written += 1

                    self.progress(

                        written,

                        frames,

                        "Normal",

                    )

                    if written >= frames:
                        break

        print()

        return path

    # ----------------------------------------------------
    # Single Attack Dataset
    # ----------------------------------------------------

    def generate_attack(
        self,
        attack_id: AttackID,
        frames: int = 10000,
    ):

        self.enable_attack(
            attack_id
        )

        path = self.dataset_path(
            attack_id
        )

        with DatasetWriter(path) as writer:

            written = 0

            while written < frames:

                can_frames = self.next_frames()
               
                can_frames = self.attack_manager.process(
                    can_frames
                )
                for frame in can_frames:

                    record = self.process_frame(

                        frame,

                        attack_id,

                    )

                    writer.write(record)

                    written += 1

                    self.records_written += 1

                    self.progress(

                        written,

                        frames,

                        get_attack_name(
                            attack_id
                        ),

                    )

                    if written >= frames:
                        break

        print()

        self.disable_all_attacks()

        return path

    # ----------------------------------------------------
    # Mixed Dataset
    # ----------------------------------------------------

    def generate_mixed(
        self,
        frames: int = 50000,
        attack_probability: float = 0.30,
    ):

        path = self.output_directory / "combined.csv"

        attacks = [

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

        ]

        with DatasetWriter(path) as writer:

            written = 0

            while written < frames:

                if random.random() < attack_probability:

                    attack = random.choice(
                        attacks
                    )

                    self.enable_attack(
                        attack
                    )

                else:

                    attack = AttackID.NORMAL

                    self.disable_all_attacks()

                can_frames = self.next_frames()

                can_frames = self.attack_manager.process(
                    can_frames
                )
                
                for frame in can_frames:

                    record = self.process_frame(

                        frame,

                        attack,

                    )

                    writer.write(record)

                    written += 1

                    self.records_written += 1

                    self.progress(

                        written,

                        frames,

                        "Combined",

                    )

                    if written >= frames:
                        break

        print()

        self.disable_all_attacks()

        return path

    # ----------------------------------------------------
    # Batch Generation
    # ----------------------------------------------------

    def generate_all(
        self,
        frames_per_dataset: int = 10000,
    ):

        generated = []

        generated.append(

            self.generate_normal(
                frames_per_dataset
            )

        )

        attack_list = [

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

        ]

        for attack in attack_list:

            generated.append(

                self.generate_attack(

                    attack,

                    frames_per_dataset,

                )

            )

        generated.append(

            self.generate_mixed(

                frames_per_dataset * 2

            )

        )

        return generated
        # ----------------------------------------------------
    # Dataset Merge
    # ----------------------------------------------------

    def merge_datasets(
        self,
        output_name: str = "full_dataset.csv",
    ):

        from backend.dataset.writer import merge_datasets

        datasets = [

            self.dataset_path(AttackID.NORMAL),

            self.dataset_path(AttackID.RPM_SPOOF),

            self.dataset_path(AttackID.SPEED_SPOOF),

            self.dataset_path(AttackID.GEAR_SPOOF),

            self.dataset_path(AttackID.BRAKE_SPOOF),

            self.dataset_path(AttackID.STEERING_SPOOF),

            self.dataset_path(AttackID.TEMPERATURE_SPOOF),

            self.dataset_path(AttackID.FUEL_SPOOF),

            self.dataset_path(AttackID.REPLAY),

            self.dataset_path(AttackID.DOS),

            self.dataset_path(AttackID.FUZZY),

            self.output_directory / "combined.csv",

        ]

        datasets = [

            str(path)

            for path in datasets

            if path.exists()

        ]

        output = self.output_directory / output_name

        merge_datasets(

            str(output),

            datasets,

        )

        return output

    # ----------------------------------------------------
    # Statistics
    # ----------------------------------------------------

    @property
    def elapsed_time(self):

        return time.time() - self.start_time

    @property
    def fps(self):

        if self.elapsed_time == 0:
            return 0

        return self.frames_processed / self.elapsed_time

    def summary(self):

        return {

            "frames_processed": self.frames_processed,

            "records_written": self.records_written,

            "elapsed_seconds": round(

                self.elapsed_time,

                2,

            ),

            "frames_per_second": round(

                self.fps,

                2,

            ),

            "output_directory": str(

                self.output_directory

            ),

        }

    def print_summary(self):

        stats = self.summary()

        print()

        print("=" * 70)

        print("Sentra Dataset Generation Summary")

        print("=" * 70)

        for key, value in stats.items():

            print(f"{key:25}: {value}")

        print("=" * 70)

    # ----------------------------------------------------
    # Convenience APIs
    # ----------------------------------------------------

    def generate(
        self,
        attack: str = "normal",
        frames: int = 10000,
    ):

        attack = attack.lower()

        if attack == "normal":

            return self.generate_normal(frames)

        mapping = {

            "rpm": AttackID.RPM_SPOOF,

            "speed": AttackID.SPEED_SPOOF,

            "gear": AttackID.GEAR_SPOOF,

            "brake": AttackID.BRAKE_SPOOF,

            "steering": AttackID.STEERING_SPOOF,

            "temperature": AttackID.TEMPERATURE_SPOOF,

            "fuel": AttackID.FUEL_SPOOF,

            "replay": AttackID.REPLAY,

            "dos": AttackID.DOS,

            "fuzzy": AttackID.FUZZY,

            "combined": "combined",

            "all": "all",

        }

        selected = mapping.get(attack)

        if selected is None:

            raise ValueError(

                f"Unknown dataset type: {attack}"

            )

        if selected == "combined":

            return self.generate_mixed(frames)

        if selected == "all":

            return self.generate_all(frames)

        return self.generate_attack(

            selected,

            frames,

        )


# --------------------------------------------------------
# CLI
# --------------------------------------------------------

def main():

    generator = DatasetGenerator()

    print()

    print("=" * 70)

    print("Sentra Dataset Generator")

    print("=" * 70)

    generator.generate_all(

        frames_per_dataset=10000,

    )

    print()

    print("Merging datasets...")

    merged = generator.merge_datasets()

    print(

        f"Created: {merged}"

    )

    generator.print_summary()

    print()

    print("Dataset generation completed successfully.")


if __name__ == "__main__":

    main()