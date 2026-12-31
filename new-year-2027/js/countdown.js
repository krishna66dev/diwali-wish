const Countdown = (() => {
  const box = document.getElementById('countdown'), names = ['Days', 'Hours', 'Minutes', 'Seconds'];
  box.innerHTML = names.map(n => `<div class="col-3"><div class="glass unit"><b>00</b><small>${n}</small></div></div>`).join('');
  const nums = box.querySelectorAll('b');
  // Local time. Add ?demo to the URL to test a 10 second countdown.
  const target = new URLSearchParams(location.search).has('demo') ? Date.now() + 10000 : new Date(2027, 0, 1, 0, 0, 0).getTime();
  return { init(onZero) {
    let timer;
    function tick() {
      const s = Math.max(0, Math.ceil((target - Date.now()) / 1000));
      [s / 86400, s / 3600 % 24, s / 60 % 60, s % 60].forEach((v, i) => {
        const text = String(Math.floor(v)).padStart(2, '0');
        if (nums[i].textContent === text) return;
        nums[i].textContent = text;
        if (window.gsap && !reduced) gsap.fromTo(nums[i], { y: -14, opacity: .2 }, { y: 0, opacity: 1, duration: .4 });
      });
      if (!s) {
        clearInterval(timer);
        document.getElementById('countNote').textContent = '2027 is here. Happy New Year!';
        onZero();
      }
    }
    timer = setInterval(tick, 1000); tick();
  } };
})();
