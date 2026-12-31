const amount = document.getElementById('amount');
const msg = document.getElementById('msg');

document.querySelectorAll('button').forEach(button => {
  button.addEventListener('click', async () => {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    try {
      await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: shower,
        args: [button.dataset.fx, Number(amount.value)]
      });
      msg.textContent = '';
    } catch {
      msg.textContent = 'Chrome blocks extensions on this page. Try a normal website.';
    }
  });
});

// Runs inside the web page, so it must be self-contained.
function shower(type, count) {
  window.__showerStop?.();
  if (type === 'stop') return;

  const canvas = document.createElement('canvas');
  canvas.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:2147483647';
  document.documentElement.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  let w, h, frame, last = performance.now();

  function resize() {
    const d = window.devicePixelRatio || 1;
    w = innerWidth; h = innerHeight;
    canvas.width = w * d; canvas.height = h * d;
    ctx.setTransform(d, 0, 0, d, 0, 0);
  }
  resize();
  addEventListener('resize', resize);

  const rand = (a, b) => a + Math.random() * (b - a);
  const speeds = { snow: [0.5, 2], rain: [10, 18], chocolate: [2, 5], fire: [3, 7] };
  const make = () => ({
    x: rand(0, w), y: rand(-h, 0),
    v: rand(...speeds[type]),
    size: rand(0.5, 1),
    angle: rand(0, 6.28), spin: rand(-0.05, 0.05)
  });
  const drops = Array.from({ length: count }, make);

  const draw = {
    snow(p) {
      ctx.fillStyle = '#fff';
      ctx.shadowColor = '#69a'; ctx.shadowBlur = 4; // visible on white pages
      ctx.beginPath(); ctx.arc(0, 0, p.size * 4, 0, 6.28); ctx.fill();
    },
    rain(p) {
      ctx.strokeStyle = 'rgba(80,140,230,0.7)'; ctx.lineWidth = p.size * 2;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, p.size * 22); ctx.stroke();
    },
    chocolate(p) {
      ctx.rotate(p.angle);
      const s = p.size * 22;
      ctx.fillStyle = '#5a2f17'; ctx.fillRect(-s / 2, -s / 2, s, s);
      ctx.fillStyle = '#7b4526'; ctx.fillRect(-s / 3, -s / 3, s / 1.5, s / 1.5);
    },
    fire(p) {
      const r = p.size * 14 * rand(0.85, 1.15); // flicker
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
      g.addColorStop(0, '#fff3a0');
      g.addColorStop(0.4, '#ff8a00');
      g.addColorStop(1, 'rgba(220,30,0,0)');
      ctx.fillStyle = g;
      ctx.scale(1, 2); // stretch into a flame shape
      ctx.beginPath(); ctx.arc(0, -r / 3, r, 0, 6.28); ctx.fill();
    }
  };

  function tick(now) {
    const step = Math.min((now - last) / 16.7, 3); // same speed on any screen
    last = now;
    ctx.clearRect(0, 0, w, h);
    for (const p of drops) {
      p.y += p.v * step;
      p.angle += p.spin * step;
      if (type === 'snow') p.x += Math.sin(p.angle += 0.01 * step) * 0.5 * step;
      if (p.y > h + 30) Object.assign(p, make(), { y: -30 });
      ctx.save();
      ctx.translate(p.x, p.y);
      draw[type](p);
      ctx.restore();
    }
    frame = requestAnimationFrame(tick);
  }
  frame = requestAnimationFrame(tick);

  window.__showerStop = () => {
    cancelAnimationFrame(frame);
    removeEventListener('resize', resize);
    canvas.remove();
  };
}
