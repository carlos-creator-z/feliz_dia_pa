/* ─────────────────────────────────────────────
   PALETA COMPARTIDA
───────────────────────────────────────────── */
const PALETTE = ['#8052ff', '#ffb829', '#15846e', '#ffffff', '#bdbdbd'];
const PLUM    = '#8052ff';
const AMBER   = '#ffb829';

function rnd(a, b)  { return Math.random() * (b - a) + a; }
function pick(arr)  { return arr[Math.floor(Math.random() * arr.length)]; }


/* ─────────────────────────────────────────────
   1. PARTÍCULAS DE FONDO (interactivas)
───────────────────────────────────────────── */
(function initParticles() {
  const canvas = document.getElementById('particle-canvas');
  const ctx    = canvas.getContext('2d');
  let W, H;
  const COUNT  = 220;
  const SHAPES = ['circle', 'triangle', 'diamond', 'square'];
  let particles = [];
  let mouse     = { x: -9999, y: -9999 };

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  function makeParticle() {
    return {
      x:         rnd(0, W),
      y:         rnd(0, H),
      vx:        rnd(-0.25, 0.25),
      vy:        rnd(-0.45, -0.05),
      size:      rnd(1.5, 4.5),
      color:     pick(PALETTE),
      shape:     pick(SHAPES),
      alpha:     rnd(0.2, 0.8),
      twinkle:   rnd(0, Math.PI * 2),
      life:      rnd(0, 1),
      lifeSpeed: rnd(0.002, 0.007),
    };
  }

  function drawShape(p) {
    ctx.save();
    ctx.globalAlpha = p.alpha * (0.6 + 0.4 * Math.sin(p.twinkle));
    ctx.fillStyle   = p.color;
    ctx.translate(p.x, p.y);

    const s = p.size;
    ctx.beginPath();
    switch (p.shape) {
      case 'circle':
        ctx.arc(0, 0, s, 0, Math.PI * 2);
        break;
      case 'triangle':
        ctx.moveTo(0, -s);
        ctx.lineTo(s, s);
        ctx.lineTo(-s, s);
        ctx.closePath();
        break;
      case 'diamond':
        ctx.moveTo(0, -s);
        ctx.lineTo(s, 0);
        ctx.lineTo(0, s);
        ctx.lineTo(-s, 0);
        ctx.closePath();
        break;
      default: // square
        ctx.rect(-s / 2, -s / 2, s, s);
    }
    ctx.fill();
    ctx.restore();
  }

  function connectParticles() {
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx   = particles[i].x - particles[j].x;
        const dy   = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 90) {
          ctx.save();
          ctx.globalAlpha  = (1 - dist / 90) * 0.12;
          ctx.strokeStyle  = PLUM;
          ctx.lineWidth    = 0.5;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.stroke();
          ctx.restore();
        }
      }
    }
  }

  function loop() {
    ctx.clearRect(0, 0, W, H);
    connectParticles();

    particles.forEach((p, i) => {
      p.life     += p.lifeSpeed;
      p.twinkle  += 0.04;

      // Repulsión suave del cursor
      const dx = p.x - mouse.x;
      const dy = p.y - mouse.y;
      const d  = Math.sqrt(dx * dx + dy * dy);
      if (d < 100) {
        p.vx += (dx / d) * 0.08;
        p.vy += (dy / d) * 0.08;
      }

      p.x  += p.vx;
      p.y  += p.vy;
      p.vx *= 0.995;
      p.vy *= 0.995;

      if (p.life > 1) {
        particles[i]   = makeParticle();
        particles[i].y = H + 10;
      }

      drawShape(p);
    });

    requestAnimationFrame(loop);
  }

  window.addEventListener('resize',    resize);
  window.addEventListener('mousemove', e => { mouse.x = e.clientX; mouse.y = e.clientY; });

  resize();
  for (let i = 0; i < COUNT; i++) particles.push(makeParticle());
  loop();
})();


