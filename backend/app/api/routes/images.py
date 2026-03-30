from fastapi import APIRouter, HTTPException

from app.schemas.image import ImageGenerateRequest, ImageGenerateResponse
from app.services.replicate import generate_images

router = APIRouter()


@router.post("/generate", response_model=ImageGenerateResponse)
def generate_image(request: ImageGenerateRequest):
    """Generate images via minimax/image-01. Uses sync mode (Prefer: wait)."""
    try:
        urls = generate_images(
            prompt=request.prompt,
            aspect_ratio=request.aspect_ratio,
            image=request.image,
        )
        return ImageGenerateResponse(urls=urls, status="succeeded")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/{prediction_id}")
def get_image_status(prediction_id: str):
    """Get image generation status. Images use sync mode, so this is for future async support."""
    from app.services.replicate import get_prediction_status

    try:
        return get_prediction_status(prediction_id)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
