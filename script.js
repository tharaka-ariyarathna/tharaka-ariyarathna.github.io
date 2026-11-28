// Contact form: messages are delivered to Tharaka's inbox by Web3Forms.
// This access key is public by design: it can only send messages to him.
const WEB3FORMS_KEY = 'fe06534d-bee0-495d-b5ed-9e7ac9521872';

(function () {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Theme toggle, remembered per visitor.
  const root = document.documentElement;
  document.getElementById('theme').addEventListener('click', () => {
    const dark = root.dataset.theme !== 'dark';
    if (dark) root.dataset.theme = 'dark'; else delete root.dataset.theme;
    try { localStorage.setItem('theme', dark ? 'dark' : 'light'); } catch (e) {}
  });

  // Typing line.
  const text = 'senior software engineer who ships AI to production';
  const typed = document.getElementById('typed');
  if (reduce) { typed.textContent = text; }
  else {
    let i = 0;
    const tick = () => { typed.textContent = text.slice(0, ++i); if (i < text.length) setTimeout(tick, 45); };
    setTimeout(tick, 500);
  }

  // Reveal sections as they scroll into view.
  const els = document.querySelectorAll('.reveal');
  if (reduce || !('IntersectionObserver' in window)) { els.forEach(e => e.classList.add('shown')); }
  else {
    const io = new IntersectionObserver(entries => entries.forEach(en => {
      if (en.isIntersecting) { en.target.classList.add('shown'); io.unobserve(en.target); }
    }), { threshold: 0.12 });
    els.forEach(e => io.observe(e));
  }

  document.getElementById('year').textContent = new Date().getFullYear();

  // Contact form.
  const form = document.getElementById('form');
  const status = document.getElementById('status');
  form.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    if (data.get('botcheck')) return;
    const name = data.get('name'), email = data.get('email'), message = data.get('message');

    const btn = form.querySelector('button');
    btn.disabled = true; status.textContent = 'sending…';
    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ access_key: WEB3FORMS_KEY, subject: 'Portfolio message from ' + name, from_name: 'Portfolio', name, email, message, replyto: email })
      });
      const out = await res.json();
      if (!out.success) throw new Error(out.message);
      form.reset();
      status.textContent = '✓ message sent. thanks, I\'ll reply soon.';
    } catch (e) {
      status.textContent = 'Could not send right now. Please try again, or message me on LinkedIn.';
    } finally { btn.disabled = false; }
  });
})();
