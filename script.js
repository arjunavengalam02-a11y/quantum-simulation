/* ============================================================
   THE QUANTUM MEASUREMENT PROBLEM — by Arjun
   ============================================================ */

'use strict';

const RAF = { part1: null, part2: null, part3: null };
let currentPart = 1;


// ══════════════════════════════════════════════════════════════
//  NAVIGATION
// ══════════════════════════════════════════════════════════════
document.querySelectorAll('.nav-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const n = parseInt(btn.dataset.part, 10);
    if (n === currentPart) return;
    switchPart(n);
  });
});

function switchPart(n) {
  cancelAnimationFrame(RAF[`part${currentPart}`]);
  document.querySelectorAll('.nav-btn').forEach(b =>
    b.classList.toggle('active', parseInt(b.dataset.part,10) === n));
  document.querySelectorAll('.part').forEach(p => p.classList.remove('active'));
  currentPart = n;
  setTimeout(() => {
    document.getElementById(`part${n}`).classList.add('active');
    initPart(n);
  }, 80);
}

function initPart(n) {
  if (n===1) initPart1();
  else if (n===2) initPart2();
  else if (n===3) initPart3();
}

function resizeCanvas(c) {
  c.width  = c.offsetWidth  || 800;
  c.height = c.offsetHeight || 500;
}

// ══════════════════════════════════════════════════════════════
//  SHARED DRAW HELPERS
// ══════════════════════════════════════════════════════════════
function drawGun(ctx, gx, cy) {
  const bw=34, bh=80;
  ctx.fillStyle='rgba(8,18,42,0.96)'; ctx.fillRect(gx-bw,cy-bh/2,bw,bh);
  ctx.strokeStyle='rgba(0,180,255,0.28)'; ctx.lineWidth=1; ctx.strokeRect(gx-bw,cy-bh/2,bw,bh);
  ctx.fillStyle='rgba(0,160,255,0.22)'; ctx.fillRect(gx-6,cy-4,22,8);
  const tg=ctx.createRadialGradient(gx+16,cy,0,gx+16,cy,24);
  tg.addColorStop(0,'rgba(0,220,255,0.6)'); tg.addColorStop(1,'transparent');
  ctx.fillStyle=tg; ctx.beginPath(); ctx.arc(gx+16,cy,24,0,Math.PI*2); ctx.fill();
  ctx.fillStyle='rgba(0,180,255,0.55)'; ctx.font='9px sans-serif'; ctx.textAlign='center';
  ctx.fillText('e⁻',gx-bw/2,cy-bh/2-6);
}

function drawBarrier(ctx, bx, H, sY1, sY2, slH) {
  ctx.fillStyle='rgba(14,22,46,0.97)';
  [[0,sY1-slH],[sY1+slH,sY2-slH],[sY2+slH,H]].forEach(([ya,yb])=>{
    ctx.fillRect(bx-7,ya,14,yb-ya);
    ctx.strokeStyle='rgba(70,110,210,0.24)'; ctx.lineWidth=1;
    ctx.beginPath(); ctx.moveTo(bx-7,ya); ctx.lineTo(bx-7,yb);
    ctx.moveTo(bx+7,ya); ctx.lineTo(bx+7,yb); ctx.stroke();
  });
  [sY1,sY2].forEach((sy,i)=>{
    const sg=ctx.createRadialGradient(bx,sy,0,bx,sy,28);
    sg.addColorStop(0,'rgba(0,210,255,0.22)'); sg.addColorStop(1,'transparent');
    ctx.fillStyle=sg; ctx.beginPath(); ctx.arc(bx,sy,28,0,Math.PI*2); ctx.fill();
    ctx.fillStyle='rgba(80,150,255,0.45)'; ctx.font='9px sans-serif'; ctx.textAlign='center';
    ctx.fillText(`SLIT ${i+1}`,bx,sy-slH-5);
  });
}

// ── Detection screen shell ──
function drawScreenShell(ctx, sx, H, sw) {
  ctx.fillStyle = 'rgba(2,4,14,0.98)';
  ctx.fillRect(sx, 0, sw, H);
  ctx.strokeStyle = 'rgba(50,80,160,0.45)'; ctx.lineWidth = 1;
  ctx.strokeRect(sx, 0, sw, H);
  ctx.save(); ctx.translate(sx + sw + 14, H / 2); ctx.rotate(-Math.PI / 2);
  ctx.fillStyle = 'rgba(70,120,255,0.32)'; ctx.font = '9px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('DETECTION SCREEN', 0, 0); ctx.restore();
}

