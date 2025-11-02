document.addEventListener('DOMContentLoaded', function () {
  const projects = [
    {
      title: 'Wedding Webite',
      description: 'Wedding website',
      link: 'https://www.salvatoretetiana.at',
      image: 'img/firstproject.png'
    },
    {
      title: 'Artsy Bot',
      description: 'Scraping bot in C#',
      link: 'https://github.com/Julyjujuy/ArtsyBot',
      image: 'img/artsybot.webp'
    },
    // removed old Alumni project
    {
      title: 'Bottega Marchi',
      description: 'Bottega Marchi website',
      link: 'https://bottegamarchi.com',
      image: 'img/bottegamarchi.png'
    }
  ];

  const container = document.querySelector('.card-container');
  if (container) {
    projects.forEach(project => {
      const card = document.createElement('div');
      card.className = 'group relative rounded-lg border border-zinc-800 bg-zinc-950/50 p-4 hover:border-accent/70 transition h-full flex flex-col';

      const cardHTML = `
        <div class="aspect-video rounded-md overflow-hidden bg-zinc-900">
          <img src="${project.image}" alt="${project.title}" class="w-full h-full object-cover pixelated transition duration-500 group-hover:scale-105" />
        </div>
        <div class="mt-4 flex-1">
          <h4 class="font-pixel text-2xl text-zinc-100 drop-shadow-glow"><b>${project.title}</b></h4>
          <p class="text-zinc-400 mt-1">${project.description}</p>
        </div>
        <a href="${project.link}" target="_blank" rel="noopener noreferrer" class="mt-4 inline-flex items-center justify-center w-full px-4 py-2 rounded-sm bg-accent text-black font-semibold border-2 border-accent/60 hover:bg-accent/90 hover:border-accent transition shadow-[0_0_0_2px_#000_inset,0_0_20px_0_rgba(124,92,255,.35)]">View Project</a>
      `;

      card.innerHTML = cardHTML;
      container.appendChild(card);
    });
  }

  // Background: dim starfield + pointer glow
  const canvas = document.getElementById('bg-canvas');
  if (!canvas || !canvas.getContext) return;
  const ctx = canvas.getContext('2d');

  let width = 0, height = 0;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener('resize', resize);
  resize();

  // stars
  const STAR_COUNT = 160;
  const stars = Array.from({ length: STAR_COUNT }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    vx: (Math.random() * 0.08 + 0.02) * (Math.random() < 0.5 ? -1 : 1),
    vy: (Math.random() * 0.04 + 0.01) * (Math.random() < 0.5 ? -1 : 1),
    size: Math.random() < 0.85 ? 1 : 2,
    phase: Math.random() * Math.PI * 2,
  }));

  // pointer glow particles
  const particles = [];
  const pointer = { x: width / 2, y: height / 2 };
  function spawnParticle(x, y) {
    particles.push({
      x, y,
      r: 14 + Math.random() * 8,
      alpha: 0.28,
    });
    if (particles.length > 40) particles.shift();
  }
  // seed initial
  spawnParticle(pointer.x, pointer.y);
  // periodic spawn to keep presence
  setInterval(() => spawnParticle(pointer.x, pointer.y), 320);
  // Desktop mouse
  window.addEventListener('mousemove', (e) => {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    spawnParticle(pointer.x, pointer.y);
  });
  // Pointer events (covers many devices)
  window.addEventListener('pointermove', (e) => {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    spawnParticle(pointer.x, pointer.y);
  });
  // Touch devices
  window.addEventListener('touchstart', (e) => {
    const t = e.touches[0];
    if (!t) return;
    pointer.x = t.clientX;
    pointer.y = t.clientY;
    spawnParticle(pointer.x, pointer.y);
  }, { passive: true });
  window.addEventListener('touchmove', (e) => {
    const t = e.touches[0];
    if (!t) return;
    pointer.x = t.clientX;
    pointer.y = t.clientY;
    spawnParticle(pointer.x, pointer.y);
  }, { passive: true });

  function draw() {
    // clear frame
    ctx.fillStyle = '#0b0b0f';
    ctx.fillRect(0, 0, width, height);

    // stars (slow drift + twinkle)
    for (const s of stars) {
      s.x += s.vx;
      s.y += s.vy;
      if (s.x < -2) s.x = width + 2;
      if (s.x > width + 2) s.x = -2;
      if (s.y < -2) s.y = height + 2;
      if (s.y > height + 2) s.y = -2;
      s.phase += 0.009; // slightly faster twinkle
      const a = Math.max(0.15, Math.min(0.60, 0.30 + 0.25 * Math.sin(s.phase)));
      ctx.fillStyle = `rgba(200, 210, 255, ${a})`;
      ctx.fillRect((s.x | 0), (s.y | 0), s.size, s.size);
    }

    // pointer glow
    ctx.globalCompositeOperation = 'lighter';
    for (const p of particles) {
      const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
      grad.addColorStop(0, `rgba(124, 92, 255, ${p.alpha})`);
      grad.addColorStop(0.6, `rgba(96, 165, 250, ${p.alpha * 0.7})`);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      p.r *= 0.985;
      p.alpha *= 0.985;
    }
    ctx.globalCompositeOperation = 'source-over';
    for (let i = particles.length - 1; i >= 0; i--) {
      if (particles[i].alpha < 0.03) particles.splice(i, 1);
    }

    requestAnimationFrame(draw);
  }
  draw();
});
