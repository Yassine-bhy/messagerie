const me = prompt("Who are you? (A or B)", "A").toUpperCase();
document.getElementById("my-name").textContent = "Person " + me;
document.getElementById("my-avatar").textContent = me;

const messagesEl = document.getElementById("messages");
const inputEl = document.getElementById("message-input");
const sendBtn = document.getElementById("send-button");

const ws = new WebSocket("ws://" + window.location.host + "/ws");


function renderMessage(msg) {
  const div = document.createElement("div");
  const type = msg.sender === me ? "sent" : "received";
  div.classList.add("message", type);
  div.innerHTML = `<p>${msg.text}</p><span class="time">${msg.time}</span>`;
  messagesEl.appendChild(div);
  messagesEl.scrollTop = messagesEl.scrollHeight;
}


ws.onmessage = (event) => {
  const payload = JSON.parse(event.data);

  if (payload.type === "history") {
    messagesEl.innerHTML = "";
    for (const msg of payload.data) {
      renderMessage(msg);
    }
  } else if (payload.type === "new") {
    renderMessage(payload.data);
  }
};

ws.onopen = () => console.log("Connected to server");
ws.onclose = () => console.log("Disconnected");
ws.onerror = (e) => console.error("WebSocket error:", e);


function sendMessage() {
  const text = inputEl.value.trim();
  if (text === "") return;

  const now = new Date();
  const time = now.getHours() + ":" + String(now.getMinutes()).padStart(2, "0");

  ws.send(JSON.stringify({ sender: me, text: text, time: time }));
  inputEl.value = "";
}

sendBtn.addEventListener("click", sendMessage);
inputEl.addEventListener("keydown", (e) => {
  if (e.key === "Enter") sendMessage();
});