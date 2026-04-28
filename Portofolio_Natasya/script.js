/* ==========================================
   🌌 COSMIC LIVE WALLPAPER + INTERAKTIF
   ========================================== */
(function() {
    const canvas = document.getElementById('cosmic-bg');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let width, height;
    let mouse = { x: window.innerWidth / 2, y: window.innerHeight / 2 };

    function resize() {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
    }
    window.addEventListener('resize', resize);
    resize();
    window.addEventListener('mousemove', (e) => { mouse.x = e.clientX; mouse.y = e.clientY; });

    const stars = [], orbs = [], polygons = [];
    const shootingStars = [];

    function initCosmic() {
        for (let i = 0; i < 140; i++) stars.push({
            x: Math.random() * width, y: Math.random() * height,
            r: Math.random() * 1.4 + 0.3, a: Math.random(), da: Math.random() * 0.012 - 0.006,
            vx: (Math.random() - 0.5) * 0.25, vy: (Math.random() - 0.5) * 0.25
        });
        const orbColors = ['#7c3aed', '#3b82f6', '#d946ef', '#06b6d4', '#ec4899'];
        for (let i = 0; i < 8; i++) orbs.push({
            x: Math.random() * width, y: Math.random() * height,
            r: Math.random() * 150 + 80,
            color: orbColors[Math.floor(Math.random() * orbColors.length)],
            a: Math.random() * 0.1 + 0.04,
            vx: (Math.random() - 0.5) * 0.5, vy: (Math.random() - 0.5) * 0.5
        });
        for (let i = 0; i < 6; i++) polygons.push({
            x: Math.random() * width, y: Math.random() * height,
            size: Math.random() * 30 + 20, sides: Math.floor(Math.random() * 3) + 3,
            rot: Math.random() * Math.PI * 2, rotSpeed: (Math.random() - 0.5) * 0.007,
            a: Math.random() * 0.12 + 0.05,
            vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.35
        });
    }

    function createShootingStar() {
        shootingStars.push({
            x: Math.random() * width, y: Math.random() * height * 0.6,
            length: Math.random() * 90 + 50, speed: Math.random() * 4 + 3, angle: Math.PI / 3.5,
            life: 1, decay: Math.random() * 0.015 + 0.01
        });
    }
    setInterval(createShootingStar, 1800);

    function drawCosmic() {
        ctx.clearRect(0, 0, width, height);
        // Cosmic Gradient
        const grd = ctx.createRadialGradient(width * 0.3, height * 0.4, 0, width, height, width);
        grd.addColorStop(0, '#15072e'); grd.addColorStop(0.5, '#0a041c'); grd.addColorStop(1, '#05020f');
        ctx.fillStyle = grd; ctx.fillRect(0, 0, width, height);

        // Orbs (Nebula)
        ctx.globalCompositeOperation = 'screen';
        orbs.forEach(o => {
            const dx = (mouse.x - o.x) * 0.007, dy = (mouse.y - o.y) * 0.007;
            o.x += o.vx + dx; o.y += o.vy + dy;
            if (o.x < -o.r) o.x = width + o.r; if (o.x > width + o.r) o.x = -o.r;
            if (o.y < -o.r) o.y = height + o.r; if (o.y > height + o.r) o.y = -o.r;
            const g = ctx.createRadialGradient(o.x, o.y, 0, o.x, o.y, o.r);
            g.addColorStop(0, o.color); g.addColorStop(1, 'transparent');
            ctx.fillStyle = g; ctx.globalAlpha = o.a;
            ctx.beginPath(); ctx.arc(o.x, o.y, o.r, 0, Math.PI * 2); ctx.fill();
        });

        // Stars & Constellation Lines
        ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
        ctx.strokeStyle = 'rgba(206, 147, 216, 0.15)'; ctx.lineWidth = 0.6;
        for (let i = 0; i < stars.length; i++) {
            const s = stars[i];
            s.x += s.vx + (mouse.x - s.x) * 0.002;
            s.y += s.vy + (mouse.y - s.y) * 0.002;
            if (s.x < 0) s.x = width; if (s.x > width) s.x = 0;
            if (s.y < 0) s.y = height; if (s.y > height) s.y = 0;
            s.a += s.da; if (s.a > 0.95 || s.a < 0.15) s.da *= -1;
            ctx.fillStyle = `rgba(255,255,255,${s.a})`;
            ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();

            // Constellation (optimasi jarak)
            for (let j = i + 1; j < stars.length; j++) {
                const dx = s.x - stars[j].x, dy = s.y - stars[j].y;
                const dist = dx*dx + dy*dy;
                if (dist < 9000) { // ~95px
                    ctx.globalAlpha = (1 - dist / 9000) * 0.2;
                    ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(stars[j].x, stars[j].y); ctx.stroke();
                }
            }
            ctx.globalAlpha = 1;
        }

        // Polygons
        ctx.globalCompositeOperation = 'lighter';
        polygons.forEach(p => {
            p.x += p.vx + (mouse.x - p.x) * 0.005;
            p.y += p.vy + (mouse.y - p.y) * 0.005;
            p.rot += p.rotSpeed;
            if (p.x < -50) p.x = width + 50; if (p.x > width + 50) p.x = -50;
            if (p.y < -50) p.y = height + 50; if (p.y > height + 50) p.y = -50;
            ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
            ctx.globalAlpha = p.a; ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1;
            ctx.beginPath();
            for (let i = 0; i < p.sides; i++) {
                const angle = (Math.PI * 2 * i) / p.sides;
                i === 0 ? ctx.moveTo(Math.cos(angle) * p.size, Math.sin(angle) * p.size) : ctx.lineTo(Math.cos(angle) * p.size, Math.sin(angle) * p.size);
            }
            ctx.closePath(); ctx.stroke(); ctx.restore();
        });

        // Shooting Stars
        ctx.globalCompositeOperation = 'screen';
        for (let i = shootingStars.length - 1; i >= 0; i--) {
            const s = shootingStars[i];
            s.x += Math.cos(s.angle) * s.speed; s.y += Math.sin(s.angle) * s.speed;
            s.life -= s.decay;
            if (s.life <= 0) { shootingStars.splice(i, 1); continue; }
            ctx.globalAlpha = s.life * 0.7; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.2; // ✅ SUDAH DIPERBAIKI
            ctx.beginPath(); ctx.moveTo(s.x, s.y);
            ctx.lineTo(s.x - Math.cos(s.angle) * s.length, s.y - Math.sin(s.angle) * s.length); ctx.stroke();
        }

        ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
        requestAnimationFrame(drawCosmic);
    }
    initCosmic(); drawCosmic();
})();

