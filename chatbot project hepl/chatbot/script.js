// IDs
const chatArea = document.getElementById("chatArea");
const userInput = document.getElementById("userInput");
const sendBtn = document.getElementById("sendBtn");
const chatList = document.getElementById("chatList");
const newChatBtn = document.getElementById("newChatBtn");
const modeToggle = document.getElementById("modeToggle");

// Modes
let mentalMode = false;

// Toggle Button
modeToggle.addEventListener("click", () => {
  mentalMode = !mentalMode;
  modeToggle.textContent = mentalMode
    ? "🧠 Mental Map: ON"
    : "🧠 Mental Map: OFF";
});

// Storage keys
const SESSIONS_KEY = "convoai_sessions_v1";

// Load sessions
let sessions = JSON.parse(localStorage.getItem(SESSIONS_KEY)) || [];
let currentSession = sessions.length ? sessions.length - 1 : -1;

// Save
function saveSessions() {
  localStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions));
}

// Initialize if no sessions
if (currentSession === -1) {
  sessions.push({ id: 0, name: "Chat 1", messages: [] });
  currentSession = 0;
  saveSessions();
}

// ⭐ RENDER SIDEBAR
function renderSidebar() {
  chatList.innerHTML = "";

  sessions.forEach((s, idx) => {
    const li = document.createElement("li");
    li.classList.add("chat-item");
    if (idx === currentSession) li.classList.add("active");

    li.innerHTML = `
      <span class="chat-name">${s.name || `Chat ${idx + 1}`}</span>
      <span class="menu" style="cursor:pointer; float:right;">⋮</span>
    `;

    // Load chat on click
    li.addEventListener("click", (e) => {
      if (e.target.classList.contains("menu")) return;
      currentSession = idx;
      renderSidebar();
      loadSession(idx);
    });

    // Menu click
    li.querySelector(".menu").addEventListener("click", (e) => {
      e.stopPropagation();
      showChatMenu(idx);
    });

    chatList.appendChild(li);
  });
}
renderSidebar();

// ⭐ Chat menu
function showChatMenu(idx) {
  const choice = prompt("Choose option:\n1 → Rename\n2 → Delete");

  // Rename
  if (choice === "1") {
    const newName = prompt("Enter new name:");
    if (newName && newName.trim() !== "") {
      sessions[idx].name = newName.trim();
      saveSessions();
      renderSidebar();
    }
  }

  // Delete
  else if (choice === "2") {
    if (confirm("Delete this chat?")) {
      sessions.splice(idx, 1);

      if (currentSession >= sessions.length)
        currentSession = sessions.length - 1;

      if (currentSession < 0) {
        sessions.push({ id: 0, name: "Chat 1", messages: [] });
        currentSession = 0;
      }

      saveSessions();
      renderSidebar();
      loadSession(currentSession);
    }
  }
}

// Load messages of a session
function loadSession(idx) {
  chatArea.innerHTML = "";
  const s = sessions[idx];
  if (!s) return;

  s.messages.forEach((m) =>
    appendMessageToDOM(m.text, m.type, m.isMental)
  );

  scrollToBottom();
}

function appendMessageToDOM(text, type, isMental = false) {
  const div = document.createElement("div");

  if (isMental) {
    div.classList.add("mental-card");
    div.innerHTML = text;
  } else {
    div.classList.add("message", type);
    div.innerText = text;
  }

  chatArea.appendChild(div);
}

function saveToSession(text, type, isMental = false) {
  sessions[currentSession].messages.push({ text, type, isMental });
  saveSessions();
  renderSidebar();
}

function scrollToBottom() {
  chatArea.scrollTop = chatArea.scrollHeight;
}

newChatBtn.addEventListener("click", () => {
  const newId = sessions.length;
  sessions.push({ id: newId, name: `Chat ${newId + 1}`, messages: [] });
  currentSession = newId;
  saveSessions();
  renderSidebar();
  loadSession(currentSession);
});

// Send handlers
sendBtn.addEventListener("click", onSend);
userInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") onSend();
});

// ⭐ MAIN SEND FUNCTION — FIXED URLs
async function onSend() {
  const text = userInput.value.trim();
  if (!text) return;

  appendMessageToDOM(text, "user-msg");
  saveToSession(text, "user-msg");
  userInput.value = "";
  scrollToBottom();

  // Typing bubble
  const typing = document.createElement("div");
  typing.classList.add("message", "bot-msg");
  typing.innerText = "Typing...";
  chatArea.appendChild(typing);
  scrollToBottom();

  try {
    const endpoint = mentalMode
      ? "http://localhost:5001/mental-map"
      : "http://localhost:5001/chat";

    const body = mentalMode
      ? { problem: text, sessionId: currentSession }
      : { message: text, sessionId: currentSession };

    const resp = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    const data = await resp.json();
    typing.remove();

    // Normal chat
    if (!mentalMode) {
      const reply = data.reply || "⚠️ No reply from backend";
      appendMessageToDOM(reply, "bot-msg");
      saveToSession(reply, "bot-msg");
      return scrollToBottom();
    }

    // Mental map mode
    const m = data.mental_map || {};

    const formatted = `
<b>🧠 Mental Map Analysis</b>

<b>Root Cause:</b>
${m.root_cause || "-"}

<b>Factors:</b>
${(m.factors || []).map((f) => "• " + f).join("\n")}

<b>Options:</b>
${(m.options || []).map((o, i) => `${i + 1}) ${o}`).join("\n")}

<b>Recommended:</b>
⭐ ${m.recommended_choice || "-"}

<b>Action Plan:</b>
${(m.action_plan || []).map((a) => "• " + a).join("\n")}

<b>Motivation:</b>
❤️ ${m.motivation || "-"}

<b>Summary:</b>
📌 ${m.summary || "-"}

<b>Mindmap:</b>
${m.mindmap_text || ""}
    `;

    appendMessageToDOM(formatted, "bot-msg", true);
    saveToSession(formatted, "bot-msg", true);
    scrollToBottom();

  } catch (err) {
    typing.remove();
    appendMessageToDOM("⚠️ Backend connection error", "bot-msg");
    saveToSession("⚠️ Backend connection error", "bot-msg");
  }
}
