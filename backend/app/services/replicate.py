"""Replicate API wrapper for image and video generation."""

import replicate


def generate_images(
    prompt: str,
    aspect_ratio: str = "1:1",
    image: str | None = None,
) -> list[str]:
    """
    Generate (or edit) images using xai/grok-imagine-image.
    Returns list of image URLs.
    """
    input_params: dict = {
        "prompt": prompt,
        "aspect_ratio": aspect_ratio,
    }
    if image:
        input_params["image"] = image

    output = replicate.run(
        "xai/grok-imagine-image",
        input=input_params,
    )

    # Output may be a single FileOutput, a list, or a URL string
    if output is None:
        return []
    if isinstance(output, list):
        urls = []
        for item in output:
            if hasattr(item, "url"):
                urls.append(item.url)
            elif isinstance(item, str):
                urls.append(item)
        return urls
    if hasattr(output, "url"):
        return [output.url]
    if isinstance(output, str):
        return [output]
    return []


def create_video_prediction(
    prompt: str,
    image: str | None = None,
    video: str | None = None,
    duration: int = 5,
    resolution: str = "720p",
    aspect_ratio: str = "auto",
) -> str:
    """
    Create a video prediction using xai/grok-imagine-video.
    Returns prediction ID for polling (async flow, avoids HTTP timeouts).
    """
    input_params: dict = {
        "prompt": prompt,
        "duration": duration,
        "resolution": resolution,
        "aspect_ratio": aspect_ratio,
    }
    if image:
        input_params["image"] = image
    if video:
        input_params["video"] = video

    prediction = replicate.predictions.create(
        model="xai/grok-imagine-video",
        input=input_params,
    )
    return prediction.id


def get_prediction_status(prediction_id: str) -> dict:
    """Get prediction status and output from Replicate."""
    prediction = replicate.predictions.get(prediction_id)
    output_url = None
    if prediction.status == "succeeded" and prediction.output:
        out = prediction.output
        if isinstance(out, str):
            output_url = out
        elif hasattr(out, "url"):
            output_url = out.url
        elif isinstance(out, list) and len(out) > 0:
            item = out[0]
            output_url = item.url if hasattr(item, "url") else (item if isinstance(item, str) else None)
    return {
        "id": prediction.id,
        "status": prediction.status,
        "output_url": output_url,
    }
