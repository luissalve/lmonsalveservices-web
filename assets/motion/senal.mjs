
// A family of sculpted signal loops, projected from a rotating 3D frame.
function drawSignal(ctx, time, step, px, py) {
  const tau = Math.PI * 2;
  const phase = time * .46;
  const tilt = -.58 + .13 * Math.cos(phase) + py * .18;
  const spin = -.48 + .17 * Math.sin(time * .31) + px * .23;
  const sinTilt = Math.sin(tilt), cosTilt = Math.cos(tilt);
  const sinSpin = Math.sin(spin), cosSpin = Math.cos(spin);
  const center = [398 + px * 12, 310 + py * 10];

  function project(a, b, c) {
    const y = b * cosTilt - c * sinTilt;
    const z = c * cosTilt + b * sinTilt;
    const p = (step === 0 ? 952 : 1120) / (1160 - z);
    return [center[0] + (a * cosSpin - y * sinSpin) * p,
            center[1] + (a * sinSpin + y * cosSpin) * p, z];
  }
  const halo = ctx.createRadialGradient(400,300,12,400,300,305);
  halo.addColorStop(0,'rgba(156,68,15,.17)');
  halo.addColorStop(.75,'rgba(159,79,15,.065)');
  halo.addColorStop(1,'rgba(70,34,22,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0,0,800,620);
  ctx.globalCompositeOperation = 'lighter';
  const palette = ['#783416','#98421c','#b65623','#d27b32','#e59445','#f4ae55','#ffc16d','#ffda9b'];
  const detail = ctx.canvas.width < 830 ? 120 : 168;
  const rows = step === 1 ? 90 : 74;
  const trig = Array.from({ length:detail + 1 }, (_,j) => {
    const a = tau * j / detail;
    return { a, x: Math.cos(a), y: Math.sin(a), wave: Math.sin(3*a + phase),
      wave2: Math.cos(2*a - phase * .81), peak: Math.pow(Math.max(0,Math.cos(4*a-phase*2)),6) };
  });

  function point(o, b, i) {
    const {a,x,y,wave,wave2,peak} = o;
    if (step === 1) {
      const u = 2*a + b;
      const lane = i % 3;
      const offset = 2.094 * lane;
      const r = 190 + 51 * Math.cos(3*a + phase + offset) + 29 * Math.cos(u);
      return project(r*x,r*y,88*Math.sin(3*a + phase + offset)+29*Math.sin(u));
    }
    if (step === 2) {
      const p = Math.cos(b), q = Math.sin(b);
      const r = 246 + 16 * Math.sin(6*b - phase + 3*a);
      return project(r*x*p, r*y*p, (180 + 38*wave2)*q);
    }
    const width = 61 + 24*wave + 16*peak;
    const v = b+2*a+.54*wave2;
    const r = 195 + 21 * wave + width * Math.cos(v) + 8*Math.sin(b*4+a*6-phase*3);
    const z = width * Math.sin(v) + 78*wave2 + 15*wave;
    return project(x*r, y*r, z);
  }

  for(let i=0; i<rows; i++) {
    const b = tau*i/rows;
    const points = trig.map(o=>point(o,b,i));
    const shine = .5 + .5*Math.cos(3*b-phase*1.4);
    const group = step===1 ? i%3 : 0;
    ctx.lineWidth = group===2 ? 1.3 : (i%8===0 ? 1.05 : .63);
    for(let j=0; j<detail; j+=6) {
      const [x,y,z] = points[j];
      const front = Math.min(1,Math.max(.02,(z+171)/345));
      const light = .48*front + .29*shine + .23*Math.cos(j*tau/detail + b*2 + phase);
      ctx.strokeStyle = palette[Math.max(0,Math.min(7,Math.round(light*7)))];
      ctx.globalAlpha = .105 + .32*front + .16*shine;
      ctx.beginPath();
      ctx.moveTo(x,y);
      for(let k=j+1;k<=j+6;k++) ctx.lineTo(points[k][0],points[k][1]);
      ctx.stroke();
    }
    ctx.fillStyle = i%5===0 ? '#ffe7c2' : '#fda75a';
    ctx.globalAlpha = .33 + shine*.58;
    for(let j=i%3; j<detail; j+=3) {
      const [x,y,z] = points[j];
      const size = .62 + (z+190)/330 + .6*shine;
      ctx.fillRect(x,y,size,size);
    }
    if(i%5===0){
      const t = ((time*.088 + i*.377)%1)*detail;
      const n = Math.floor(t), f = t-n;
      const x = points[n][0]*(1-f)+points[n+1][0]*f;
      const y = points[n][1]*(1-f)+points[n+1][1]*f;
      ctx.fillStyle = '#ffe8c8';
      ctx.beginPath(); ctx.arc(x,y,2.35,0,tau); ctx.fill();
      ctx.fillStyle = 'rgba(255,130,22,.12)';
      ctx.beginPath(); ctx.arc(x,y,7,0,tau); ctx.fill();
    }
  }
}

export default drawSignal;