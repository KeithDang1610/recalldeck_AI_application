import logging
from fastapi import APIRouter, HTTPException
from app.schemas.request import ParseRequest
from app.schemas.parsing_result import ParseResponse
from app.pipeline.parsing_pipeline import run_parse_pipeline
from app.pipeline.preprocessing import PreprocessingError

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api", tags=["parsing"])


@router.post("/parse-qa", response_model=ParseResponse)
def parse_qa(request: ParseRequest):
    try:
        return run_parse_pipeline(
            request.raw_text,
            request.options.model_dump(),
        )
    except PreprocessingError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except Exception as exc:
        logger.exception("Unexpected parsing error")
        raise HTTPException(status_code=500, detail="Unexpected parsing error.") from exc
