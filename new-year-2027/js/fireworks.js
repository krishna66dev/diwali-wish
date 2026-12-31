const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const small = matchMedia('(max-width: 768px)').matches;
function fitCanvas(c) {
  const d = Math.min(devicePixelRatio || 1, small ? 1.5 : 2);
  c.width = innerWidth * d; c.height = innerHeight * d;
  c.getContext('2d').setTransform(d, 0, 0, d, 0, 0);
}
const Fireworks = (() => {
  const c = document.getElementById('fireworks'), x = c.getContext('2d');
  const MAX = small ? 450 : 1400;
  let rockets = [], sparks = [], raf = 0, last = 0, next = 0;
  const launch = () => rockets.push({ x: innerWidth * (.1 + Math.random() * .8), y: innerHeight,
    ty: innerHeight * (.12 + Math.random() * .38), hue: Math.random() < .3 ? 50 : Math.random() * 360 });
  function explode(r) {
    const n = Math.min(small ? 45 : 90, MAX - sparks.length);
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.283, v = 1 + Math.random() * 5;
      sparks.push({ x: r.x, y: r.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1,
        hue: i % 6 ? r.hue : 50, fade: .009 + Math.random() * .012 });
    }
  }
  function line(px, py, nx, ny, color, w) {
    x.strokeStyle = color; x.lineWidth = w;
    x.beginPath(); x.moveTo(px, py); x.lineTo(nx, ny); x.stroke();
  }
  function frame(t) {
    const k = Math.min((t - last) / 16.7 || 1, 3); last = t;
    x.globalCompositeOperation = 'destination-out';
    x.fillStyle = `rgba(0,0,0,${Math.min(.22 * k, 1)})`; x.fillRect(0, 0, innerWidth, innerHeight);
    x.globalCompositeOperation = 'lighter'; x.lineCap = 'round';
    if (!reduced && t > next) { launch(); next = t + (small ? 1400 : 750) + Math.random() * 600; }
    rockets = rockets.filter(r => {
      const py = r.y; r.y -= 11 * k;
      line(r.x, py, r.x, r.y, '#ffd700', 3);
      if (r.y > r.ty) return true;
      explode(r); return false;
    });
    sparks = sparks.filter(p => {
      const px = p.x, py = p.y;
      p.vx *= .975 ** k; p.vy = p.vy * .975 ** k + .06 * k;
      p.x += p.vx * k; p.y += p.vy * k; p.life -= p.fade * k;
      if (p.life <= 0) return false;
      line(px, py, p.x, p.y, `hsla(${p.hue},100%,65%,${p.life})`, 2.2);
      return true;
    });
    raf = requestAnimationFrame(frame);
  }
  const start = () => { if (!raf && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  const stop = () => { cancelAnimationFrame(raf); raf = 0; };
  fitCanvas(c); start();
  return { start, stop, resize: () => fitCanvas(c),
    burst(n = 6) { for (let i = 0; i < (reduced ? 1 : n); i++) setTimeout(() => !document.hidden && launch(), i * 220); } };
})();
