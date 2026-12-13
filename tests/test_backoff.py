from unittest.mock import patch
from google.genai import errors
import core.llm as llm


class FakeErr(errors.APIError):
    """A fake API error with just a status code."""
    def __init__(self, code):
        Exception.__init__(self, f"fake error {code}")
        self.code = code


class Resp:
    def __init__(self, text):
        self.text = text


class FakeClient:
    def __init__(self, behaviour):
        self.models = self
        self.calls = []
        self.behaviour = behaviour

    def generate_content(self, model, contents, config):
        self.calls.append(model)
        result = self.behaviour(model, len(self.calls))
        if isinstance(result, Exception):
            raise result
        return Resp(result)


def run(behaviour):
    fake = FakeClient(behaviour)
    with patch.object(llm, "client", lambda: fake), \
         patch.object(llm.time, "sleep", lambda s: None):
        try:
            out = llm._call("hello")
        except RuntimeError as e:
            out = e
    return out, fake.calls


def test_models_are_distinct():
    assert llm.get_model() != llm.get_backup_model(), "main and backup model must be different (check .env)"


def test_rate_limit_retries_then_fallback():
    main, backup = llm.get_model(), llm.get_backup_model()
    out, calls = run(lambda m, n: FakeErr(429) if m == main else "ok")
    assert out == "ok" and calls == [main] * 3 + [backup], calls


def test_two_unavailable_responses_then_success():
    main = llm.get_model()
    out, calls = run(lambda m, n: FakeErr(503) if n < 3 else "ok")
    assert out == "ok" and calls == [main] * 3, calls


def test_bad_request_is_not_retried():
    main, backup = llm.get_model(), llm.get_backup_model()
    out, calls = run(lambda m, n: FakeErr(400))
    assert isinstance(out, RuntimeError) and calls == [main, backup], calls


if __name__ == "__main__":
    test_models_are_distinct()
    test_rate_limit_retries_then_fallback()
    test_two_unavailable_responses_then_success()
    test_bad_request_is_not_retried()
