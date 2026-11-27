(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* HERO: play the build once, then hold on the finished burger */
  const hero = document.getElementById('heroVideo');
  if (hero) {
    const hold = () => { try { hero.currentTime = Math.max(0, hero.duration - 0.04); } catch (e) {} hero.pause(); };
    if (reduce) {
      hero.pause();
      hero.addEventListener('loadedmetadata', hold, { once: true });
      if (hero.readyState >= 1) hold();
    } else {
      hero.loop = false;
      hero.play().catch(() => hold());   // autoplay blocked: show the finished burger
    }
  }

  /* SCRUB: scroll position drives a frame sequence drawn on a canvas */
  const section = document.getElementById('layers');
  const canvas = document.getElementById('scrubCanvas');
  const items = [...document.querySelectorAll('#layerList li')];
  if (!section || !canvas) return;

  const ctx = canvas.getContext('2d');
  const COUNT = 82;
  const frames = [];
  let loaded = 0, target = 0, current = 0, active = -1, drawn = -1;

  const draw = (i) => {
    const img = frames[i];
    if (!img || !img.complete || !img.naturalWidth || i === drawn) return;
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    drawn = i;
  };

  for (let i = 1; i <= COUNT; i++) {
    const img = new Image();
    img.onload = () => { if (++loaded === 1) draw(0); };
    img.src = `assets/frames/f${String(i).padStart(3, '0')}.webp`;
    frames.push(img);
  }

  const progress = () => {
    const r = section.getBoundingClientRect();
    const total = section.offsetHeight - innerHeight;
    return Math.min(1, Math.max(0, -r.top / total));
  };

  const setActive = (p) => {
    const i = Math.min(items.length - 1, Math.floor(p * items.length * 0.999));
    if (i === active) return;
    active = i;
    items.forEach((el, n) => el.classList.toggle('is-active', n === i));
  };

  const tick = () => {
    target = progress();
    current += (target - current) * 0.14;      // easing so scrubbing feels smooth
    if (Math.abs(target - current) < 0.0004) current = target;
    // find nearest loaded frame so a slow connection never shows a blank canvas
    let i = Math.round(current * (COUNT - 1));
    while (i > 0 && !(frames[i].complete && frames[i].naturalWidth)) i--;
    draw(i);
    setActive(current);
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
})();
