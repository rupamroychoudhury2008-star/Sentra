"""
Sentra Model Training Pipeline
===============================
Trains the Sentra Intrusion Detection System using the
generated CAN Bus dataset.

Pipeline
--------
CSV Dataset
      ↓
Validation
      ↓
Preprocessing
      ↓
Train/Test Split
      ↓
Model Training
      ↓
Evaluation
      ↓
Feature Importance
      ↓
Save Best Model

Author: Sentra
"""

from __future__ import annotations


import sys
import time
from pathlib import Path
from typing import Optional

import numpy as np
import pandas as pd
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix,
    f1_score,
    precision_score,
    recall_score,
)
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder

from backend.ml.model import ModelManager

# ---------------------------------------------------------------------------
# Constants
# ---------------------------------------------------------------------------

DATASET: Path = Path("data/full_dataset.csv")
TARGET_LABEL: str = "attack_label"
TARGET_ID: str = "attack_id"
TEST_SIZE: float = 0.20
RANDOM_STATE: int = 42
DIVIDER: str = "=" * 60


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

def _banner(title: str) -> None:
    """Print a section banner."""
    print()
    print(DIVIDER)
    print(title)
    print(DIVIDER)


def _info(label: str, value: object) -> None:
    """Print a key-value info line, left-aligned label."""
    print(f"  {label:<18}: {value}")


# ---------------------------------------------------------------------------
# ModelTrainer
# ---------------------------------------------------------------------------

