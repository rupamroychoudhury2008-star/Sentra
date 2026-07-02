"""
Sentra Feature Extraction Engine

Converts CAN Frames into numerical features for ML inference.
"""

from collections import deque
from math import log2
import numpy as np


FEATURE_NAMES = [

    "timestamp",

    "can_id",

    "dlc",

    "byte_mean",

    "byte_std",

    "byte_max",

    "byte_min",

    "entropy",

    "id_frequency",

    "mean_interval",

    "std_interval",

    "window_size",

    "speed",

    "rpm",

    "gear",

    "throttle",

    "brake",

    "steering",

    "engine_temp",

    "fuel_level",

    "is_malicious"

]


class FeatureExtractor:

    WINDOW_SIZE = 100

    def __init__(self):

        self.window = deque(maxlen=self.WINDOW_SIZE)

    # -----------------------------------------------------

    # Public

    # -----------------------------------------------------

    def extract(self, frame, vehicle=None):

        """
        Convert one CAN frame into feature vector.
        """

        self.window.append(frame)

        features = {

            "timestamp": frame.timestamp,

            "can_id": frame.can_id,

            "dlc": frame.dlc,

            "byte_mean": self.byte_mean(frame),

            "byte_std": self.byte_std(frame),

            "byte_max": max(frame.data) if frame.data else 0,

            "byte_min": min(frame.data) if frame.data else 0,

            "entropy": self.entropy(frame.data),

            "id_frequency": self.id_frequency(frame),

            "mean_interval": self.mean_interval(frame),

            "std_interval": self.std_interval(frame),

            "window_size": len(self.window),

            "speed": getattr(vehicle, "speed", 0),

            "rpm": getattr(vehicle, "rpm", 0),

            "gear": getattr(vehicle, "gear", 0),

            "throttle": getattr(vehicle, "throttle", 0),

            "brake": getattr(vehicle, "brake", 0),

            "steering": getattr(vehicle, "steering_angle", 0),

            "engine_temp": getattr(vehicle, "engine_temperature", 0),

            "fuel_level": getattr(vehicle, "fuel_level", 0),

            "is_malicious": int(frame.is_malicious)

        }

        return features

    # -----------------------------------------------------

    # Numerical Feature Helpers

    # -----------------------------------------------------

    @staticmethod
    def byte_mean(frame):
        if not frame.data:
            return 0.0
        
        return float(np.mean(frame.data))

    @staticmethod
    def byte_std(frame):
        if not frame.data:
            return 0.0
        
        return float(np.std(frame.data))

    @staticmethod
    def entropy(data):

        if len(data) == 0:
            return 0

        values = {}

        for value in data:
            values[value] = values.get(value, 0) + 1

        entropy = 0

        total = len(data)

        for count in values.values():

            p = count / total

            entropy -= p * log2(p)

        return entropy

    # -----------------------------------------------------

    # Window Statistics

    # -----------------------------------------------------

    def id_frequency(self, frame):

        if len(self.window) == 0:
            return 0

        matches = sum(
            1 for x in self.window
            if x.can_id == frame.can_id
        )

        return matches / len(self.window)

    def mean_interval(self, frame):

        timestamps = [

            x.timestamp

            for x in self.window

            if x.can_id == frame.can_id

        ]

        if len(timestamps) < 2:
            return 0

        intervals = np.diff(timestamps)

        return float(np.mean(intervals))

    def std_interval(self, frame):

        timestamps = [

            x.timestamp

            for x in self.window

            if x.can_id == frame.can_id

        ]

        if len(timestamps) < 2:
            return 0

        intervals = np.diff(timestamps)

        return float(np.std(intervals))

    # -----------------------------------------------------

    # Dataset Helper

    # -----------------------------------------------------

    def feature_vector(self, frame, vehicle=None):

        features = self.extract(frame, vehicle)

        return np.array(

            [features[name] for name in FEATURE_NAMES],

            dtype=np.float32

        )

    # -----------------------------------------------------

    # CSV Helper

    # -----------------------------------------------------

    def csv_row(self, frame, vehicle=None):

        return self.extract(frame, vehicle)