import { Hono } from "hono";

const web = new Hono();

const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>API Models Chat</title>
  <script src="https://cdn.jsdelivr.net/npm/marked/marked.min.js"></script>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: #f5f5f5; height: 100vh; display: flex; flex-direction: column; }
    header { background: #1a1a1a; color: white; padding: 1rem; text-align: center; }
    #chat-container { flex: 1; overflow-y: auto; padding: 1rem; max-width: 800px; margin: 0 auto; width: 100%; }
    .message { margin: 0.5rem 0; padding: 0.75rem 1rem; border-radius: 12px; max-width: 70%; word-wrap: break-word; }
    .user { background: #007bff; color: white; margin-left: auto; }
    .assistant { background: white; color: #333; border: 1px solid #ddd; }
    .assistant p { margin: 0.5rem 0; }
    .assistant pre { background: #f4f4f4; padding: 0.75rem; border-radius: 6px; overflow-x: auto; }
    .assistant code { background: #f4f4f4; padding: 0.15rem 0.3rem; border-radius: 3px; font-size: 0.9em; }
    .assistant pre code { background: none; padding: 0; }
    .assistant ul, .assistant ol { margin-left: 1.5rem; }
    .loading { color: #999; font-style: italic; }
    #input-container { padding: 1rem; background: white; border-top: 1px solid #ddd; display: flex; gap: 0.5rem; max-width: 800px; margin: 0 auto; width: 100%; }
    #message-input { flex: 1; padding: 0.75rem; border: 1px solid #ddd; border-radius: 8px; font-size: 1rem; }
    #send-btn { padding: 0.75rem 1.5rem; background: #007bff; color: white; border: none; border-radius: 8px; cursor: pointer; font-size: 1rem; }
    #send-btn:disabled { background: #ccc; cursor: not-allowed; }
  </style>
</head>
<body>
  <header><h1>API Models Chat</h1></header>
  <div id="chat-container"></div>
  <div id="input-container">
    <input type="text" id="message-input" placeholder="Type your message..." autofocus>
    <button id="send-btn">Send</button>
  </div>
  <script>
    const container = document.getElementById('chat-container');
    const input = document.getElementById('message-input');
    const btn = document.getElementById('send-btn');
    let history = [];

    function addMessage(role, content, isHtml = false) {
      const div = document.createElement('div');
      div.className = 'message ' + role;
      if (isHtml && role === 'assistant') {
        div.innerHTML = content;
      } else {
        div.textContent = content;
      }
      container.appendChild(div);
      container.scrollTop = container.scrollHeight;
      return div;
    }

    async function sendMessage() {
      const text = input.value.trim();
      if (!text) return;
      input.value = '';
      btn.disabled = true;
      addMessage('user', text);
      history.push({ role: 'user', content: text });
      const loading = addMessage('assistant', 'Thinking...', false);
      loading.classList.add('loading');
      try {
        const res = await fetch('/v1/chat/completions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ messages: history })
        });
        const data = await res.json();
        const reply = data.choices[0].message.content;
        history.push({ role: 'assistant', content: reply });
        loading.innerHTML = marked.parse(reply);
        loading.classList.remove('loading');
      } catch (e) {
        loading.textContent = 'Error: ' + e.message;
        loading.classList.remove('loading');
      }
      btn.disabled = false;
      input.focus();
    }

    btn.addEventListener('click', sendMessage);
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') sendMessage(); });
  </script>
</body>
</html>`;

web.get("/chat", (c) => c.html(html));

export { web };
