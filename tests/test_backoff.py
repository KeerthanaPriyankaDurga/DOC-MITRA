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


main, backup = llm.get_model(), llm.get_backup_model()
assert main != backup, "main and backup model must be different (check .env)"

# 1. main always rate-limited -> 3 tries on main, then backup answers
out, calls = run(lambda m, n: FakeErr(429) if m == main else "ok")
assert out == "ok" and calls == [main] * 3 + [backup], calls
print("PASS 1: 429 on main -> backoff x3 -> backup answers")

# 2. main fails twice with 503, then works -> no fallback needed
out, calls = run(lambda m, n: FakeErr(503) if n < 3 else "ok")
assert out == "ok" and calls == [main] * 3, calls
print("PASS 2: 503 twice, then success on main")

# 3. bad request (400) -> not retried; backup tried once; both fail -> clear error
out, calls = run(lambda m, n: FakeErr(400))
assert isinstance(out, RuntimeError) and calls == [main, backup], calls
print("PASS 3: 400 is not retried, clear error raised")