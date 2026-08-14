def generate_summary(complaint_text: str):

    text = complaint_text.strip()

    if not text:
        return "No complaint description provided."

    # Keep short complaints unchanged
    words = text.split()

    if len(words) <= 20:
        return text

    # Create a concise summary from the first 20 words
    summary = " ".join(words[:20])

    return summary + "..."