/* ─────────────────────────────────────────────
   2. CONFETTI
───────────────────────────────────────────── */
(function initConfetti() {
  const canvas = document.getElementById('confetti-canvas');
  const ctx    = canvas.getContext('2d');
  let W, H;
  let pieces   = [];
  const MAX    = 180;

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  function makePiece(fromTop) {
    return {
      x:         Math.random() * W,
      y:         fromTop ? Math.random() * H * 0.4 - H * 0.15 : -20,
      vx:        (Math.random() - 0.5) * 2.5,
      vy:        rnd(0.8, 2.5),
      rot:       rnd(0, 360),
      rotV:      (Math.random() - 0.5) * 5,
      w:         rnd(5, 13),
      h:         rnd(2, 5),
      color:     pick(PALETTE),
      alpha:     rnd(0.4, 0.9),
      wave:      rnd(0, Math.PI * 2),
      waveSpeed: rnd(0.01, 0.05),
    };
  }

  // Lanzar confetti con retardo para sincronizar con la entrada del título
  setTimeout(() => {
    for (let i = 0; i < MAX; i++) pieces.push(makePiece(true));
  }, 1800);

  function loop() {
    ctx.clearRect(0, 0, W, H);

    // Reponer piezas que salieron de pantalla
    while (pieces.length < MAX) pieces.push(makePiece(false));

    pieces.forEach((p, i) => {
      p.wave += p.waveSpeed;
      p.x    += p.vx + Math.sin(p.wave) * 0.6;
      p.y    += p.vy;
      p.rot  += p.rotV;

      if (p.y > H + 30) { pieces.splice(i, 1); return; }

      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle   = p.color;
      ctx.translate(p.x, p.y);
      ctx.rotate((p.rot * Math.PI) / 180);
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    });

    requestAnimationFrame(loop);
  }

  window.addEventListener('resize', resize);
  resize();
  loop();
})();


/* ─────────────────────────────────────────────
   3. EXPLOSIÓN DE PARTÍCULAS AL HACER CLIC
───────────────────────────────────────────── */
(function initBursts() {
  const canvas = document.getElementById('burst-canvas');
  const ctx    = canvas.getContext('2d');
  let W, H;
  let bursts   = [];

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  document.addEventListener('click', e => {
    for (let i = 0; i < 28; i++) {
      const angle = (i / 28) * Math.PI * 2;
      const speed = rnd(2.5, 7);
      bursts.push({
        x:     e.clientX,
        y:     e.clientY,
        vx:    Math.cos(angle) * speed,
        vy:    Math.sin(angle) * speed,
        life:  1,
        color: pick(PALETTE),
        size:  rnd(2, 5),
      });
    }
  });

  function loop() {
    ctx.clearRect(0, 0, W, H);

    bursts.forEach((b, i) => {
      b.x    += b.vx;
      b.y    += b.vy;
      b.vx   *= 0.91;
      b.vy   *= 0.91;
      b.vy   += 0.12; // gravedad leve
      b.life -= 0.026;

      if (b.life <= 0) { bursts.splice(i, 1); return; }

      ctx.save();
      ctx.globalAlpha = b.life;
      ctx.fillStyle   = b.color;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.size * b.life, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    requestAnimationFrame(loop);
  }

  window.addEventListener('resize', resize);
  resize();
  loop();
})();


/* ─────────────────────────────────────────────
   4. ESTRELLAS FLOTANTES DECORATIVAS
───────────────────────────────────────────── */
(function initStars() {
  const container = document.getElementById('stars-container');
  const icons     = ['✦', '✧', '★', '·', '◆', '◇', '♦', '✶', '✸'];
  const colors    = [PLUM, AMBER, '#15846e', '#ffffff'];

  for (let i = 0; i < 35; i++) {
    const el       = document.createElement('span');
    el.className   = 'star';
    el.textContent = pick(icons);
    el.style.left  = rnd(0, 100) + 'vw';
    el.style.top   = rnd(0, 100) + 'vh';
    el.style.color = pick(colors);
    el.style.fontSize = rnd(6, 18) + 'px';
    el.style.setProperty('--dur',   rnd(4, 10) + 's');
    el.style.setProperty('--delay', rnd(-10, 0) + 's');
    container.appendChild(el);
  }
})();