// ── Part 1: HORIZONTAL interference bands (stacked bright stripes) ──
function drawInterferenceBands(ctx, sx, H, sw, brightness, dots) {
  if (brightness <= 0 && (!dots || dots.length === 0)) return;

  const centerY = H / 2;
  // 7 bands: fringe spacing ~H/7 gives nice spread across full screen
  const spacing  = H / 7.2;

  // 1) Background smooth pattern (builds in)
  if (brightness > 0) {
    for (let m = -4; m <= 4; m++) {
      const by = centerY + m * spacing;
      if (by < -60 || by > H + 60) continue;

      // Single-slit diffraction envelope dims outer bands
      const env       = Math.exp(-m * m * 0.12);
      const intensity = env * brightness;
      if (intensity < 0.006) continue;

      // Sharp bright horizontal core
      const ch = 11;
      const cg = ctx.createLinearGradient(0, by - ch, 0, by + ch);
      cg.addColorStop(0,    'transparent');
      cg.addColorStop(0.22, `rgba(130,240,255,${intensity * 0.72})`);
      cg.addColorStop(0.5,  `rgba(230,252,255,${intensity})`);
      cg.addColorStop(0.78, `rgba(130,240,255,${intensity * 0.72})`);
      cg.addColorStop(1,    'transparent');
      ctx.fillStyle = cg;
      ctx.fillRect(sx, by - ch, sw, ch * 2);

      // Mid bloom
      const bh = 34;
      const bg = ctx.createLinearGradient(0, by - bh, 0, by + bh);
      bg.addColorStop(0, 'transparent');
      bg.addColorStop(0.5, `rgba(0,205,255,${intensity * 0.26})`);
      bg.addColorStop(1, 'transparent');
      ctx.fillStyle = bg;
      ctx.fillRect(sx, by - bh, sw, bh * 2);

      // Wide glow
      if (intensity > 0.2) {
        const wh = 65;
        const wg = ctx.createLinearGradient(0, by - wh, 0, by + wh);
        wg.addColorStop(0, 'transparent');
        wg.addColorStop(0.5, `rgba(0,155,255,${intensity * 0.09})`);
        wg.addColorStop(1, 'transparent');
        ctx.fillStyle = wg;
        ctx.fillRect(sx, by - wh, sw, wh * 2);
      }
    }
  }

  // 2) Accumulated electron dots (each has a fixed x,y stored at spawn time)
  if (dots && dots.length > 0) {
    dots.forEach(d => {
      const g = ctx.createRadialGradient(d.x, d.y, 0, d.x, d.y, 3.2);
      g.addColorStop(0, `rgba(200,248,255,${d.a * 0.92})`);
      g.addColorStop(1, 'transparent');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(d.x, d.y, 3.2, 0, Math.PI * 2); ctx.fill();
    });
  }
}

// ── Part 2: exactly 2 HORIZONTAL bright bands aligned with slits ──
function drawTwoBands(ctx, sx, H, sw, brightness, sY1, sY2, dots2) {
  if (brightness <= 0 && (!dots2 || dots2.length === 0)) return;

  if (brightness > 0) {
    [sY1, sY2].forEach(by => {
      // Sharp white/gold horizontal band
      const ch = 13;
      const cg = ctx.createLinearGradient(0, by - ch, 0, by + ch);
      cg.addColorStop(0,    'transparent');
      cg.addColorStop(0.18, `rgba(255,235,130,${brightness * 0.78})`);
      cg.addColorStop(0.5,  `rgba(255,255,230,${brightness})`);
      cg.addColorStop(0.82, `rgba(255,235,130,${brightness * 0.78})`);
      cg.addColorStop(1,    'transparent');
      ctx.fillStyle = cg;
      ctx.fillRect(sx, by - ch, sw, ch * 2);

      // Amber bloom
      const bh = 36;
      const bg = ctx.createLinearGradient(0, by - bh, 0, by + bh);
      bg.addColorStop(0, 'transparent');
      bg.addColorStop(0.5, `rgba(255,185,35,${brightness * 0.34})`);
      bg.addColorStop(1, 'transparent');
      ctx.fillStyle = bg;
      ctx.fillRect(sx, by - bh, sw, bh * 2);

      // Outer glow
      const wh = 68;
      const wg = ctx.createLinearGradient(0, by - wh, 0, by + wh);
      wg.addColorStop(0, 'transparent');
      wg.addColorStop(0.5, `rgba(255,155,15,${brightness * 0.11})`);
      wg.addColorStop(1, 'transparent');
      ctx.fillStyle = wg;
      ctx.fillRect(sx, by - wh, sw, wh * 2);
    });
  }

  // Accumulated electron dots (two clusters)
  if (dots2 && dots2.length > 0) {
    dots2.forEach(d => {
      const g = ctx.createRadialGradient(d.x, d.y, 0, d.x, d.y, 3);
      g.addColorStop(0, `rgba(255,255,200,${d.a * 0.9})`);
      g.addColorStop(1, 'transparent');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(d.x, d.y, 3, 0, Math.PI * 2); ctx.fill();
    });
  }
}

