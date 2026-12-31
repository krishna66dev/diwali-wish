(() => {
  const $ = s => document.querySelector(s);
  const audio = $('#audio'), music = $('#music');
  let musicOn = false;
  const toast = (title, icon = 'info') => window.Swal
    ? Swal.fire({ toast: true, position: 'bottom', title, icon, timer: 3000, showConfirmButton: false }) : alert(title);

  function setMusic(on) {
    musicOn = on;
    music.classList.toggle('playing', on);
    music.setAttribute('aria-pressed', on);
    music.setAttribute('aria-label', on ? 'Turn music off' : 'Turn music on');
    if (!on) return audio.pause();
    audio.volume = .5;
    audio.play().catch(() => { setMusic(false); toast('Add assets/music/celebration.mp3 to play music', 'error'); });
  }
  music.addEventListener('click', () => setMusic(!musicOn));

  function celebrate() {
    Fireworks.burst(small ? 6 : 12); Confetti.burst(); Confetti.rain();
    if (musicOn) audio.play().catch(() => {});
    window.Swal?.fire({ title: 'Happy New Year 2027!', text: 'New dreams, new beginnings.', icon: 'success',
      background: '#120a2e', color: '#fff', confirmButtonColor: '#6C2BFF', confirmButtonText: 'Keep celebrating',
      backdrop: 'rgba(5,5,16,.35)' });
  }
  document.querySelectorAll('.celebrate').forEach(b => b.addEventListener('click', () => {
    if (window.gsap) gsap.fromTo(b, { scale: .9 }, { scale: 1, duration: .6, ease: 'elastic.out' });
    celebrate();
  }));

  $('#share').addEventListener('click', async () => {
    const data = { title: 'Happy New Year 2027', text: 'Happy New Year 2027! New dreams, new beginnings.' };
    if (location.protocol.startsWith('http')) data.url = location.href;
    try {
      if (navigator.share) return await navigator.share(data);
      await navigator.clipboard.writeText([data.text, data.url].filter(Boolean).join(' '));
      toast('Wishes copied', 'success');
    } catch (e) { if (e.name !== 'AbortError') toast('Could not share. Copy the address bar link.', 'error'); }
  });

  window.AOS?.init({ duration: 900, once: true, disable: reduced });

  if (window.gsap && !reduced) {
    const title = $('.title');
    title.innerHTML = title.textContent.split(' ').map(w =>
      `<span class="word" aria-hidden="true">${[...w].map(ch => `<span class="ch">${ch}</span>`).join('')}</span>`).join(' ');
    gsap.timeline({ defaults: { ease: 'power3.out' } })
      .from('.ch', { y: 60, opacity: 0, rotationX: -90, stagger: .05, duration: .7 })
      .from('.yearIn', { scale: .2, opacity: 0, duration: 1.4, ease: 'back.out(1.6)' }, '-=.3')
      .from('.sub, .hero .cta, .count, #countNote', { y: 30, opacity: 0, stagger: .15 }, '-=.6');
    gsap.fromTo('.year', { rotationY: -14, y: 0, transformPerspective: 700 },
      { rotationY: 14, y: -12, duration: 3.5, repeat: -1, yoyo: true, ease: 'sine.inOut' });
    gsap.to('.music', { y: 8, duration: 2, repeat: -1, yoyo: true, ease: 'sine.inOut' });
  }

  Countdown.init(celebrate);
  const rain = setInterval(() => { if (!document.hidden && !reduced) Confetti.rain(); }, 25000);

  let resizeTimer, width = innerWidth;
  addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      Background.resize();
      Fireworks.resize(); Confetti.resize();
      if (width !== innerWidth) { width = innerWidth; window.AOS?.refresh(); }
    }, 150);
  });
  document.addEventListener('visibilitychange', () => {
    const action = document.hidden ? 'stop' : 'start';
    [Fireworks, Confetti, Background].forEach(m => m[action]());
    if (musicOn) document.hidden ? audio.pause() : audio.play().catch(() => {});
  });
  addEventListener('pagehide', e => { if (!e.persisted) { clearInterval(rain); Fireworks.stop(); Confetti.stop(); Background.destroy(); } });
})();
