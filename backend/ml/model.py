"""
Sentra ML Model Manager

Creates, saves, and loads machine learning models used by
the Sentra Intrusion Detection System.

Author: Sentra
"""

from __future__ import annotations

from pathlib import Path
import joblib

from sklearn.ensemble import RandomForestClassifier

try:
    from xgboost import XGBClassifier

    HAS_XGBOOST = True

except ImportError:

    HAS_XGBOOST = False


MODEL_DIR = Path("models")

MODEL_DIR.mkdir(exist_ok=True)


class ModelManager:

    DEFAULT_MODEL = MODEL_DIR / "ids_model.pkl"

    DEFAULT_METADATA = MODEL_DIR / "metadata.pkl"

    # --------------------------------------------------

    # Random Forest

    # --------------------------------------------------

    @staticmethod
    def random_forest():

        return RandomForestClassifier(

            n_estimators=300,

            max_depth=None,

            min_samples_split=2,

            min_samples_leaf=1,

            bootstrap=True,

            n_jobs=-1,

            random_state=42,

        )

    # --------------------------------------------------

    # XGBoost

    # --------------------------------------------------

    @staticmethod
    def xgboost():

        if not HAS_XGBOOST:

            raise ImportError(

                "xgboost is not installed."

            )

        return XGBClassifier(

            n_estimators=300,

            max_depth=8,

            learning_rate=0.1,

            subsample=0.8,

            colsample_bytree=0.8,

            random_state=42,

            eval_metric="mlogloss",

            tree_method="hist",

        )

    # --------------------------------------------------

    # Factory

    # --------------------------------------------------

    @classmethod
    def create(cls, algorithm="random_forest"):

        algorithm = algorithm.lower()

        if algorithm == "random_forest":

            return cls.random_forest()

        if algorithm == "xgboost":

            return cls.xgboost()

        raise ValueError(

            f"Unknown algorithm: {algorithm}"

        )

    # --------------------------------------------------

    # Save

    # --------------------------------------------------

    @classmethod
    def save(

        cls,

        model,

        metadata=None,

        path=None,

    ):

        path = Path(path or cls.DEFAULT_MODEL)

        joblib.dump(

            model,

            path,

        )

        if metadata is not None:

            joblib.dump(

                metadata,

                cls.DEFAULT_METADATA,

            )

    # --------------------------------------------------

    # Load

    # --------------------------------------------------

    @classmethod
    def load(

        cls,

        path=None,

    ):

        path = Path(path or cls.DEFAULT_MODEL)

        return joblib.load(path)

    # --------------------------------------------------

    # Metadata

    # --------------------------------------------------

    @classmethod
    def load_metadata(cls):

        if not cls.DEFAULT_METADATA.exists():

            return {}

        return joblib.load(

            cls.DEFAULT_METADATA

        )

    # --------------------------------------------------

    # Exists

    # --------------------------------------------------

    @classmethod
    def exists(cls):

        return cls.DEFAULT_MODEL.exists()