// ══════════════════════════════════════════════════════════════
//  PART 1 — THE WAVE
// ══════════════════════════════════════════════════════════════
function initPart1() {
  const canvas = document.getElementById('canvas1');
  const ctx    = canvas.getContext('2d');
  resizeCanvas(canvas);

  const W = canvas.width, H = canvas.height;
  const gunX    = Math.floor(W * 0.06);
  const slitX   = Math.floor(W * 0.46);
  const screenX = Math.floor(W * 0.72);  // moved left for wider screen
  const screenW = Math.floor(W * 0.24);  // screen is 24% of canvas width
  const sY1 = H * 0.42, sY2 = H * 0.58, slH = 18;

  // Pattern brightness builds from 0→1 as electrons accumulate
  let patBright  = 0;
  let electronsPassed = 0;

  // Persistent electron dots that build up on the screen
  const dots = [];

  // Sample a Y position on the screen using interference probability
  function ifProb(y) {
    const L  = screenX - slitX;
    const r1 = Math.hypot(L, y - sY1);
    const r2 = Math.hypot(L, y - sY2);
    return (1 + Math.cos((r1 - r2) / 55 * Math.PI * 2)) / 2;
  }
  function sampleDotY() {
    let y, p;
    let tries = 0;
    do {
      y = H * 0.04 + Math.random() * H * 0.92;
      p = ifProb(y);
      tries++;
    } while (Math.random() > p && tries < 40);
    return y;
  }

  // Pre-seed with electrons already accumulated so pattern is visible immediately
  electronsPassed = 8;
  patBright = electronsPassed / 18;
  for (let di = 0; di < 80; di++) {
    dots.push({
      x: screenX + 8 + Math.random() * (screenW - 16),
      y: sampleDotY(),
      a: 0.5 + Math.random() * 0.5,
    });
  }

  // Expanding wavefronts from slits
  const wavefronts = [];
  function spawnWavefront() {
    wavefronts.push({ r:0, a:0.55, src:0 });
    wavefronts.push({ r:0, a:0.55, src:1 });
  }

  class WaveElec {
    constructor() {
      this.x     = gunX + 26;
      this.y     = H / 2;
      this.spd   = 2.6 + Math.random() * 1.0;
      this.phase = Math.random() * Math.PI * 2;
      this.alpha = 0;
      this.alive = true;
      this.passed = false;
      this.pts = Array.from({length:80}, () => ({
        ox: (Math.random()-.5)*20,
        oy: (Math.random()-.5)*55,
        sz: Math.random()*3.2+0.8,
        a:  Math.random()*0.8+0.2,
        ph: Math.random()*Math.PI*2,
      }));
    }
    update() {
      this.phase += 0.14;
      if (this.alpha < 1) this.alpha = Math.min(1, this.alpha+0.08);
      if (!this.passed) {
        this.x += this.spd;
        if (this.x >= slitX - 6) {
          this.passed = true;
          spawnWavefront();
          electronsPassed++;
          patBright = Math.min(1, electronsPassed / 18);
          // Deposit 10 dots sampled from interference distribution
          for (let di = 0; di < 10; di++) {
            dots.push({
              x: screenX + 8 + Math.random() * (screenW - 16),
              y: sampleDotY(),
              a: 0.65 + Math.random() * 0.35,
            });
          }
        }
      } else {
        this.alpha -= 0.04;
        if (this.alpha <= 0) this.alive = false;
      }
    }
    draw() {
      if (this.passed) return;
      const cx = this.x, cy = this.y;
      this.pts.forEach(p => {
        const wobble = Math.sin(this.phase+p.ph)*7;
        const px=cx+p.ox, py=cy+p.oy+wobble;
        if (px > slitX-5) return;
        const r=p.sz*5.5;
        const g=ctx.createRadialGradient(px,py,0,px,py,r);
        g.addColorStop(0,`rgba(40,255,150,${p.a*this.alpha*0.88})`);
        g.addColorStop(0.55,`rgba(0,235,210,${p.a*this.alpha*0.6})`);
        g.addColorStop(1,'transparent');
        ctx.fillStyle=g; ctx.beginPath(); ctx.arc(px,py,r,0,Math.PI*2); ctx.fill();
      });
      for (let rr=0;rr<3;rr++) {
        const rp=((this.phase*0.8+rr*2.1)%(Math.PI*2))/(Math.PI*2);
        const rad=rp*32;
        ctx.beginPath();
        ctx.ellipse(cx,cy,rad*0.5,28,0,0,Math.PI*2);
        ctx.strokeStyle=`rgba(0,245,200,${(1-rp)*0.18*this.alpha})`;
        ctx.lineWidth=0.7; ctx.stroke();
      }
    }
  }

  const elecs = [];
  let frame = 0;

  function loop() {
    ctx.clearRect(0, 0, W, H);

    // Left ambient
    const amb=ctx.createLinearGradient(0,0,slitX,0);
    amb.addColorStop(0,'rgba(0,18,48,0.16)'); amb.addColorStop(1,'transparent');
    ctx.fillStyle=amb; ctx.fillRect(0,0,slitX,H);

    drawGun(ctx, gunX, H/2);

    // Wavefronts from slits
    for (let i=wavefronts.length-1;i>=0;i--) {
      const wf=wavefronts[i];
      wf.r+=2.2; wf.a-=0.003;
      if(wf.a<=0){wavefronts.splice(i,1);continue;}
      const sy=wf.src===0?sY1:sY2;
      ctx.beginPath();
      ctx.arc(slitX,sy,wf.r,-Math.PI*0.52,Math.PI*0.52);
      ctx.strokeStyle=`rgba(0,235,190,${wf.a*0.5})`;
      ctx.lineWidth=1.1; ctx.stroke();
    }

    // Electrons
    if (frame%38===0) elecs.push(new WaveElec());
    for (let i=elecs.length-1;i>=0;i--) {
      elecs[i].update(); elecs[i].draw();
      if(!elecs[i].alive) elecs.splice(i,1);
    }

    drawBarrier(ctx, slitX, H, sY1, sY2, slH);

    // Detection screen — shell then horizontal interference bands + dots
    drawScreenShell(ctx, screenX, H, screenW);
    drawInterferenceBands(ctx, screenX, H, screenW, patBright, dots);

    // HUD
    ctx.fillStyle='rgba(0,200,255,0.28)'; ctx.font='10px sans-serif'; ctx.textAlign='left';
    ctx.fillText('NO MEASURING DEVICE', gunX, H-16);
    // Electron count
    if (electronsPassed > 0) {
      ctx.fillStyle='rgba(0,180,255,0.35)'; ctx.font='9px sans-serif';
      ctx.fillText(`${electronsPassed} electrons detected`, gunX, H-4);
    }

    frame++;
    RAF.part1 = requestAnimationFrame(loop);
  }
  loop();
}

