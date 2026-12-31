const Confetti = (() => {
  const c = document.getElementById('confetti'), x = c.getContext('2d');
  const colors = ['#FFD700', '#A855F7', '#6C2BFF', '#fff', '#ff5ca8', '#38e1ff'];
  let bits = [], raf = 0;
  function add(px, py, vx, vy, color) {
    if (bits.length < (small ? 260 : 700))
      bits.push({ x: px, y: py, vx, vy, color, r: Math.random() * 6.28, s: 4 + Math.random() * 6 });
  }
  function frame() {
    x.clearRect(0, 0, innerWidth, innerHeight);
    bits = bits.filter(b => {
      b.vx *= .98; b.vy = Math.min(b.vy + .18, 3.5);
      b.x += b.vx + Math.sin(b.r); b.y += b.vy; b.r += .12;
      x.save(); x.translate(b.x, b.y); x.rotate(b.r); x.fillStyle = b.color;
      x.fillRect(-b.s / 2, -b.s / 4, b.s, b.s / 2 * Math.abs(Math.cos(b.r)) + 1); x.restore();
      return b.y < innerHeight + 20;
    });
    raf = bits.length ? requestAnimationFrame(frame) : 0;
  }
  const start = () => { if (!raf && bits.length && !document.hidden) raf = requestAnimationFrame(frame); };
  fitCanvas(c);
  return { start, stop() { cancelAnimationFrame(raf); raf = 0; }, resize: () => fitCanvas(c),
    burst() {
      const n = reduced ? 30 : small ? 130 : 300;
      for (let i = 0; i < n; i++)
        add(innerWidth / 2, innerHeight * .65, (Math.random() - .5) * 28, -Math.random() * 20 - 3, colors[i % colors.length]);
      start();
    },
    rain() { for (let i = 0; i < (small ? 60 : 150); i++) add(Math.random() * innerWidth, -Math.random() * innerHeight, 0, 1, '#FFD700'); start(); }
  };
})();