class ModelTrainer:
    """
    End-to-end training pipeline for the Sentra IDS model.

    Attributes
    ----------
    dataset_path : Path
        Path to the CSV dataset file.
    test_size : float
        Fraction of data reserved for testing (default 0.20).
    random_state : int
        Seed for reproducibility (default 42).
    """

    def __init__(
        self,
        dataset_path: Path = DATASET,
        test_size: float = TEST_SIZE,
        random_state: int = RANDOM_STATE,
    ) -> None:
        self.dataset_path: Path = Path(dataset_path)
        self.test_size: float = test_size
        self.random_state: int = random_state

        # State populated during pipeline execution
        self.dataset: Optional[pd.DataFrame] = None
        self.X: Optional[pd.DataFrame] = None
        self.y: Optional[np.ndarray] = None
        self.encoder: LabelEncoder = LabelEncoder()
        self.model = None
        self.metadata: dict = {}

        # Train/test splits cached after split()
        self._X_train: Optional[pd.DataFrame] = None
        self._X_test: Optional[pd.DataFrame] = None
        self._y_train: Optional[np.ndarray] = None
        self._y_test: Optional[np.ndarray] = None

    # ------------------------------------------------------------------
    # Dataset Loading
    # ------------------------------------------------------------------

    def load_dataset(self) -> pd.DataFrame:
        """
        Load the CSV dataset from disk.

        Returns
        -------
        pd.DataFrame
            The raw dataset.

        Raises
        ------
        FileNotFoundError
            If the dataset file does not exist.
        ValueError
            If the loaded CSV is empty.
        """
        _banner("Dataset Loading")

        if not self.dataset_path.exists():
            raise FileNotFoundError(
                f"Dataset not found at '{self.dataset_path}'. "
                "Run the dataset generator first."
            )

        _info("Path", self.dataset_path)

        self.dataset = pd.read_csv(self.dataset_path)

        if self.dataset.empty:
            raise ValueError(
                f"Dataset at '{self.dataset_path}' is empty. "
                "Re-generate the dataset before training."
            )

        _info("Rows", f"{len(self.dataset):,}")
        _info("Columns", len(self.dataset.columns))
        _info("Memory", f"{self.dataset.memory_usage(deep=True).sum() / 1e6:.2f} MB")

        return self.dataset

    # ------------------------------------------------------------------
    # Cleaning
    # ------------------------------------------------------------------

    def clean_dataset(self) -> pd.DataFrame:
        """
        Clean the dataset in-place.

        Steps
        -----
        1. Replace ±inf with NaN.
        2. Fill NaN with 0.
        3. Remove duplicate rows.
        4. Reset the index.

        Returns
        -------
        pd.DataFrame
            The cleaned dataset.

        Raises
        ------
        RuntimeError
            If the dataset has not been loaded yet.
        ValueError
            If the dataset is empty after cleaning.
        """
        _banner("Dataset Cleaning")

        if self.dataset is None:
            raise RuntimeError(
                "Dataset not loaded. Call load_dataset() first."
            )

        rows_before = len(self.dataset)

        # Replace infinities
        self.dataset.replace([np.inf, -np.inf], np.nan, inplace=True)
        inf_replaced = self.dataset.isnull().sum().sum()

        # Fill NaN
        self.dataset.fillna(0, inplace=True)

        # Drop duplicates
        self.dataset.drop_duplicates(inplace=True)
        rows_after = len(self.dataset)

        # Reset index
        self.dataset.reset_index(drop=True, inplace=True)

        duplicates_removed = rows_before - rows_after

        _info("Rows before", f"{rows_before:,}")
        _info("Inf/NaN replaced", f"{inf_replaced:,}")
        _info("Duplicates removed", f"{duplicates_removed:,}")
        _info("Rows after", f"{rows_after:,}")

        if self.dataset.empty:
            raise ValueError(
                "Dataset is empty after cleaning. "
                "Check the source CSV for data quality issues."
            )

        return self.dataset

    # ------------------------------------------------------------------
    # Feature Preparation
    # ------------------------------------------------------------------

    def prepare_features(self) -> None:
        """
        Separate the feature matrix and target vector.

        Target detection logic
        ----------------------
        - If both ``attack_label`` and ``attack_id`` exist, train on
          ``attack_label`` and drop BOTH to prevent label leakage.
        - If only ``attack_label`` exists, use it as the target.
        - If only ``attack_id`` exists, use it as the target.
        - If neither exists, raise RuntimeError.

        Only numeric columns are retained in the feature matrix.

        Raises
        ------
        RuntimeError
            If the dataset is not loaded, if no valid target column is
            found, or if no numeric feature columns remain.
        ValueError
            If the encoded target vector contains fewer than 2 classes.
        """
        _banner("Feature Preparation")

        if self.dataset is None:
            raise RuntimeError(
                "Dataset not loaded. Call load_dataset() first."
            )

        columns = set(self.dataset.columns)
        has_label = TARGET_LABEL in columns
        has_id = TARGET_ID in columns

        if has_label:
            target_col = TARGET_LABEL
            drop_cols = [TARGET_LABEL, TARGET_ID] if has_id else [TARGET_LABEL]
            _info("Target column", TARGET_LABEL)
            if has_id:
                _info("Also dropping", TARGET_ID)
        elif has_id:
            target_col = TARGET_ID
            drop_cols = [TARGET_ID]
            _info("Target column", TARGET_ID)
        else:
            raise RuntimeError(
                f"No target column found. "
                f"Expected '{TARGET_LABEL}' or '{TARGET_ID}' in the dataset. "
                f"Available columns: {sorted(columns)}"
            )

        raw_target = self.dataset[target_col]

        # Encode labels
        self.y = self.encoder.fit_transform(raw_target)
        classes = list(self.encoder.classes_)
        n_classes = len(classes)

        if n_classes < 2:
            raise ValueError(
                f"Target column '{target_col}' contains only {n_classes} class. "
                "At least 2 classes are required for classification."
            )

        # Build feature matrix (numeric only)
        drop_cols = list(drop_cols)

        if "is_malicious" in self.dataset.columns:
            drop_cols.append("is_malicious")

        feature_df = self.dataset.drop(columns=drop_cols)
        feature_df = feature_df.select_dtypes(include=[np.number])

        if feature_df.empty or feature_df.shape[1] == 0:
            raise RuntimeError(
                "No numeric feature columns remain after removing target columns. "
                "Ensure the dataset contains numeric feature columns."
            )

        self.X = feature_df

        # Store metadata
        self.metadata["classes"] = classes
        self.metadata["features"] = list(self.X.columns)
        self.metadata["n_features"] = self.X.shape[1]
        self.metadata["n_samples"] = self.X.shape[0]
        self.metadata["n_classes"] = n_classes

        _info("Features", self.X.shape[1])
        _info("Samples", f"{self.X.shape[0]:,}")
        _info("Classes", n_classes)
        _info("Class names", classes)

    # ------------------------------------------------------------------
    # Train/Test Split
    # ------------------------------------------------------------------

    def split(self) -> tuple[pd.DataFrame, pd.DataFrame, np.ndarray, np.ndarray]:
        """
        Perform a stratified 80/20 train/test split.

        Results are cached internally for use by train and evaluate steps.

        Returns
        -------
        tuple
            (X_train, X_test, y_train, y_test)

        Raises
        ------
        RuntimeError
            If features have not been prepared yet.
        """
        if self.X is None or self.y is None:
            raise RuntimeError(
                "Features not prepared. Call prepare_features() first."
            )

        self._X_train, self._X_test, self._y_train, self._y_test = train_test_split(
            self.X,
            self.y,
            test_size=self.test_size,
            random_state=self.random_state,
            stratify=self.y,
        )

        return self._X_train, self._X_test, self._y_train, self._y_test

    # ------------------------------------------------------------------
    # Training
    # ------------------------------------------------------------------

    def train_random_forest(self) -> None:
        """
        Train a Random Forest classifier via ModelManager.

        Configuration
        -------------
        - n_estimators : 300
        - n_jobs       : -1  (use all CPU cores)
        - random_state : 42

        Raises
        ------
        RuntimeError
            If the train/test split has not been performed yet.
        """
        _banner("Model Training  —  Random Forest")

        if self._X_train is None:
            raise RuntimeError(
                "Data not split. Call split() before train_random_forest()."
            )

        _info("n_estimators", 300)
        _info("n_jobs", -1)
        _info("random_state", self.random_state)
        _info("Training rows", f"{len(self._X_train):,}")
        _info("Test rows", f"{len(self._X_test):,}")

        self.model = ModelManager.create("random_forest")

        t0 = time.perf_counter()
        self.model.fit(self._X_train, self._y_train)
        elapsed = time.perf_counter() - t0

        _info("Training time", f"{elapsed:.2f}s")

        self.metadata["model_type"] = "random_forest"
        self.metadata["training_time_seconds"] = round(elapsed, 4)

    # ------------------------------------------------------------------
    # Evaluation
    # ------------------------------------------------------------------

    def evaluate(self) -> float:
        """
        Evaluate the trained model on the held-out test set.

        Metrics computed
        ----------------
        - Accuracy
        - Weighted Precision
        - Weighted Recall
        - Weighted F1
        - Full Classification Report (per class)
        - Confusion Matrix

        All metrics are stored in ``self.metadata``.

        Returns
        -------
        float
            Weighted F1 score.

        Raises
        ------
        RuntimeError
            If the model has not been trained yet.
        """
        _banner("Model Evaluation")

        if self.model is None:
            raise RuntimeError(
                "Model not trained. Call train_random_forest() first."
            )

        predictions = self.model.predict(self._X_test)

        accuracy  = accuracy_score(self._y_test, predictions)
        precision = precision_score(
            self._y_test, predictions, average="weighted", zero_division=0
        )
        recall    = recall_score(
            self._y_test, predictions, average="weighted", zero_division=0
        )
        f1        = f1_score(
            self._y_test, predictions, average="weighted", zero_division=0
        )

        # Store metrics
        self.metadata["accuracy"]  = round(float(accuracy),  6)
        self.metadata["precision"] = round(float(precision), 6)
        self.metadata["recall"]    = round(float(recall),    6)
        self.metadata["f1"]        = round(float(f1),        6)

        # Print summary
        print()
        _info("Accuracy",  f"{accuracy:.4f}  ({accuracy * 100:.2f}%)")
        _info("Precision", f"{precision:.4f}")
        _info("Recall",    f"{recall:.4f}")
        _info("F1 Score",  f"{f1:.4f}")

        # Classification report
        print()
        print(DIVIDER)
        print("Classification Report")
        print(DIVIDER)
        print(
            classification_report(
                self._y_test,
                predictions,
                target_names=self.encoder.classes_,
                zero_division=0,
            )
        )

        # Confusion matrix
        print(DIVIDER)
        print("Confusion Matrix")
        print(DIVIDER)
        cm = confusion_matrix(self._y_test, predictions)
        print(cm)

        # Store confusion matrix in metadata (serialisable as list)
        self.metadata["confusion_matrix"] = cm.tolist()

        return float(f1)

    # ------------------------------------------------------------------
    # Feature Importance
    # ------------------------------------------------------------------

    def feature_importance(self) -> None:
        """
        Print and store the top-20 most important features.

        Only executes if the trained model exposes a
        ``feature_importances_`` attribute (e.g. tree-based models).
        Silently skips otherwise.
        """
        if self.model is None:
            return

        if not hasattr(self.model, "feature_importances_"):
            return

        importance_df = pd.DataFrame(
            {
                "feature":    list(self.X.columns),
                "importance": self.model.feature_importances_,
            }
        )
        importance_df.sort_values("importance", ascending=False, inplace=True)
        importance_df.reset_index(drop=True, inplace=True)

        _banner("Top 20 Feature Importances")
        print()
        print(
            importance_df.head(20).to_string(index=True)
        )

        self.metadata["feature_importance"] = (
            importance_df.to_dict(orient="records")
        )

    # ------------------------------------------------------------------
    # Save
    # ------------------------------------------------------------------

    def save(self) -> None:
        """
        Persist the trained model and its metadata via ModelManager.

        Raises
        ------
        RuntimeError
            If the model has not been trained yet.
        """
        _banner("Saving Model")

        if self.model is None:
            raise RuntimeError(
                "No model to save. Complete training before calling save()."
            )

        ModelManager.save(self.model, metadata=self.metadata)

        _info("Model", str(ModelManager.DEFAULT_MODEL))
        _info("Metadata", str(ModelManager.DEFAULT_METADATA))

    # ------------------------------------------------------------------
    # Complete Pipeline
    # ------------------------------------------------------------------

    def run(self) -> None:
        """
        Execute the full end-to-end training pipeline.

        Steps
        -----
        1. load_dataset
        2. clean_dataset
        3. prepare_features
        4. split
        5. train_random_forest
        6. evaluate
        7. feature_importance
        8. save
        """
        pipeline_start = time.perf_counter()

        print()
        print(DIVIDER)
        print("  Sentra IDS  —  Model Training Pipeline")
        print(DIVIDER)

        self.load_dataset()
        self.clean_dataset()
        self.prepare_features()
        self.split()
        self.train_random_forest()
        self.evaluate()
        self.feature_importance()
        self.save()

        total = time.perf_counter() - pipeline_start

        _banner("Training Complete")
        _info("Total time", f"{total:.2f}s")
        print()


# ---------------------------------------------------------------------------
# Entry Point
# ---------------------------------------------------------------------------

def main() -> None:
    """CLI entry point: ``python -m backend.ml.train``."""
    try:
        trainer = ModelTrainer()
        trainer.run()
    except (FileNotFoundError, ValueError, RuntimeError) as exc:
        print()
        print(DIVIDER)
        print(f"  ERROR: {exc}")
        print(DIVIDER)
        print()
        sys.exit(1)


if __name__ == "__main__":
    main()