import os
from dotenv import load_dotenv
from google import genai

load_dotenv()
key = os.getenv("GEMINI_API_KEY")

if not key or key == "paste_your_key_here":
    print("KEY NOT SET: open .env, paste your real key, save, and run again")
    raise SystemExit

client = genai.Client(api_key=key)

print("Models you can use (flash family):")
for m in client.models.list():
    actions = m.supported_actions or []
    if "generateContent" in actions and "flash" in m.name.lower():
        print(" ", m.name)