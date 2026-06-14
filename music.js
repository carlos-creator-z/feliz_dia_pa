/* ─────────────────────────────────────────────
   MÚSICA DE FONDO
   - Autoplay al primer clic/toque (política del navegador)
   - Botón flotante para pausar / reanudar
───────────────────────────────────────────── */
(function initMusic() {
  const audio   = document.getElementById('bg-music');
  const btn     = document.getElementById('music-btn');
  const icon    = document.getElementById('music-icon');
  let started   = false;
  let playing   = false;

  audio.volume = 0.55;

  /* ── Función play con fade in ── */
  function playMusic() {
    audio.volume = 0;
    audio.play().then(() => {
      playing = true;
      btn.classList.remove('paused');
      icon.textContent = '♪';
      fadeIn();
    }).catch(() => {
      // El navegador bloqueó el autoplay — no pasa nada,
      // el botón manual sigue funcionando
    });
  }

  function fadeIn() {
    let vol = 0;
    const step = setInterval(() => {
      vol = Math.min(vol + 0.03, 0.55);
      audio.volume = vol;
      if (vol >= 0.55) clearInterval(step);
    }, 80);
  }

  function fadeOut(cb) {
    let vol = audio.volume;
    const step = setInterval(() => {
      vol = Math.max(vol - 0.04, 0);
      audio.volume = vol;
      if (vol <= 0) { clearInterval(step); if (cb) cb(); }
    }, 60);
  }

  /* ── Intento de autoplay silencioso al cargar ── */
  window.addEventListener('load', () => {
    setTimeout(() => {
      if (!started) {
        playMusic();
        started = true;
      }
    }, 800);
  });

  /* ── Primer clic en cualquier lugar activa la música ── */
  function onFirstInteraction() {
    if (!started) {
      playMusic();
      started = true;
    }
    document.removeEventListener('click',      onFirstInteraction);
    document.removeEventListener('touchstart', onFirstInteraction);
    document.removeEventListener('keydown',    onFirstInteraction);
  }

  document.addEventListener('click',      onFirstInteraction, { once: true });
  document.addEventListener('touchstart', onFirstInteraction, { once: true });
  document.addEventListener('keydown',    onFirstInteraction, { once: true });

  /* ── Botón flotante: toggle play / pause ── */
  btn.addEventListener('click', e => {
    e.stopPropagation(); // No dispara la explosión de partículas

    if (!started) {
      playMusic();
      started = true;
      return;
    }

    if (playing) {
      fadeOut(() => { audio.pause(); });
      playing = false;
      btn.classList.add('paused');
      icon.textContent = '▶';
    } else {
      audio.play();
      playing = true;
      btn.classList.remove('paused');
      icon.textContent = '♪';
      fadeIn();
    }
  });

  /* ── Tooltip simple ── */
  btn.title = 'Música';
})();
