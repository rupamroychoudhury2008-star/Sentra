"""
Sentra Model API
"""

from fastapi import APIRouter

router = APIRouter(
    prefix="/model",
    tags=["Model"],
)


@router.get("/info")
def model_info():

    return {

        "name": "Sentra IDS",

        "algorithm": "Random Forest",

        "version": "1.0",

        "classes": 11,

        "features": 20,

        "dataset": "CAN IDS Dataset",

        "accuracy": 98.7,

        "framework": "Scikit-Learn",

        "status": "Loaded",

    }