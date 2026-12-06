JARVIS — PERSONAL AI COMPANION
==============================

WHAT'S NEW
- Three personalities: Classic JARVIS, Joke Buddy, and friendly Roast Mode.
- Chat window with typed messages.
- Voice input (Chrome/Edge) and spoken replies.
- Quick prompts, time/date, jokes, fun facts, and basic website commands.
- Optional AI backend for open-ended questions. The API key stays in server-side .env.
- If you do not configure AI, the app still works in LOCAL MODE with built-in replies.

FAST START (NO AI KEY NEEDED)
1. Extract the ZIP.
2. Open index.html in Google Chrome or Microsoft Edge.
3. Type in the chat. Click the microphone and allow microphone access for voice input.
   Note: speech recognition support depends on browser and permissions.

ENABLE REAL AI CHAT (OPTIONAL)
1. Install Python 3.10 or newer.
2. Open a terminal in this project folder.
3. Run:
      py -m venv .venv
      .venv\Scripts\activate
      pip install -r requirements.txt
4. Copy .env.example and rename the copy to .env.
5. Put your own API key in .env:
      OPENAI_API_KEY=your_key_here
   You can change OPENAI_MODEL to a model available to your API account.
6. Start the app:
      py server.py
7. Open http://127.0.0.1:5000 in Chrome or Edge.

IMPORTANT
- Never share your API key or upload your .env file to GitHub.
- Add .env to .gitignore before publishing your repository.
- API usage may cost money depending on your provider/account.
- Roast mode is designed for friendly jokes, not bullying.
- This is a starter project, not a full autonomous computer-control system.
- Original repository license and notices are retained. Review LICENSE before redistributing.
