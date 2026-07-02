"""
Sentra Dataset Writer

High-performance CSV dataset writer.

Supports:

- Automatic header generation
- Buffered writing
- Append mode
- Auto directory creation
- Context manager support
"""

from __future__ import annotations

import csv
from pathlib import Path
from typing import Iterable, Optional

from backend.dataset.schema import DatasetRecord


class DatasetWriter:

    def __init__(
        self,
        filepath: str,
        append: bool = False,
        write_header: bool = True,
    ):

        self.filepath = Path(filepath)

        self.filepath.parent.mkdir(
            parents=True,
            exist_ok=True,
        )

        mode = "a" if append else "w"

        self.file = open(
            self.filepath,
            mode,
            newline="",
            encoding="utf-8",
        )

        self.writer = csv.writer(self.file)

        if write_header and (
            not append or self.file.tell() == 0
        ):
            self.writer.writerow(
                DatasetRecord.headers()
            )

        self.rows_written = 0

    # ----------------------------------------------------
    # Write Methods
    # ----------------------------------------------------

    def write(self, record: DatasetRecord):

        self.writer.writerow(
            record.to_csv()
        )

        self.rows_written += 1

    def write_many(
        self,
        records: Iterable[DatasetRecord],
    ):

        for record in records:
            self.write(record)

    # ----------------------------------------------------
    # File Operations
    # ----------------------------------------------------

    def flush(self):

        self.file.flush()

    def close(self):

        if not self.file.closed:
            self.file.flush()
            self.file.close()

    # ----------------------------------------------------
    # Statistics
    # ----------------------------------------------------

    @property
    def count(self):

        return self.rows_written

    @property
    def filename(self):

        return self.filepath.name

    @property
    def path(self):

        return str(self.filepath)

    # ----------------------------------------------------
    # Context Manager
    # ----------------------------------------------------

    def __enter__(self):

        return self

    def __exit__(
        self,
        exc_type,
        exc_val,
        exc_tb,
    ):

        self.close()


# --------------------------------------------------------
# Helper Functions
# --------------------------------------------------------

def write_dataset(
    filepath: str,
    records: Iterable[DatasetRecord],
):

    with DatasetWriter(filepath) as writer:

        writer.write_many(records)


def append_dataset(
    filepath: str,
    records: Iterable[DatasetRecord],
):

    with DatasetWriter(
        filepath,
        append=True,
        write_header=False,
    ) as writer:

        writer.write_many(records)


def merge_datasets(
    output_file: str,
    input_files: list[str],
):

    output = Path(output_file)

    output.parent.mkdir(
        parents=True,
        exist_ok=True,
    )

    first = True

    with open(
        output,
        "w",
        newline="",
        encoding="utf-8",
    ) as fout:

        writer = csv.writer(fout)

        for csv_file in input_files:

            with open(
                csv_file,
                "r",
                newline="",
                encoding="utf-8",
            ) as fin:

                reader = csv.reader(fin)

                for index, row in enumerate(reader):

                    if index == 0:

                        if first:
                            writer.writerow(row)
                            first = False

                        continue

                    writer.writerow(row)


def dataset_size(filepath: str):

    path = Path(filepath)

    if not path.exists():
        return 0

    with open(
        path,
        "r",
        encoding="utf-8",
    ) as f:

        return max(
            0,
            sum(1 for _ in f) - 1,
        )


def dataset_exists(filepath: str):

    return Path(filepath).exists()


def delete_dataset(filepath: str):

    path = Path(filepath)

    if path.exists():
        path.unlink()


def create_empty_dataset(filepath: str):

    with DatasetWriter(filepath):
        pass