// ══════════════════════════════════════════════════════════════
//  PART 2 — THE OBSERVER
// ══════════════════════════════════════════════════════════════
function initPart2() {
  const canvas = document.getElementById('canvas2');
  const ctx    = canvas.getContext('2d');
  resizeCanvas(canvas);

  const W = canvas.width, H = canvas.height;
  const gunX    = Math.floor(W * 0.06);
  const slitX   = Math.floor(W * 0.46);
  const screenX = Math.floor(W * 0.72);
  const screenW = Math.floor(W * 0.24);
  const sY1 = H * 0.42, sY2 = H * 0.58, slH = 18;
  const scanLeft = slitX - 100;

  let screenBright = 0;
  let electronsPassed2 = 0;

  // Persistent dots that cluster into two bands
  const dots2 = [];

  // Pre-seed so two-band pattern appears immediately
  electronsPassed2 = 7;
  screenBright = electronsPassed2 / 14;
  for (let di = 0; di < 70; di++) {
    const chosenY = Math.random() < 0.5 ? sY1 : sY2;
    const u1 = Math.random() || 1e-9;
    const z  = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * Math.random());
    dots2.push({
      x: screenX + 8 + Math.random() * (screenW - 16),
      y: chosenY + z * 24,
      a: 0.5 + Math.random() * 0.5,
    });
  }

  class ObsElec {
    constructor() {
      this.x     = gunX + 26;
      this.y     = H / 2;
      this.spd   = 2.3 + Math.random() * 0.8;
      this.phase = Math.random() * Math.PI * 2;
      this.alpha = 0;
      this.alive = true;
      this.state = 'wave';
      this.cp    = 0;
      this.chosen    = Math.random() < 0.5 ? 0 : 1;
      this.collapseY = this.chosen === 0 ? sY1 : sY2;
      this.pts = Array.from({length:80}, () => ({
        ox:(Math.random()-.5)*20,
        oy:(Math.random()-.5)*55,
        sz:Math.random()*3.0+0.8,
        a: Math.random()*0.8+0.2,
        ph:Math.random()*Math.PI*2,
      }));
      this.trail = [];
    }

    spawnTrail() {
      for (let i=0;i<24;i++) this.trail.push({
        x:slitX+2, y:this.collapseY+(Math.random()-.5)*9,
        vx:this.spd*(0.85+Math.random()*.35),
        vy:(Math.random()-.5)*.6,
        a:1, sz:1.6+Math.random()*1.4, done:false,
      });
    }

    update() {
      this.phase += 0.14;
      if (this.alpha<1) this.alpha=Math.min(1,this.alpha+0.08);

      if (this.state==='wave') {
        this.x += this.spd;
        if (this.x >= scanLeft) this.state = 'collapsing';
      } else if (this.state==='collapsing') {
        this.x  += this.spd*0.5;
        this.cp  = Math.min(1, this.cp+0.06);
        if (this.cp>=1) {
          this.state='particle'; this.spawnTrail();
          electronsPassed2++;
          screenBright = Math.min(1, electronsPassed2 / 14);
          // Deposit dots in a gaussian cluster around the chosen slit
          for (let di = 0; di < 10; di++) {
            const u1 = Math.random() || 1e-9;
            const z  = Math.sqrt(-2*Math.log(u1)) * Math.cos(2*Math.PI*Math.random());
            dots2.push({
              x: screenX + 8 + Math.random() * (screenW - 16),
              y: this.collapseY + z * 24,
              a: 0.65 + Math.random() * 0.35,
            });
          }
        }
      } else if (this.state==='particle') {
        let any=false;
        for (const t of this.trail) {
          if(t.done) continue;
          t.x+=t.vx; t.y+=t.vy; t.a-=0.014;
          if(t.a<0||t.x>=screenX+screenW){t.done=true;continue;}
          any=true;
        }
        if(!any) this.alive=false;
      }
    }

    draw() {
      const ease=this.cp*this.cp*(3-2*this.cp);

      if (this.state==='wave') {
        this.pts.forEach(p => {
          const wx=Math.sin(this.phase+p.ph)*7;
          const px=this.x+p.ox, py=this.y+p.oy+wx;
          if(px>scanLeft-5) return;
          const r=p.sz*5.5;
          const g=ctx.createRadialGradient(px,py,0,px,py,r);
          g.addColorStop(0,`rgba(40,255,150,${p.a*this.alpha*0.86})`);
          g.addColorStop(0.55,`rgba(0,235,210,${p.a*this.alpha*0.55})`);
          g.addColorStop(1,'transparent');
          ctx.fillStyle=g; ctx.beginPath(); ctx.arc(px,py,r,0,Math.PI*2); ctx.fill();
        });
      } else if (this.state==='collapsing') {
        this.pts.forEach(p => {
          const px=this.x+p.ox*(1-ease);
          const py=this.y+(this.collapseY-this.y)*ease+p.oy*(1-ease);
          const r=p.sz*5.5*(1-ease*0.9);
          if(r<0.5) return;
          const rc=Math.round(ease*255), gc=Math.round((1-ease)*200);
          const g=ctx.createRadialGradient(px,py,0,px,py,r);
          g.addColorStop(0,`rgba(${rc},${gc},255,${p.a*this.alpha*(1-ease*0.5)})`); g.addColorStop(1,'transparent');
          ctx.fillStyle=g; ctx.beginPath(); ctx.arc(px,py,r,0,Math.PI*2); ctx.fill();
        });
        if (ease>0.75) {
          const fi=(ease-0.75)/0.25;
          const fg=ctx.createRadialGradient(this.x,this.collapseY,0,this.x,this.collapseY,40*fi);
          fg.addColorStop(0,`rgba(255,255,255,${fi*0.96})`); fg.addColorStop(.4,`rgba(255,80,80,${fi*.55})`); fg.addColorStop(1,'transparent');
          ctx.fillStyle=fg; ctx.beginPath(); ctx.arc(this.x,this.collapseY,40*fi,0,Math.PI*2); ctx.fill();
        }
      } else if (this.state==='particle') {
        for (const t of this.trail) {
          if(t.done||t.a<=0) continue;
          const g=ctx.createRadialGradient(t.x,t.y,0,t.x,t.y,t.sz*2.8);
          g.addColorStop(0,`rgba(255,255,255,${t.a})`); g.addColorStop(.5,`rgba(200,215,255,${t.a*.5})`); g.addColorStop(1,'transparent');
          ctx.fillStyle=g; ctx.beginPath(); ctx.arc(t.x,t.y,t.sz*2.8,0,Math.PI*2); ctx.fill();
        }
      }
    }
  }

  let scanY=H*0.36, scanDir=1;

  function drawDetector(t) {
    const dx=slitX-112, dy=H*.28, dw=74, dh=H*.44;
    const pulse=(Math.sin(t*.06)+1)/2;

    const ag=ctx.createRadialGradient(dx+dw/2,dy+dh/2,0,dx+dw/2,dy+dh/2,dh*.7);
    ag.addColorStop(0,`rgba(255,0,0,${.06+pulse*.04})`); ag.addColorStop(1,'transparent');
    ctx.fillStyle=ag; ctx.fillRect(dx-22,dy-22,dw+44,dh+44);

    ctx.strokeStyle=`rgba(255,30,30,${.45+pulse*.3})`; ctx.lineWidth=1; ctx.strokeRect(dx,dy,dw,dh);

    ctx.setLineDash([3,6]); ctx.strokeStyle=`rgba(255,40,40,${.1+pulse*.07})`; ctx.lineWidth=.5;
    for (let gx=dx+9;gx<dx+dw;gx+=12) {ctx.beginPath();ctx.moveTo(gx,dy);ctx.lineTo(gx,dy+dh);ctx.stroke();}
    ctx.setLineDash([]);

    ctx.strokeStyle=`rgba(255,50,50,${.22+pulse*.22})`; ctx.lineWidth=1;
    [[dx+dw,H*.4,slitX-8,sY1],[dx+dw,H*.6,slitX-8,sY2]].forEach(([x1,y1,x2,y2])=>{
      ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();
    });

    ctx.fillStyle=`rgba(255,80,80,${.55+pulse*.3})`; ctx.font='bold 8px sans-serif'; ctx.textAlign='center';
    ctx.fillText('DETECTOR',dx+dw/2,dy-8);

    scanY+=1.3*scanDir;
    if(scanY>H*.72) scanDir=-1; if(scanY<H*.28) scanDir=1;
    const sg=ctx.createLinearGradient(dx,scanY,slitX+22,scanY);
    sg.addColorStop(0,'transparent'); sg.addColorStop(.4,`rgba(255,55,55,${.4+pulse*.22})`); sg.addColorStop(1,'transparent');
    ctx.fillStyle=sg; ctx.fillRect(dx,scanY-1,slitX+22-dx,2);

    const zg=ctx.createLinearGradient(dx,0,slitX+12,0);
    zg.addColorStop(0,'transparent'); zg.addColorStop(.6,'rgba(255,0,0,0.026)'); zg.addColorStop(1,'transparent');
    ctx.fillStyle=zg; ctx.fillRect(dx,H*.26,slitX+12-dx,H*.48);
  }

  const elecs2=[];
  let frame2=0;

  function loop() {
    ctx.clearRect(0,0,W,H);
    drawGun(ctx,gunX,H/2);
    drawDetector(frame2);
    drawBarrier(ctx,slitX,H,sY1,sY2,slH);

    // Detection screen — two horizontal bands + dots aligned with slits
    drawScreenShell(ctx, screenX, H, screenW);
    drawTwoBands(ctx, screenX, H, screenW, screenBright, sY1, sY2, dots2);

    if(frame2%50===0) elecs2.push(new ObsElec());
    for (let i=elecs2.length-1;i>=0;i--) {
      elecs2[i].update(); elecs2[i].draw();
      if(!elecs2[i].alive) elecs2.splice(i,1);
    }

    ctx.fillStyle='rgba(255,80,80,0.35)'; ctx.font='10px sans-serif'; ctx.textAlign='left';
    ctx.fillText('MEASUREMENT ACTIVE', gunX, H-16);
    if (electronsPassed2>0) {
      ctx.fillStyle='rgba(255,100,100,0.35)'; ctx.font='9px sans-serif';
      ctx.fillText(`${electronsPassed2} electrons observed`, gunX, H-4);
    }

    frame2++;
    RAF.part2 = requestAnimationFrame(loop);
  }
  loop();
}

