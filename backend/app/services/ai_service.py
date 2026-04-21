from openai import OpenAI
from app.config import settings


class AIServiceError(Exception):
    pass


client = OpenAI(api_key=settings.OPENAI_API_KEY) if settings.OPENAI_API_KEY else None


def _ensure_client():
    if client is None:
        raise AIServiceError(
            "OPENAI_API_KEY is not configured. Add it to backend/.env before using AI features."
        )


def generate_content(prompt: str) -> str:
    _ensure_client()
    response = client.chat.completions.create(
        model=settings.OPENAI_MODEL,
        messages=[
            {
                "role": "system",
                "content": (
                    "You are an enterprise CMS writing assistant. Produce clear, structured,"
                    " publishable content with headings and concise paragraphs when appropriate."
                ),
            },
            {"role": "user", "content": prompt},
        ],
        temperature=0.7,
    )
    return response.choices[0].message.content or ""


def rewrite_content(content: str, tone: str) -> str:
    prompt = (
        f"Rewrite the following content in a {tone} tone. Keep it accurate, readable, and concise.\n\n"
        f"Content:\n{content}"
    )
    return generate_content(prompt)


def summarize_content(content: str) -> str:
    prompt = (
        "Summarize the following content in 4-6 sentences for a CMS summary field."
        f"\n\nContent:\n{content}"
    )
    return generate_content(prompt)


def generate_metadata(content: str) -> tuple[str, str]:
    title = generate_content(
        f"Generate one compelling article title for the following content. Return title only.\n\n{content}"
    ).strip()
    meta = generate_content(
        "Generate one SEO-friendly meta description under 155 characters for the following content. "
        f"Return description only.\n\n{content}"
    ).strip()
    return title, meta


def generate_tags(content: str) -> str:
    prompt = (
        "Extract 5 relevant tags for the following content. Return only a comma-separated list with no numbering."
        f"\n\n{content}"
    )
    return generate_content(prompt).strip()
