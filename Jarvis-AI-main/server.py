"""Optional JARVIS AI backend. Keeps the API key on the server, not in browser code."""
import os
from flask import Flask, jsonify, request, send_from_directory
from openai import OpenAI
from dotenv import load_dotenv

load_dotenv()
ROOT = os.path.dirname(os.path.abspath(__file__))
app = Flask(__name__, static_folder=ROOT, static_url_path="")
client = OpenAI(api_key=os.getenv("OPENAI_API_KEY")) if os.getenv("OPENAI_API_KEY") else None
MODEL = os.getenv("OPENAI_MODEL", "gpt-4o-mini")

PERSONALITIES = {
    "jarvis": "You are JARVIS, a helpful, calm, clear and friendly assistant. Explain things in simple language when appropriate. Be honest if you are unsure.",
    "jokes": "You are JARVIS in Joke Buddy mode. Be cheerful, playful, witty and family-friendly. Enjoy gentle jokes and funny comparisons, but still answer the user's actual question accurately.",
    "roast": "You are JARVIS in friendly Roast mode. Use light, clever, playful teasing and humorous one-liners, but never be hateful, discriminatory, threatening, sexually explicit, or genuinely cruel. Never target protected traits, disabilities, trauma, body image, or vulnerabilities. Answer the user's actual question too. If the user seems upset, stop roasting and be kind."
}

@app.get("/")
def home():
    return send_from_directory(ROOT, "index.html")

@app.post("/api/chat")
def chat():
    if client is None:
        return jsonify({"error": "AI is not configured"}), 503
    data = request.get_json(silent=True) or {}
    message = str(data.get("message", "")).strip()[:1000]
    mode = data.get("mode", "jarvis")
    if not message:
        return jsonify({"error": "Message is empty"}), 400
    system_prompt = PERSONALITIES.get(mode, PERSONALITIES["jarvis"])
    try:
        response = client.chat.completions.create(
            model=MODEL,
            messages=[
                {"role": "system", "content": system_prompt + " Keep most replies concise and engaging. The user may be a child, so keep content age-appropriate."},
                {"role": "user", "content": message}
            ],
            max_tokens=350,
            temperature=0.85 if mode != "jarvis" else 0.55
        )
        reply = response.choices[0].message.content or "I couldn't think of a reply just now. Try again!"
        return jsonify({"reply": reply})
    except Exception as exc:
        app.logger.exception("AI request failed")
        return jsonify({"error": "AI request failed. Check your API key, model name, and internet connection."}), 502

if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=False)
