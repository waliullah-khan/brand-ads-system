from pydantic import BaseModel, Field
from typing import Literal


class ImageGenerateRequest(BaseModel):
    prompt: str = Field(..., min_length=1)
    aspect_ratio: Literal[
        "1:1", "16:9", "9:16", "4:3", "3:4", "3:2", "2:3",
        "2:1", "1:2", "19.5:9", "9:19.5", "20:9", "9:20", "auto"
    ] = "1:1"
    image: str | None = None  # optional image for editing mode


class ImageGenerateResponse(BaseModel):
    prediction_id: str | None = None
    urls: list[str] = []
    status: str = "succeeded"
