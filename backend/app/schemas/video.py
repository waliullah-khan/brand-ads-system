from pydantic import BaseModel, Field
from typing import Literal


class VideoGenerateRequest(BaseModel):
    prompt: str = Field(..., min_length=1)
    image: str | None = None
    video: str | None = None
    duration: int = Field(default=5, ge=1, le=15)
    resolution: Literal["720p", "480p"] = "720p"
    aspect_ratio: Literal[
        "auto", "16:9", "4:3", "1:1", "9:16", "3:4", "3:2", "2:3"
    ] = "auto"


class VideoGenerateResponse(BaseModel):
    prediction_id: str
    status: str = "starting"
    output_url: str | None = None
