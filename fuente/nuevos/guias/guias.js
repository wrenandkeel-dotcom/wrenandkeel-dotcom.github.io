// Copy buttons in the guides. The text is already on the page; nothing is sent anywhere.
for (const b of document.querySelectorAll('[data-copia]')) b.addEventListener('click', async () => {
  const e = document.getElementById(b.dataset.copia), t = e.tagName === 'SCRIPT' ? e.textContent : e.innerText, s = b.parentElement.querySelector('[role=status]');
  let ok = true;
  try { await navigator.clipboard.writeText(t); } catch {
    const a = Object.assign(document.createElement('textarea'), { value: t }); a.style.cssText = 'position:fixed;top:0;opacity:0'; document.body.append(a); a.select(); ok = document.execCommand('copy'); a.remove(); b.focus();
  }
  s.textContent = ''; setTimeout(() => { s.textContent = !ok ? 'Your browser blocked it. Select the text and copy it by hand.' : e.tagName === 'SCRIPT' ? 'Copied. Paste it into the first cell of a new sheet.' : 'Copied. Paste it into a message.'; }, 60);
});
