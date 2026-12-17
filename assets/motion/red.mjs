
// Orthographic projection. Coordinates are expressed in the local plane of each part.
function drawNetwork(ctx, time, step, px, py) {
  const c = ctx, green = '#007633', led = '#24fd4c', ink = '#0b0f0c', tau = Math.PI * 2;
  const slope = .49, signal = (Math.sin(time * 2.2) + 1) / 2;
  const metal = ['#879b91', '#d0d9d4', '#f9fbfa', '#c1cdc6', '#9eaea6'];
  const satin = ['#ffffff', '#e3eae6', '#f9fbf9', '#d4dfd9'];
  const active = ['#fbfffc', '#bee3cf', '#effff6', '#82cc9f'];
  const dark = ['#37473e', '#1d2923', '#0b120f'];
  function gradient(x, y, w, h, colors) {
    const g = c.createLinearGradient(x, y, x + w, y + h);
    colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
    return g;
  }
  function paint(fill, border, weight) {
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (border) { c.strokeStyle = border; c.lineWidth = weight; c.stroke(); }
  }
  function rect(x, y, w, h, color, radius = 0, border, weight = 1) {
    c.beginPath();
    if (radius) c.roundRect(x, y, w, h, radius);
    else c.rect(x, y, w, h);
    paint(color, border, weight);
  }
  function disc(x, y, r, color, border, weight = 1) {
    c.beginPath(); c.arc(x, y, r, 0, tau); paint(color, border, weight);
  }
  function line(points, color, weight) {
    c.beginPath();
    points.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y));
    paint(null, color, weight);
  }
  function plane(x, y, a, b, d, e, draw) {
    c.save(); c.transform(a, b, d, e, x, y); draw(); c.restore();
  }
  const top = (x, y, draw) => plane(x, y, 1, slope, -1, slope, draw);
  const face = (x, y, draw) => plane(x, y, 1, slope, 0, 1, draw);
  const side = (x, y, draw) => plane(x, y, 1, -slope, 0, 1, draw);
  function shadow(x, y, w, d, focus) {
    top(x + 5, y + 5, () => {
      for (let i = 12; i >= 0; i--) {
        const p = i * 2;
        rect(-w/2-p, -d/2-p, w+2*p, d+2*p, i > 5 ? '#132a1c05' : '#0917110d', p+6);
      }
    });
    if (!focus) return;
    top(x, y, () => {
      const a = w/2 + 17, b = d/2 + 17;
      rect(-a, -b, 2*a, 2*b, '#00974810', 5, '#00763352');
      for (const u of [-1, 1]) for (const v of [-1, 1])
        line([[u*(a-18),v*b],[u*a,v*b],[u*a,v*(b-18)]],green,2.6);
    });
  }
  function box(x, y, w, d, h, frontColors, sideColors, topColors, front, right, lid) {
    const left = x-(w+d)/2, base = y+(d-w)*slope/2-h;
    face(left, base, () => {
      rect(0,0,w,h,gradient(0,0,w,h,frontColors),2,'#15271d44',.8);
      if (front) front();
    });
    side(left+w, base+w*slope, () => {
      rect(0,0,d,h,gradient(0,0,d,h,sideColors),2,'#15271d55',.8);
      if (right) right();
    });
    top(left+d, base-d*slope, () => {
      rect(0,0,w,d,gradient(0,0,w,d*.5,topColors),2,'#f5faf7',.9);
      if (lid) lid();
    });
  }
  function trace(points, focus, offset) {
    c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
    line(points, '#dae7de', 8); line(points, '#fff', 6);
    line(points, focus ? green : '#59916e', focus ? 4.4 : 2.3);
    c.setLineDash([15, 89]); c.lineDashOffset = offset - time * (focus ? 63 : 28);
    line(points, focus ? '#92ffc1' : '#e2f9ec', 2); c.restore();
  }
  function server() {
    shadow(170,245,98,90,step===2);
    box(170,245,98,90,153,metal,['#65776e','#b1beb7','#74887d'],step===2?active:satin,() => {
      rect(5,5,88,143,ink,2);
      for (let i=0;i<6;i++) {
        const y=7+i*23.4;
        rect(7,y,84,21,gradient(7,y,2,21,dark),1,'#425648',.6);
        rect(11,y+4,48,13,'#070c09',2);
        for (let k=0;k<13;k++) rect(13+k*3.5,y+5,1.4,11,'#334239');
        rect(65,y+6,15,8,'#101612',1,'#49574e',.7);
        disc(85,y+8,1.8, (i+Math.floor(time*2))%5 ? led : '#4d906a');
        disc(85,y+14,1.4,'#80978a');
      }
    }, () => {
      rect(4,4,82,145,null,2,'#263d3066');
      for (let i=0;i<11;i++) rect(17+i*5.5,96,2.4,35,'#3e5047',1);
      for (const x of [9,81]) for (const y of [10,141]) disc(x,y,1.6,'#37483f');
    }, () => {
      for (let i=0;i<12;i++) rect(22+i*5,18,2.1,54,'#738078',1);
    });
  }
  function accessPoint() {
    const float = Math.sin(time*1.4)*3;
    top(609,203,() => {
      for (let i=0;i<18;i++) disc(5,5,68+i*1.4,'#03271305');
      for (let i=0;i<3;i++) {
        const phase=(time*.43+i/3)%1;
        disc(0,0,68+phase*41,null,'rgba(0,118,51,'+(1-phase)*(step===1 ? .8 : .35)+')',2);
      }
      for (let i=0;i<20;i++) disc(-i,-i,67,gradient(-70,70,136,-136,metal));
      disc(-20,-20,67,gradient(-70,-33,120,90,step===1?active:satin),'#fff');
      disc(-20,-20,46,'#edf3ef','#c3d2c9',2);
      disc(-20,-20,42,'#f9fcfa',green,step===1?4:2);
      disc(-20,-20,18,'#e5ede8','#fff',2);
    });
    c.save(); c.translate(609,137+float); c.lineCap='round';
    for (let i=0;i<3;i++) {
      c.beginPath(); c.arc(0,0,25+i*19,-2.35,-.79);
      paint(null,green,step===1?9:7);
    }
    disc(0,0,7+signal,green); c.restore();
  }
  function router() {
    shadow(410,335,218,100,step===1);
    box(410,335,218,100,65,metal,['#61756a','#aebeb5','#75897d'],step===1?active:satin,() => {
      rect(4,5,210,55,gradient(0,0,190,42,dark),3);
      for (let i=0;i<12;i++) {
        const x=12+i*13.6+Math.floor(i/4)*4;
        for (const y of [17,35]) {
          rect(x,y,12,12,ink,1,'#a1afa7',1);
          rect(x+3,y+1,6,2.2,'#657a6a');
          rect(x+2,y+8,8,1.7,'#b09765');
          rect(x,y-4,3,2,(i+y+Math.floor(time*2))%4 ? led : '#556559');
        }
      }
      disc(196,30,9,'#111a14',led,1.7); disc(196,30,3.4,led);
      rect(12,53,167,1.3,'#627367');
    },() => {
      for (let i=0;i<14;i++) rect(17+i*5,18,2.6,29,'#33463c',1);
      for (const x of [7,93]) for (const y of [8,57]) disc(x,y,1.6,ink);
    },() => {
      rect(7,7,204,86,null,2,'#acbfb3');
      for (let i=0;i<17;i++) rect(125+i*4,22,1.8,56,'#778c80',1);
      disc(49,50,21,'#cedad2','#fff',1.5); disc(49,50,17,'#f0f5f2',green,2);
      disc(49,50,5,green);
    });
  }
  function laptop() {
    shadow(226,493,167,114,step===0);
    box(226,493,167,114,8,metal,['#53635b','#b6c3bb'],step===0?active:satin,null,() => {
      rect(66,2,15,4,ink,1); rect(86,2,12,4,ink,1);
    },() => {
      for(let r=0;r<5;r++) for(let i=0;i<14;i++) rect(8+i*10.9,13+r*10,9.6,8.4,'#26352e',1.5);
      rect(49,64,68,7,ink,2); rect(52,76,62,32,'#e2eae6',3,'#90a59a');
    });
    plane(214,295,1,slope,-.15,1,() => {
      rect(0,0,167,121,'#121a17',6,'#62786a',2);
      rect(6,7,155,106,gradient(0,0,144,112,['#263a30',ink]),2);
      for(let i=0;i<3;i++) disc(15+i*6,14,1.4,i===0?led:'#7d9488');
      for(let i=0;i<4;i++) line([[15,34+14*i],[152,34+14*i]],'#456354',.65);
      const curve=Array.from({length:61},(_,i)=>[16+i*2.24,56+9*Math.sin(i*.3+time)+5*Math.sin(i*.73-time*2)-17*Math.exp(-Math.pow((i-37)/7,2))]);
      line(curve,led,2.3);
      for(let i=0;i<17;i++) rect(16+i*8,102,5,-(8+12*Math.abs(Math.sin(i*.33+time))),i%3?'#439962':led);
      c.beginPath(); c.moveTo(6,7); c.lineTo(120,7); c.lineTo(47,113); c.lineTo(6,113);
      paint(gradient(0,0,68,98,['#ffffff1d','#ffffff02']));
    });
  }
  function protection() {
    shadow(639,453,93,93,false);
    box(639,453,93,93,19,dark,dark,metal,()=>rect(11,7,24,3,led,1),null,()=>disc(46,46,36,'#1c392c',green,3));
    function shield() {
      c.beginPath(); c.moveTo(56,0); c.quadraticCurveTo(78,21,110,22); c.lineTo(110,64);
      c.quadraticCurveTo(109,107,56,136); c.quadraticCurveTo(3,107,2,64); c.lineTo(2,22);
      c.quadraticCurveTo(34,21,56,0); c.closePath();
    }
    side(583,342+3*Math.sin(time*1.8),() => {
      for (let i=7;i>0;i--) {
        c.save(); c.translate(-i,-i); shield();
        paint(gradient(0,0,0,136,['#73ce9e','#178449','#043d21'])); c.restore();
      }
      shield();
      paint(gradient(0,8,110,115,['#36b67a',green,'#004520']),'#b4efcd',3);
      c.clip(); c.fillStyle='#ffffff12'; c.fillRect(0,0,56,136);
      c.save(); c.translate(5.6,6.8); c.scale(.9,.9); shield(); paint(null,'#a1ffcd91',1); c.restore();
      c.lineJoin='round'; c.lineCap='round'; line([[32,68],[48,84],[82,47]],'#fff',9);
    });
  }
  c.save(); c.translate(px*3,py*5);
  trace([[170,245],[349,157],[494,228],[364,292]],step===2,10);
  trace([[609,203],[521,246],[586,278],[472,334]],step===1,32);
  trace([[410,335],[568,412],[590,401],[657,434]],step===2,1);
  trace([[419,388],[512,434],[365,506],[313,480]],step===0,65);
  server(); accessPoint(); router(); laptop(); protection(); c.restore();
}

export default drawNetwork;