/* ==========================================
   📱 INTERAKSI PORTOFOLIO (TYPING, MODAL, SCROLL, DLL)
   ========================================== */
document.addEventListener('DOMContentLoaded', () => {
    // 1. Typing Effect
    const typingEl = document.getElementById('typing-text');
    const phrases = ['👋 Halo, Saya', '✨ Selamat Datang di Portfolio', '🚀 Mari Berkarya Bersama'];
    let pIdx = 0, cIdx = 0, isDel = false;
    function type() {
        const cur = phrases[pIdx];
        typingEl.textContent = isDel ? cur.substring(0, cIdx--) : cur.substring(0, cIdx++);
        let speed = isDel ? 40 : 90;
        if (!isDel && cIdx === cur.length + 1) { speed = 2200; isDel = true; }
        else if (isDel && cIdx < 1) { isDel = false; pIdx = (pIdx + 1) % phrases.length; speed = 400; }
        setTimeout(type, speed);
    }
    setTimeout(type, 600);

    // 2. Modal Logic
    const modal = document.getElementById('skillModal');
    const mIcon = document.getElementById('modalIcon');
    const mTitle = document.getElementById('modalTitle');
    const mDesc = document.getElementById('modalDesc');
    const mList = document.getElementById('modalList');

    document.querySelectorAll('.skill-card').forEach(card => {
        card.addEventListener('click', () => {
            mIcon.textContent = card.querySelector('.skill-icon').textContent;
            mTitle.textContent = card.dataset.modalTitle;
            mDesc.textContent = card.dataset.modalDesc;
            mList.innerHTML = card.dataset.modalList.split('|').map(i => `<li>${i.trim()}</li>`).join('');
            modal.classList.add('active');
            document.body.style.overflow = 'hidden';
        });
    });

    const closeModal = () => { modal.classList.remove('active'); document.body.style.overflow = ''; };
    modal.querySelector('.modal-close').addEventListener('click', closeModal);
    modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

    // 3. Navbar & Scroll
    const nav = document.getElementById('navbar');
    const toggle = document.getElementById('navToggle');
    const links = document.getElementById('navLinks');
    toggle?.addEventListener('click', () => { links.classList.toggle('active'); toggle.classList.toggle('active'); });
    links.querySelectorAll('.nav-link').forEach(l => l.addEventListener('click', () => { links.classList.remove('active'); toggle.classList.remove('active'); }));

    window.addEventListener('scroll', () => {
        nav.classList.toggle('scrolled', window.scrollY > 60);
        let cur = '';
        document.querySelectorAll('section').forEach(s => {
            if (window.scrollY >= s.offsetTop - 120) cur = s.id;
        });
        document.querySelectorAll('.nav-link').forEach(l => {
            l.classList.toggle('active', l.getAttribute('href') === `#${cur}`);
        });
    });

    // 4. Scroll Animations (Intersection Observer)
    const obs = new IntersectionObserver(entries => {
        entries.forEach(e => {
            if (e.isIntersecting) {
                setTimeout(() => e.target.classList.add('visible'), e.target.dataset.delay || 0);
                obs.unobserve(e.target);
            }
        });
    }, { threshold: 0.15, rootMargin: '0px 0px -50px 0px' });
    document.querySelectorAll('.fade-up, .fade-in').forEach(el => obs.observe(el));

    // Skill Bar Animation
    const skillObs = new IntersectionObserver(entries => {
        entries.forEach(e => {
            if (e.isIntersecting) {
                const bar = e.target.querySelector('.skill-progress');
                if (bar) bar.style.width = bar.dataset.width;
                skillObs.unobserve(e.target);
            }
        });
    }, { threshold: 0.5 });
    document.querySelectorAll('.skill-card').forEach(c => skillObs.observe(c));

    // Smooth Scroll
    document.querySelectorAll('a[href^="#"]').forEach(a => {
        a.addEventListener('click', e => {
            e.preventDefault();
            const t = document.querySelector(a.getAttribute('href'));
            if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
    });
}); 