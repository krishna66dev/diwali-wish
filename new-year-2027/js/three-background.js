const Background = (() => {
  const canvas = document.getElementById('bg3d');
  const none = { start() {}, stop() {}, resize() {}, destroy() {} };
  if (!window.THREE) return none;
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: !small }); }
  catch (e) { return none; }
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(60, 1, .1, 200);
  cam.position.z = 30;
  function points(n, color, size, spread) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(Array.from({ length: n * 3 }, () => (Math.random() - .5) * spread), 3));
    const p = new THREE.Points(g, new THREE.PointsMaterial({ color, size, transparent: true, opacity: .85, depthWrite: false }));
    scene.add(p); return p;
  }
  const stars = points(small ? 600 : 1800, 0xffffff, .12, 140);
  const gold = points(small ? 120 : 350, 0xffd700, .22, 60);
  const violet = points(small ? 120 : 350, 0xa855f7, .3, 60);
  const shapes = [new THREE.IcosahedronGeometry(3), new THREE.TorusGeometry(2.6, .5, 12, 48), new THREE.OctahedronGeometry(2.5)].map((geo, i) => {
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: i % 2 ? 0xffd700 : 0x6c2bff, emissive: 0x2a0f66, wireframe: true }));
    m.position.set([-17, 18, 14][i], [8, 3, -12][i], -8); scene.add(m); return m;
  });
  const l1 = new THREE.PointLight(0xa855f7, 2), l2 = new THREE.PointLight(0xffd700, 1.5);
  l1.position.set(-20, 10, 15); l2.position.set(20, -10, 15); scene.add(l1, l2);
  let mx = 0, my = 0, raf = 0;
  const move = e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; };
  function draw(t = 0) {
    stars.rotation.y = t * .000015;
    gold.rotation.y = t * .00006; violet.rotation.x = t * .00004;
    shapes.forEach((s, i) => { s.rotation.x = t * .0003; s.rotation.y = t * .0002 * (i + 1); });
    cam.position.x += (mx * 7 - cam.position.x) * .03;
    cam.position.y += (-my * 5 + Math.sin(t * .0004) - cam.position.y) * .03;
    cam.lookAt(0, 0, 0); renderer.render(scene, cam);
  }
  const loop = t => { draw(t); raf = requestAnimationFrame(loop); };
  const api = {
    start() { if (!raf && !reduced && !document.hidden) raf = requestAnimationFrame(loop); },
    stop() { cancelAnimationFrame(raf); raf = 0; },
    resize() {
      renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.25 : 2));
      renderer.setSize(innerWidth, innerHeight, false);
      cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); draw();
    },
    destroy() {
      api.stop(); removeEventListener('pointermove', move);
      scene.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); });
      renderer.dispose();
    }
  };
  addEventListener('pointermove', move, { passive: true });
  api.resize(); api.start();
  return api;
})();
