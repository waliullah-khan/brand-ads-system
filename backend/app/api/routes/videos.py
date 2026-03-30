from fastapi import APIRouter, HTTPException

from app.schemas.video import VideoGenerateRequest, VideoGenerateResponse
from app.services.replicate import create_video_prediction, get_prediction_status

router = APIRouter()


@router.post("/generate", response_model=VideoGenerateResponse)
def generate_video(request: VideoGenerateRequest):
    """Create a video prediction via xai/grok-imagine-video. Returns prediction ID for polling."""
    try:
        prediction_id = create_video_prediction(
            prompt=request.prompt,
            image=request.image,
            video=request.video,
            duration=request.duration,
            resolution=request.resolution,
            aspect_ratio=request.aspect_ratio,
        )
        return VideoGenerateResponse(
            prediction_id=prediction_id,
            status="starting",
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/{prediction_id}")
def get_video_status(prediction_id: str):
    """Get video generation status and output URL. Poll until status is succeeded."""
    try:
        return get_prediction_status(prediction_id)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
