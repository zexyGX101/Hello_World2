const $ = (selector) => document.querySelector(selector);
const chatLog = $("#chatLog");
const input = $("#userInput");
const statusText = $("#voiceStatus");
const modeLabel = $("#modeLabel");
const speakToggle = $("#speakToggle");
let currentMode = "jarvis";
let recognition = null;
let busy = false;

const modeNames = { jarvis: "CLASSIC JARVIS", jokes: "JOKE BUDDY", roast: "ROAST MODE" };

function addMessage(text, who = "assistant") {
  const row = document.createElement("div");
  row.className = `message ${who}`;
  const avatar = document.createElement("div");
  avatar.className = "avatar";
  avatar.textContent = who === "assistant" ? "J" : "Y";
  const bubble = document.createElement("div");
  bubble.className = "bubble";
  const speaker = document.createElement("span");
  speaker.className = "speaker";
  speaker.textContent = who === "assistant" ? "JARVIS" : "YOU";
  const paragraph = document.createElement("p");
  paragraph.textContent = text;
  bubble.append(speaker, paragraph);
  row.append(avatar, bubble);
  chatLog.append(row);
  chatLog.scrollTop = chatLog.scrollHeight;
}

function speak(text) {
  if (!speakToggle.checked || !("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = currentMode === "jokes" ? 1.08 : 1;
  utterance.pitch = currentMode === "roast" ? 1.12 : 1.02;
  utterance.volume = 1;
  window.speechSynthesis.speak(utterance);
}

function setMode(mode) {
  currentMode = mode;
  document.querySelectorAll(".mode-card").forEach(button => {
    button.classList.toggle("active", button.dataset.mode === mode);
  });
  modeLabel.textContent = modeNames[mode];
  const greetings = {
    jarvis: "Classic JARVIS activated. Calm, clever, and at your service.",
    jokes: "Joke Buddy mode! Warning: my jokes may cause dramatic eye-rolls.",
    roast: "Roast mode activated. I'll keep it funny, friendly, and never genuinely mean."
  };
  addMessage(greetings[mode]);
  speak(greetings[mode]);
}

document.querySelectorAll(".mode-card").forEach(button => {
  button.addEventListener("click", () => setMode(button.dataset.mode));
});

function pick(list) { return list[Math.floor(Math.random() * list.length)]; }
function clean(text) { return text.trim().replace(/[.!?]+$/, ""); }

const jokes = [
  "Why did the computer go to the doctor? It caught a virus. The doctor prescribed more RAM.",
  "Why was the maths book sad? It had too many problems. Honestly, same.",
  "What do you call a bear with no teeth? A gummy bear. You're welcome.",
  "I told my Wi-Fi a joke. It didn't get it. We had a bad connection.",
  "Why did the student eat their homework? The teacher said it was a piece of cake."
];
const roasts = [
  "You're not lazy. You're just on energy-saving mode. Permanently, apparently.",
  "Your brain has 47 tabs open, and somehow all of them are buffering.",
  "If procrastination were an Olympic sport, you'd start training tomorrow.",
  "You're proof that even a loading screen can have a personality. Respect.",
  "I would explain that again, but I don't want to overclock your two brain cells. Just kidding!"
];
const funFacts = [
  "Octopuses have three hearts, blue blood, and very impressive escape skills.",
  "A day on Venus is longer than its year. That planet really takes its time.",
  "Bananas are berries, but strawberries technically aren't. Fruit science is a little chaotic.",
  "Sharks are older than trees. They've been around for an unbelievably long time.",
  "Honey can stay edible for thousands of years when stored properly."
];

function localReply(message) {
  const m = message.toLowerCase();
  const nameMatch = m.match(/(?:my name is|call me)\s+([a-z][a-z '-]{0,25})/i);
  if (nameMatch) return `Nice to meet you, ${nameMatch[1].trim()}! I'll call you that during this chat. What shall we talk about?`;
  if (/\b(hi|hello|hey|yo)\b/.test(m)) {
    if (currentMode === "roast") return pick(["Well, look who finally showed up. Hey! 😏","Hello, legend. Did you bring snacks or just questions?"]);
    if (currentMode === "jokes") return pick(["Heyyy! I was just practising my comedy routine. My toaster laughed. 😄","Hello, human friend! Ready for some nonsense?"]);
    return "Hello! I'm listening. What would you like to know or do?";
  }
  if (/\b(joke|make me laugh|funny)\b/.test(m)) return pick(jokes);
  if (/\b(roast|insult me|make fun of me)\b/.test(m)) return pick(roasts);
  if (/\b(fact|interesting|surprise me)\b/.test(m)) return pick(funFacts);
  if (/\b(your name|who are you)\b/.test(m)) return "I'm JARVIS, your friendly AI-style companion. I can chat, tell jokes, explain things, and help with simple tasks.";
  if (/\b(time)\b/.test(m)) return `It's ${new Date().toLocaleTimeString([], {hour:"numeric",minute:"2-digit"})} right now.`;
  if (/\b(date|today)\b/.test(m)) return `Today is ${new Date().toLocaleDateString([], {weekday:"long",year:"numeric",month:"long",day:"numeric"})}.`;
  if (/\b(weather)\b/.test(m)) return "I can't check live weather in local mode yet. Try asking me to open a weather website, or connect the AI backend for broader questions.";
  if (/\b(open|launch)\s+(google|youtube|wikipedia)\b/.test(m)) {
    const site = m.match(/\b(google|youtube|wikipedia)\b/)[1];
    const urls = {google:"https://www.google.com",youtube:"https://www.youtube.com",wikipedia:"https://www.wikipedia.org"};
    window.open(urls[site], "_blank", "noopener");
    return `Opening ${site}. Anything else, Boss?`;
  }
  if (/\b(help|what can you do|commands)\b/.test(m)) return "I can chat, tell jokes, share fun facts, tell the time and date, and open Google, YouTube or Wikipedia. For open-ended questions, start the optional AI backend using the README instructions.";
  if (currentMode === "roast") return `You really brought me this question? Bold move. 😄 ${pick(["I need a second to process that level of curiosity.","That's a big question for someone who just met their AI.","Let's figure it out before your brain starts buffering."])}`;
  if (currentMode === "jokes") return `Ooo, interesting question! My tiny robot brain is thinking... 🤔 ${pick(["If I had eyebrows, one would be raised.","That's got more twists than a pretzel doing yoga.","I would ask my toaster, but it's currently on a roll."])}`;
  return "That's a good question. I'm currently in basic local mode, so I don't know the answer to everything yet. Connect the optional AI backend to let me answer open-ended questions. I can still tell jokes, share facts, and handle simple commands.";
}

async function getReply(message) {
  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: {"Content-Type":"application/json"},
      body: JSON.stringify({message, mode: currentMode})
    });
    if (response.ok) {
      const data = await response.json();
      if (data.reply) {
        $("#connectionStatus").textContent = "AI CONNECTED";
        return data.reply;
      }
    }
  } catch (_) { /* Static-file mode or backend not running: use local replies. */ }
  $("#connectionStatus").textContent = "LOCAL MODE";
  return localReply(message);
}

async function sendMessage(message) {
  const text = clean(message);
  if (!text || busy) return;
  busy = true;
  addMessage(text, "user");
  input.value = "";
  statusText.textContent = "JARVIS is thinking...";
  try {
    const reply = await getReply(text);
    addMessage(reply);
    speak(reply);
  } catch (error) {
    const fallback = localReply(text);
    addMessage(fallback);
    speak(fallback);
  } finally {
    busy = false;
    statusText.textContent = "Enter a message or tap the mic to speak.";
    input.focus();
  }
}

$("#chatForm").addEventListener("submit", event => {
  event.preventDefault();
  sendMessage(input.value);
});
document.querySelectorAll("[data-prompt]").forEach(button => {
  button.addEventListener("click", () => sendMessage(button.dataset.prompt));
});
$("#clearChat").addEventListener("click", () => {
  chatLog.replaceChildren();
  const hello = "Chat cleared. Fresh start, Boss. What's on your mind?";
  addMessage(hello);
  speak(hello);
});

if ("SpeechRecognition" in window || "webkitSpeechRecognition" in window) {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  recognition = new SpeechRecognition();
  recognition.lang = "en-US";
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;
  recognition.onstart = () => {
    $("#micButton").classList.add("listening");
    statusText.textContent = "Listening... speak now.";
  };
  recognition.onend = () => {
    $("#micButton").classList.remove("listening");
    statusText.textContent = "Enter a message or tap the mic to speak.";
  };
  recognition.onerror = event => {
    statusText.textContent = event.error === "not-allowed" ? "Microphone permission was blocked." : "Couldn't hear that. Try again.";
  };
  recognition.onresult = event => sendMessage(event.results[0][0].transcript);
  $("#micButton").addEventListener("click", () => {
    try { recognition.start(); } catch (_) { statusText.textContent = "Microphone is already listening."; }
  });
} else {
  $("#micButton").disabled = true;
  $("#micButton").title = "Voice recognition is not supported in this browser. Try Chrome or Edge.";
  statusText.textContent = "Voice input needs Chrome or Edge. You can still type.";
}
