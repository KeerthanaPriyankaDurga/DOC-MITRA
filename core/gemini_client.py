import os
import time
import random

from dotenv import load_dotenv
from google import genai
from google.genai import errors

load_dotenv()

_client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))
MAIN_MODEL = os.getenv("GEMINI_MODEL", "gemini-3.5-flash")
BACKUP_MODEL = os.getenv("GEMINI_BACKUP_MODEL", "gemini-3.5-flash-lite")

RETRY_CODES = {429, 503}  # rate limit, model overloaded
TRIES_PER_MODEL = 3


def _call_with_backoff(model, contents, config):
    """Try one model up to TRIES_PER_MODEL times, waiting 1s, 2s, 4s..."""
    for attempt in range(TRIES_PER_MODEL):
        try:
            return _client.models.generate_content(
                model=model, contents=contents, config=config
            )
        except errors.APIError as e:
            if e.code not in RETRY_CODES:
                raise  # not a limit problem, so retrying will not help
            if attempt == TRIES_PER_MODEL - 1:
                raise  # out of tries for this model
            wait = (2 ** attempt) + random.uniform(0, 1)
            print(f"[retry] {model} gave {e.code}, waiting {wait:.1f}s")
            time.sleep(wait)


def generate(contents, config=None):
    """Returns (response, model_used). Falls back to the backup model."""
    try:
        return _call_with_backoff(MAIN_MODEL, contents, config), MAIN_MODEL
    except errors.APIError as e:
        if e.code in RETRY_CODES and BACKUP_MODEL != MAIN_MODEL:
            print(f"[fallback] {MAIN_MODEL} failed ({e.code}), using {BACKUP_MODEL}")
            return _call_with_backoff(BACKUP_MODEL, contents, config), BACKUP_MODEL
        raise