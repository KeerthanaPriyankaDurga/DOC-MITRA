import os
from dotenv import load_dotenv

load_dotenv()


def get_api_key() -> str:
    key = os.getenv("GEMINI_API_KEY")
    if not key:
        try:
            import streamlit as st
            key = st.secrets.get("GEMINI_API_KEY")
        except Exception:
            key = None
    if not key:
        raise RuntimeError(
            "GEMINI_API_KEY missing. Add it to .env (local) or Streamlit Secrets (deployed)"
        )
    return key


def _setting(name: str, default: str) -> str:
    val = os.getenv(name)
    if not val:
        try:
            import streamlit as st
            val = st.secrets.get(name)
        except Exception:
            val = None
    return val or default


def get_model() -> str:
    return _setting("GEMINI_MODEL", "gemini-3.5-flash")


def get_backup_model() -> str:
    return _setting("GEMINI_BACKUP_MODEL", "gemini-3.5-flash-lite")