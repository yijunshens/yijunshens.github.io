(() => {
  const canvas = document.getElementById('flow');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let visible = true;
  let clock = 0, previous = 0, frame = 0;
  let width, height, density;
  let px = 0, py = 0, targetX = 0, targetY = 0;
  const { sin, cos, PI } = Math;

  function gradient(span, colors) {
    const g = ctx.createLinearGradient(0, 0, span, 0);
    colors.forEach(([at, color]) => g.addColorStop(at, color));
    return g;
  }

  // Each strand is interpolated between the two moving edges of a fold.
  function drawSide(right, compact) {
    const span = width * (compact ? .51 : .47);
    const t = clock * .56 + (right ? 1.65 : 0);
    const offset = sin(t) * 22 + (right ? px : -px) * 18;
    const drift = 22 * cos(t * .78) + py * 32;
    const twist = .06 * cos(t * .83) + px * (right ? -.038 : .038);
    const count = compact ? 29 : 50;
    const hue = right ? ['#517dff', '#3ba9ff', '#4cd4f5'] : ['#18bde8', '#3d9eff', '#677df4'];
    const fade = compact ? .62 : .79;
    ctx.save();
    if (right) { ctx.translate(width,0); ctx.scale(-1,1); }
    ctx.scale(span, height / 500);
    // Use device-independent stroke widths even when the horizontal span changes.
    ctx.scale(1/560,1);
    ctx.globalAlpha = .73;
    ctx.strokeStyle = gradient(560, [[0,hue[0]+'93'],[.26,hue[1]+'77'],[.5,hue[2]+'50'],[fade,hue[1]+'12'],[1,hue[0]+'00']]);
    ctx.lineWidth = compact ? 1.05 : .82;
    for (let i=0; i<=count; i++) {
      const u = i/count;
      const lift = sin(t + u*2.6) * 35;
      const fold = sin(PI*u);
      const x = 184 + 55*u + twist*560;
      const y = 194 + 60*u + lift + drift;
      const start = 87 + 217*u + offset;
      ctx.beginPath();
      ctx.moveTo(-12, start);
      ctx.bezierCurveTo(85, start+86-195*u+lift, x-86, y+12-117*u, x, y);
      ctx.bezierCurveTo(x+102, y-10+125*u, 337+offset, 68+255*u+90*fold-drift, 560, 174+50*u+drift);
      ctx.stroke();
    }
    ctx.strokeStyle = gradient(560, [[0,hue[1]+'78'],[.22,hue[2]+'66'],[.43,hue[0]+'4b'],[fade,hue[1]+'00']]);
    ctx.lineWidth = compact ? .95 : .69;
    for (let i=0; i<=count*.73; i++) {
      const u = i/(count*.73);
      const tilt = sin(t*.86 + 1.6*u)*27;
      ctx.beginPath();
      ctx.moveTo(-8, 328 + drift + 53*u);
      ctx.bezierCurveTo(139, 334-265*u+tilt, 235+offset, 319+50*u+drift, 317+twist*510, 216+55*u+tilt);
      ctx.bezierCurveTo(401, 108+140*u, 451, 158+70*u+offset, 560, 151+22*u);
      ctx.stroke();
    }
    ctx.restore();
  }

  function paint() {
    ctx.clearRect(0,0,width,height);
    drawSide(false,width<=740);
    drawSide(true,width<=740);
  }
  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    density = Math.min(devicePixelRatio || 1,2);
    canvas.width = Math.round(width*density);
    canvas.height = Math.round(height*density);
    ctx.setTransform(density,0,0,density,0,0);
    paint();
  }
  function tick(now) {
    const elapsed = now-previous;
    if (elapsed >= 1000/30) {
      clock += Math.min(elapsed,60)/1000;
      previous = now;
      px += (targetX-px)*.08;
      py += (targetY-py)*.08;
      paint();
    }
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    if (!reduce.matches && visible && !document.hidden) {
      previous = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }
  window.addEventListener('pointermove', e => {
    if (reduce.matches || !visible || e.pointerType === 'touch') return;
    targetX = 2 * e.clientX / width - 1;
    targetY = 2 * Math.min(1, Math.max(0,e.pageY/height)) - 1;
  }, {passive:true});
  document.documentElement.addEventListener('pointerleave', () => { targetX = targetY = 0; });
  document.addEventListener('visibilitychange',sync);
  reduce.addEventListener('change',sync);
  new IntersectionObserver(([item])=>{ visible = item.isIntersecting; sync(); }).observe(canvas);
  window.addEventListener('resize', resize);
  resize();
  sync();
})();
