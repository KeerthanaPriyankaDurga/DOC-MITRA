from google import genai
from core.config import get_api_key, get_model, get_backup_model

def main():
    c = genai.Client(api_key=get_api_key())
    for m in (get_model(), get_backup_model()):
        try:
            r = c.models.generate_content(model=m, contents="Say OK in Telugu and in English.")
            print(m, "->", r.text.strip())
        except Exception as e:
            print(m, "FAILED:", e)


if __name__ == "__main__":
    main()