// ══════════════════════════════════════════════════════════════
//  PART 3 — COPENHAGEN INTERPRETATION
// ══════════════════════════════════════════════════════════════
const Q3 = {
  pA:0.333,pB:0.334,pC:0.333,
  t:0,
  collapsing:false,collapsed:false,
  cp:0,chosen:null,
  startA:0,startB:0,startC:0,
};

function resetQ3UI() {
  ['A','B','C'].forEach(lb=>{
    document.getElementById(`bar-${lb.toLowerCase()}`).style.background='linear-gradient(90deg,#a020f0,#e080ff)';
    document.getElementById(`val-${lb.toLowerCase()}`).style.color='#ffffff';
  });
}

function initPart3() {
  const canvas=document.getElementById('canvas3');
  const ctx=canvas.getContext('2d');
  resizeCanvas(canvas);
  const W=canvas.width,H=canvas.height;

  Object.assign(Q3,{pA:.333,pB:.334,pC:.333,t:0,collapsing:false,collapsed:false,cp:0,chosen:null});
  const btn=document.getElementById('measure-btn');
  const status=document.getElementById('collapse-status');
  btn.disabled=false; btn.textContent='▶  Trigger Measurement'; btn.onclick=triggerMeasurement;
  status.textContent='';
  document.getElementById('superposition-label').textContent='SUPERPOSITION STATE';
  resetQ3UI();

  const POS=[{lb:'A',fx:0.22},{lb:'B',fx:0.50},{lb:'C',fx:0.78}];
  const CY=H*0.34;

  function probOf(lb){return lb==='A'?Q3.pA:lb==='B'?Q3.pB:Q3.pC;}

  function drawCloud() {
    const time=Q3.t;
    if (!Q3.collapsed) {
      ctx.beginPath();
      const x0=POS[0].fx*W, x1=POS[2].fx*W;
      for (let xi=x0;xi<=x1;xi+=3) {
        const frac=(xi-x0)/(x1-x0);
        const yi=CY+Math.sin(frac*Math.PI*4.5+time*2.4)*12;
        xi<=x0+3?ctx.moveTo(xi,yi):ctx.lineTo(xi,yi);
      }
      ctx.strokeStyle='rgba(160,32,240,0.18)'; ctx.lineWidth=1;
      ctx.setLineDash([3,8]); ctx.stroke(); ctx.setLineDash([]);
    }

    POS.forEach(({lb,fx})=>{
      const p=probOf(lb); if(p<0.004) return;
      const x=fx*W, y=CY;
      const maxR=85, r=maxR*Math.sqrt(p);
      const pulse=(Math.sin(time*0.9+(lb==='A'?0:lb==='B'?2.1:4.2))+1)/2;

      for (let lay=4;lay>=0;lay--) {
        const lr=r*(1+lay*0.4);
        const base=(0.12-lay*0.02)*p;
        const al=base*(0.7+pulse*0.3);
        const g=ctx.createRadialGradient(x,y,0,x,y,lr);
        if(Q3.collapsed){
          g.addColorStop(0,`rgba(255,255,255,${al*3.8})`);
          g.addColorStop(.4,`rgba(215,165,255,${al*1.3})`);
          g.addColorStop(1,'rgba(90,0,180,0)');
        } else if(Q3.collapsing){
          const ease=Q3.cp*Q3.cp*(3-2*Q3.cp);
          const w=(lb===Q3.chosen)?1:(1-ease);
          g.addColorStop(0,`rgba(220,${Math.floor(95*(1-ease))},255,${al*w*2.2})`);
          g.addColorStop(.5,`rgba(160,32,240,${al*w})`);
          g.addColorStop(1,'rgba(70,0,150,0)');
        } else {
          g.addColorStop(0,`rgba(200,75,255,${al*1.7})`);
          g.addColorStop(.5,`rgba(115,0,195,${al})`);
          g.addColorStop(1,'rgba(55,0,115,0)');
        }
        ctx.fillStyle=g; ctx.beginPath(); ctx.arc(x,y,lr,0,Math.PI*2); ctx.fill();
      }

      if(!Q3.collapsed&&p>0.05){
        const n=Math.floor(18*p);
        for(let i=0;i<n;i++){
          const ang=(i/n)*Math.PI*2+time*(0.26+i*0.007);
          const dist=r*(0.3+(i/n)*0.55);
          const px=x+Math.cos(ang)*dist, py=y+Math.sin(ang)*dist*0.62;
          const pg=ctx.createRadialGradient(px,py,0,px,py,3.8);
          pg.addColorStop(0,`rgba(230,155,255,${0.6*p})`); pg.addColorStop(1,'transparent');
          ctx.fillStyle=pg; ctx.beginPath(); ctx.arc(px,py,3.8,0,Math.PI*2); ctx.fill();
        }
      }

      const cg=ctx.createRadialGradient(x,y,0,x,y,6);
      cg.addColorStop(0,`rgba(255,255,255,${p*0.88})`); cg.addColorStop(1,'transparent');
      ctx.fillStyle=cg; ctx.beginPath(); ctx.arc(x,y,6,0,Math.PI*2); ctx.fill();

      ctx.fillStyle=`rgba(200,148,255,${Math.min(1,p*2.8)})`; ctx.font='11px sans-serif'; ctx.textAlign='center';
      ctx.fillText(`ψ${lb}`,x,y+r+22);
      ctx.fillStyle=`rgba(255,255,255,${Math.min(1,p*2.2)})`;
      ctx.font=`bold ${Math.floor(12+p*10)}px sans-serif`;
      ctx.fillText(`${Math.round(p*100)}%`,x,y+5);

      if(Q3.collapsing&&lb===Q3.chosen&&Q3.cp>0.7){
        const fi=(Q3.cp-0.7)/0.3;
        const fg=ctx.createRadialGradient(x,y,0,x,y,64*fi);
        fg.addColorStop(0,`rgba(255,255,255,${fi*0.94})`); fg.addColorStop(.4,`rgba(200,120,255,${fi*.5})`); fg.addColorStop(1,'transparent');
        ctx.fillStyle=fg; ctx.beginPath(); ctx.arc(x,y,64*fi,0,Math.PI*2); ctx.fill();
      }
    });

    POS.forEach(({lb,fx})=>{
      const x=fx*W;
      ctx.fillStyle='rgba(150,95,245,0.36)'; ctx.font='10px sans-serif'; ctx.textAlign='center';
      ctx.fillText(`Position ${lb}`,x,CY-96);
      ctx.strokeStyle='rgba(150,95,245,0.12)'; ctx.lineWidth=0.8;
      ctx.setLineDash([2,6]); ctx.beginPath(); ctx.moveTo(x,CY-88); ctx.lineTo(x,CY-22); ctx.stroke(); ctx.setLineDash([]);
    });
  }

  function drawGraph() {
    const gX=W*.06,gY=H*.60,gW=W*.88,gH=H*.28;
    ctx.fillStyle='rgba(16,3,32,0.6)'; ctx.fillRect(gX,gY,gW,gH);
    ctx.strokeStyle='rgba(130,28,210,0.2)'; ctx.lineWidth=1; ctx.strokeRect(gX,gY,gW,gH);
    ctx.strokeStyle='rgba(255,255,255,0.04)'; ctx.lineWidth=.5;
    for(let i=1;i<4;i++){ctx.beginPath();ctx.moveTo(gX,gY+(gH/4)*i);ctx.lineTo(gX+gW,gY+(gH/4)*i);ctx.stroke();}

    const peakT={A:.2,B:.5,C:.8};
    function intensity(t){
      if(Q3.collapsed){const ct=peakT[Q3.chosen],sig=.011;return Math.exp(-Math.pow(t-ct,2)/(2*sig*sig));}
      const ease=Q3.cp*Q3.cp*(3-2*Q3.cp);
      const sig=Q3.collapsing?.056*(1-ease)+.011:.056;
      return ['A','B','C'].reduce((sum,lb)=>{
        const pk=peakT[lb];
        const tp=Q3.collapsing?pk+(peakT[Q3.chosen]-pk)*ease:pk;
        return sum+probOf(lb)*Math.exp(-Math.pow(t-tp,2)/(2*sig*sig));
      },0);
    }

    ctx.beginPath();
    for(let xi=0;xi<=gW;xi++){
      const t=xi/gW, sy=gY+gH-intensity(t)*gH*.88;
      xi===0?ctx.moveTo(gX+xi,sy):ctx.lineTo(gX+xi,sy);
    }
    ctx.strokeStyle=Q3.collapsed?'rgba(255,255,255,0.88)':'rgba(175,55,255,0.88)';
    ctx.lineWidth=2; ctx.stroke();
    ctx.lineTo(gX+gW,gY+gH); ctx.lineTo(gX,gY+gH); ctx.closePath();
    const fg=ctx.createLinearGradient(0,gY,0,gY+gH);
    if(Q3.collapsed){fg.addColorStop(0,'rgba(255,255,255,0.2)');fg.addColorStop(1,'rgba(255,255,255,0)');}
    else{fg.addColorStop(0,'rgba(155,28,240,0.2)');fg.addColorStop(1,'rgba(155,28,240,0)');}
    ctx.fillStyle=fg; ctx.fill();

    ctx.fillStyle='rgba(185,125,255,0.55)'; ctx.font='10px sans-serif'; ctx.textAlign='center';
    Object.entries(peakT).forEach(([lb,t])=>ctx.fillText(lb,gX+gW*t,gY+gH+14));
    ctx.fillStyle='rgba(175,100,255,0.42)'; ctx.font='9px sans-serif'; ctx.textAlign='left';
    ctx.fillText('PROBABILITY DISTRIBUTION  |ψ(x)|²',gX,gY-7);
  }

  function updateUI(){
    const vals={A:Math.round(Q3.pA*100),B:Math.round(Q3.pB*100),C:Math.round(Q3.pC*100)};
    ['A','B','C'].forEach(lb=>{
      document.getElementById(`val-${lb.toLowerCase()}`).textContent=`${vals[lb]}%`;
      document.getElementById(`bar-${lb.toLowerCase()}`).style.width=`${vals[lb]}%`;
    });
    if(Q3.collapsed){
      ['A','B','C'].forEach(lb=>{
        const bar=document.getElementById(`bar-${lb.toLowerCase()}`);
        const val=document.getElementById(`val-${lb.toLowerCase()}`);
        if(lb===Q3.chosen){bar.style.background='linear-gradient(90deg,#ffffff,#e0c8ff)';val.style.color='#ffffff';}
        else{bar.style.background='rgba(255,255,255,0.07)';val.style.color='rgba(255,255,255,0.28)';}
      });
    }
  }

  function loop(){
    ctx.clearRect(0,0,W,H);
    Q3.t+=0.022;

    if(!Q3.collapsing&&!Q3.collapsed){
      const t=Q3.t;
      let a=.333+Math.sin(t*.68)*.096, b=.334+Math.sin(t*1.14+1.1)*.096;
      let c=1-a-b; c=Math.max(.04,Math.min(.92,c));
      const tot=a+b+c; Q3.pA=a/tot;Q3.pB=b/tot;Q3.pC=c/tot;
    } else if(Q3.collapsing){
      Q3.cp=Math.min(1,Q3.cp+0.028);
      const ease=Q3.cp*Q3.cp*(3-2*Q3.cp);
      const tA=Q3.chosen==='A'?1:0,tB=Q3.chosen==='B'?1:0,tC=Q3.chosen==='C'?1:0;
      Q3.pA=Q3.startA+(tA-Q3.startA)*ease;
      Q3.pB=Q3.startB+(tB-Q3.startB)*ease;
      Q3.pC=Q3.startC+(tC-Q3.startC)*ease;
      if(Q3.cp>=1){
        Q3.collapsing=false;Q3.collapsed=true;Q3.pA=tA;Q3.pB=tB;Q3.pC=tC;
        document.getElementById('collapse-status').textContent=`▸ Collapsed to Position ${Q3.chosen}`;
        document.getElementById('superposition-label').textContent='STATE COLLAPSED';
      }
    }
    updateUI(); drawCloud(); drawGraph();
    RAF.part3=requestAnimationFrame(loop);
  }
  loop();
}

function triggerMeasurement(){
  if(Q3.collapsing||Q3.collapsed) return;
  const btn=document.getElementById('measure-btn');
  btn.disabled=true; btn.textContent='◌  Measuring…';
  Q3.startA=Q3.pA;Q3.startB=Q3.pB;Q3.startC=Q3.pC;
  const r=Math.random();
  Q3.chosen=r<Q3.pA?'A':r<Q3.pA+Q3.pB?'B':'C';
  Q3.collapsing=true;Q3.cp=0;
  setTimeout(()=>{btn.disabled=false;btn.textContent='↺  Reset';btn.onclick=resetMeasurement;},2800);
}

function resetMeasurement(){
  Q3.collapsing=false;Q3.collapsed=false;Q3.cp=0;Q3.chosen=null;
  const btn=document.getElementById('measure-btn');
  btn.textContent='▶  Trigger Measurement';btn.onclick=triggerMeasurement;btn.disabled=false;
  document.getElementById('collapse-status').textContent='';
  document.getElementById('superposition-label').textContent='SUPERPOSITION STATE';
  resetQ3UI();
}

document.getElementById('measure-btn').addEventListener('click', triggerMeasurement);

window.addEventListener('load', () => initPart(1));
