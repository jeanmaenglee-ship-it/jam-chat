
const form = document.getElementById("message-form");
const input = document.getElementById("message-input");
const messages = document.getElementById("messages");

function addMessage(content) {
  const message = document.createElement("div");
  message.className = "message sent";
  message.textContent = content;

  messages.appendChild(message);
  messages.scrollTop = messages.scrollHeight;
}

form.addEventListener("submit", function(event) {
  event.preventDefault();

  const content = input.value.trim();

  if (!content) return;

  addMessage(content);
  input.value = "";
  input.focus();
});
