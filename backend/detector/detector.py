"""
Sentra Real-Time Intrusion Detection Engine

Loads the trained Machine Learning model and performs
real-time CAN Bus Intrusion Detection.

Architecture

CAN Frame
    ↓
Feature Extractor
    ↓
Feature Validation
    ↓
Random Forest Model
    ↓
Prediction
    ↓
Threat Assessment
    ↓
Alert Engine

Author: Sentra
"""

from __future__ import annotations

import time
from pathlib import Path
from typing import Any

import numpy as np

from backend.detector.threat import ThreatEngine
from backend.features.extractor import FeatureExtractor
from backend.ml.model import ModelManager


class Detector:
    """
    Sentra Real-Time Intrusion Detection Engine
    """

    MODEL_DIRECTORY = Path("models")

    MODEL_FILE = MODEL_DIRECTORY / "ids_model.pkl"

    METADATA_FILE = MODEL_DIRECTORY / "metadata.pkl"

    # --------------------------------------------------
    # Initialization
    # --------------------------------------------------

    def __init__(self):

        self.extractor = FeatureExtractor()

        self.threat_engine = ThreatEngine()

        self.model = None

        self.metadata = {}

        self.classes = []

        self.features = []

        self.model_version = "Unknown"

        self.model_loaded = False

        self.total_predictions = 0

        self.total_attacks = 0

        self.start_time = time.time()

        self.load_model()

    # --------------------------------------------------
    # Load Model
    # --------------------------------------------------

    def load_model(self):

        if not ModelManager.exists():

            raise FileNotFoundError(
                "\n"
                "No trained model found.\n\n"
                "Run:\n"
                "python -m backend.ml.train\n"
            )

        self.model = ModelManager.load()

        self.metadata = ModelManager.load_metadata()

        self.classes = self.metadata.get(
            "classes",
            [],
        )

        self.features = self.metadata.get(
            "features",
            [],
        )

        self.model_version = self.metadata.get(
            "model_version",
            "1.0"
        )

        self.validate_metadata()

        self.model_loaded = True

        print()
        print("=" * 60)
        print("Sentra Detector Loaded")
        print("=" * 60)
        print(f"Model Version : {self.model_version}")
        print(f"Classes       : {len(self.classes)}")
        print(f"Features      : {len(self.features)}")
        print()

    # --------------------------------------------------
    # Metadata Validation
    # --------------------------------------------------

    def validate_metadata(self):

        if self.model is None:
            raise RuntimeError("Model failed to load.")

        if not self.classes:
            raise RuntimeError("No class labels found.")

        if not self.features:
            raise RuntimeError("No feature list found.")

    # --------------------------------------------------
    # Runtime Information
    # --------------------------------------------------

    @property
    def uptime(self):
        return time.time() - self.start_time

    # --------------------------------------------------
    # Health
    # --------------------------------------------------

    def health(self):
        return {
            "model_loaded": self.model_loaded,
            "model_version": self.model_version,
            "classes": len(self.classes),
            "features": len(self.features),
            "uptime": round(self.uptime, 2),
            "predictions": self.total_predictions,
            "attacks_detected": self.total_attacks,
        }

    # --------------------------------------------------
    # Model Reload
    # --------------------------------------------------

    def reload(self):
        self.load_model()
        return True

    # --------------------------------------------------
    # Feature Extraction
    # --------------------------------------------------

    def extract_features(
        self,
        frame,
        vehicle=None,
    ) -> dict[str, Any]:

        if frame is None:
            raise ValueError("frame cannot be None.")

        return self.extractor.extract(
            frame,
            vehicle,
        )

    # --------------------------------------------------
    # Validate Features
    # --------------------------------------------------

    def validate_features(
        self,
        features: dict[str, Any],
    ):

        missing = []

        for feature in self.features:
            if feature not in features:
                missing.append(feature)
                features[feature] = 0

        return features, missing

    # --------------------------------------------------
    # Build Feature Vector
    # --------------------------------------------------

    def build_feature_vector(
        self,
        features: dict[str, Any],
    ):

        vector = []

        for feature in self.features:
            value = features.get(feature, 0)
            if value is None:
                value = 0
            vector.append(float(value))

        return np.asarray(
            vector,
            dtype=np.float32,
        ).reshape(1, -1)

    # --------------------------------------------------
    # Complete Feature Pipeline
    # --------------------------------------------------

    def feature_vector(
        self,
        frame,
        vehicle=None,
    ):

        features = self.extract_features(
            frame,
            vehicle,
        )

        features, missing = self.validate_features(
            features,
        )

        vector = self.build_feature_vector(
            features,
        )

        return vector, features, missing

    # --------------------------------------------------
    # Feature Information
    # --------------------------------------------------

    def feature_info(
        self,
        frame,
        vehicle=None,
    ):

        vector, features, missing = self.feature_vector(
            frame,
            vehicle,
        )

        return {
            "vector_shape": vector.shape,
            "feature_count": len(features),
            "missing_features": missing,
            "features": features,
        }

    # --------------------------------------------------
    # Debug Features
    # --------------------------------------------------

    def print_features(
        self,
        frame,
        vehicle=None,
    ):

        info = self.feature_info(
            frame,
            vehicle,
        )

        print()
        print("=" * 60)
        print("Feature Vector")
        print("=" * 60)
        print(f"Shape : {info['vector_shape']}")
        print(f"Count : {info['feature_count']}")
        print()

        if info["missing_features"]:
            print("Missing Features")
            for item in info["missing_features"]:
                print(" -", item)
            print()

        print("Ordered Features")
        print("-" * 60)
        for name in self.features:
            print(f"{name:20s} : {info['features'][name]}")
        print()

    # --------------------------------------------------
    # Predict
    # --------------------------------------------------

    def predict(
        self,
        frame,
        vehicle=None,
    ) -> dict[str, Any]:

        if not self.model_loaded:
            raise RuntimeError("Detector model is not loaded.")

        # Build feature vector

        vector, features, missing = self.feature_vector(
            frame,
            vehicle,
        )

        # ML Prediction

        prediction = self.model.predict(vector)[0]

        probabilities = self.model.predict_proba(vector)[0]

        confidence = float(np.max(probabilities))

        attack = self.classes[int(prediction)]

        # Runtime statistics

        self.total_predictions += 1

        if attack != "Normal":
            self.total_attacks += 1

        # Threat assessment

        threat = self.threat_engine.assess(
            attack,
            confidence,
        )

        # Class probabilities

        probability_map = {
            self.classes[i]: float(probabilities[i])
            for i in range(len(self.classes))
        }

        return {
            "attack": attack,
            "confidence": confidence,
            "is_attack": threat.is_attack,
            "threat": threat.threat_level,
            "severity": threat.severity,
            "recommended_action": threat.recommended_action,
            "probabilities": probability_map,
            "missing_features": missing,
            "timestamp": getattr(frame, "timestamp", None),
        }

    # --------------------------------------------------
    # Confidence
    # --------------------------------------------------

    def confidence(
        self,
        frame,
        vehicle=None,
    ) -> float:

        result = self.predict(
            frame,
            vehicle,
        )

        return result["confidence"]

    # --------------------------------------------------
    # Attack Only
    # --------------------------------------------------

    def attack_name(
        self,
        frame,
        vehicle=None,
    ) -> str:

        result = self.predict(
            frame,
            vehicle,
        )

        return result["attack"]

    # --------------------------------------------------
    # Threat Only
    # --------------------------------------------------

    def threat_level(
        self,
        frame,
        vehicle=None,
    ) -> str:

        result = self.predict(
            frame,
            vehicle,
        )

        return result["threat"]

    # --------------------------------------------------
    # Is Attack?
    # --------------------------------------------------

    def is_attack(
        self,
        frame,
        vehicle=None,
    ) -> bool:

        result = self.predict(
            frame,
            vehicle,
        )

        return result["is_attack"]

    # --------------------------------------------------
    # Batch Prediction
    # --------------------------------------------------

    def predict_batch(
        self,
        frames,
        vehicle=None,
    ) -> list[dict[str, Any]]:

        results = []

        for frame in frames:
            results.append(
                self.predict(
                    frame,
                    vehicle,
                )
            )

        return results

    # --------------------------------------------------
    # Runtime Statistics
    # --------------------------------------------------

    def statistics(self) -> dict[str, Any]:
        return {
            "model_loaded": self.model_loaded,
            "model_version": self.model_version,
            "classes": len(self.classes),
            "features": len(self.features),
            "predictions": self.total_predictions,
            "attacks_detected": self.total_attacks,
            "uptime": round(self.uptime, 2),
        }

    # --------------------------------------------------
    # Model Information
    # --------------------------------------------------

    def info(self) -> dict[str, Any]:
        return {
            "model_loaded": self.model_loaded,
            "model_version": self.model_version,
            "classes": self.classes,
            "features": self.features,
            "metadata": self.metadata,
            "statistics": self.statistics(),
        }

    # --------------------------------------------------
    # String Representation
    # --------------------------------------------------

    def __repr__(self):
        return (
            f"Detector("
            f"loaded={self.model_loaded}, "
            f"classes={len(self.classes)}, "
            f"features={len(self.features)}, "
            f"predictions={self.total_predictions}"
            f")"
        )