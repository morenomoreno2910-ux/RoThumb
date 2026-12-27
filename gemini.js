// Adds the "AI ideas" button. Does nothing until window.RT.aiUrl is set in config.js.
(() => {
  const url = window.RT?.aiUrl, $ = s => document.querySelector(s);
  const chips = $('#build .chips'), msg = $('#msg');
  if (!url || !chips || !msg) return;
  const btn = document.createElement('button'), out = document.createElement('div');
  btn.type = 'button'; btn.className = 'btn'; btn.textContent = '✨ AI ideas';
  out.setAttribute('aria-live', 'polite');
  chips.insertBefore(btn, chips.querySelector('.up'));
  msg.after(out);
  msg.textContent = 'AI ideas suggests a title and tips. Build sets up your layout in the editor.';
  btn.onclick = async () => {
    const prompt = $('#pr').value.trim();
    if (prompt.length < 3 || prompt.length > 500) { msg.textContent = 'Write 3 to 500 characters first.'; return; }
    btn.disabled = true; out.textContent = ''; msg.textContent = 'Thinking…';
    try {
      const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ prompt }), signal: AbortSignal.timeout(25000) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.title) throw new Error(data.error || 'AI request failed.');
      const title = document.createElement('p'), strong = document.createElement('strong'), list = document.createElement('ul'), use = document.createElement('button');
      strong.textContent = data.title; title.append(strong);
      data.tips.forEach(t => { const li = document.createElement('li'); li.textContent = t; list.append(li); });
      list.style.cssText = 'padding-left:20px;margin:8px 0';
      use.type = 'button'; use.className = 'btn pri'; use.textContent = 'Use title in editor';
      use.onclick = () => { const tx = $('#tx'); tx.value = data.title; tx.dispatchEvent(new Event('input', { bubbles: true })); $('#editor').scrollIntoView(); };
      out.append(title, list, use);
      msg.textContent = 'Here is an idea.';
    } catch (e) {
      msg.textContent = e.name === 'TypeError' || e.name === 'TimeoutError' ? 'Could not reach the AI. Check your connection and try again.' : e.message;
    } finally { btn.disabled = false; }
  };
})();
