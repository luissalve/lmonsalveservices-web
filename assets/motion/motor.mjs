// Share one clock across the active canvas and suspend it outside the viewport.
function mountScene(canvas, draw, state) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return { refresh() {}, destroy() {} };
  const handlers = new AbortController();
  const options = {signal: handlers.signal};
  let time = 0, last = 0, job = 0, visible = true;
  let x = 0, y = 0, tx = 0, ty = 0;
  const on = () => state.playing && visible && !document.hidden;
  function paint() {
    ctx.setTransform(canvas.width / 800,0,0,canvas.height / 620,0,0);
    ctx.clearRect(0,0,800,620);
    ctx.save();
    draw(ctx,time,state.step,x,y);
    ctx.restore();
  }
  function tick(now) {
    job = 0;
    if (!on()) return;
    if (!last || now-last >= 32) {
      const delta = last ? Math.min(.066,(now-last)/1000) : 0;
      time += delta;
      last = now;
      x += (tx-x)*.095;
      y += (ty-y)*.095;
      paint();
    }
    job = requestAnimationFrame(tick);
  }
  function refresh() {
    cancelAnimationFrame(job);
    last = 0;
    paint();
    if (on()) job = requestAnimationFrame(tick);
  }
  function resize() {
    const w = Math.min(1440,Math.round(canvas.clientWidth * Math.min(2,window.devicePixelRatio || 1)));
    if (w>0 && w!==canvas.width) {
      canvas.width = w;
      canvas.height = Math.round(w*620/800);
    }
    refresh();
  }
  const observer = typeof IntersectionObserver==='function' ? new IntersectionObserver(entries=>{
    visible = entries[entries.length-1].isIntersecting;
    refresh();
  }) : null;
  observer?.observe(canvas);
  canvas.addEventListener('pointermove',event=>{
    if(!on() || event.pointerType==='touch') return;
    const rect = canvas.getBoundingClientRect();
    tx = 2*(event.clientX-rect.left)/rect.width-1;
    ty = 2*(event.clientY-rect.top)/rect.height-1;
  },options);
  canvas.addEventListener('pointerleave',()=>{tx=ty=0},options);
  document.addEventListener('visibilitychange',refresh,options);
  window.addEventListener('resize',resize,options);
  resize();
  return {refresh, destroy() {
    handlers.abort();
    observer?.disconnect();
    cancelAnimationFrame(job);
  }};
}

export { mountScene };
