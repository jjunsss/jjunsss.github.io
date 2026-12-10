// Christmas season decorations: fairy lights, falling snow and an on/off switch.
// The <head> script decides whether html.xmas is on; this file only draws.
(function () {
    var root = document.documentElement;
    if (!window.__xmasSeason) return;

    var SVG = 'http://www.w3.org/2000/svg';
    var page = document.querySelector('.page');

    // ---------- Fairy lights draped across the top of the page ----------
    var garland = document.createElementNS(SVG, 'svg');
    garland.setAttribute('class', 'xmas-garland');
    garland.setAttribute('aria-hidden', 'true');
    if (page) page.insertBefore(garland, page.firstChild);

    var COLORS = ['#ffd36b', '#ff5a62', '#fff3d6', '#ffb03b', '#7be3a4', '#ffe9a8'];
    var BAUBLES = [['#ff6b72', '#8c0f1f'], ['#ffe7a3', '#a07418'], ['#f4f1ea', '#8d8a84'], ['#5fd394', '#0d5a32']];
    function el(name, attrs, parent) {
        var e = document.createElementNS(SVG, name);
        for (var k in attrs) e.setAttribute(k, attrs[k]);
        if (parent) parent.appendChild(e);
        return e;
    }
    // Same random layout on every redraw, so resizing does not reshuffle the lights.
    function rng(seed) { return function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }
    function drawGarland() {
        var w = garland.clientWidth, h = garland.clientHeight;
        if (!w || !h) return;
        while (garland.firstChild) garland.removeChild(garland.firstChild);
        var rand = rng(20261225);
        var small = w < 600, top = small ? 4 : 6, sag = h * 0.42;
        var swags = Math.max(2, Math.round(w / (small ? 150 : 240))), seg = w / swags;
        var defs = el('defs', {}, garland);
        BAUBLES.forEach(function (c, i) {
            var g = el('radialGradient', { id: 'xb' + i, cx: '38%', cy: '34%', r: '70%' }, defs);
            el('stop', { offset: '0', 'stop-color': c[0] }, g);
            el('stop', { offset: '1', 'stop-color': c[1] }, g);
        });
        var needles = ['', '', ''], lights = [], hangs = [];
        function pt(x0, t) {
            var u = 1 - t;
            return { x: x0 + seg * t, y: top + 2 * u * t * sag * 2 };
        }
        for (var s = 0; s < swags; s++) {
            var x0 = s * seg;
            var steps = Math.round(seg / 2.6);
            for (var i = 0; i <= steps; i++) {
                var q = pt(x0, i / steps), thick = 0.55 + 0.45 * Math.sin(Math.PI * i / steps);
                for (var k = 0; k < 4; k++) {
                    var a = rand() * Math.PI * 2, len = (5 + rand() * 7) * thick;
                    var x2 = q.x + Math.cos(a) * len, y2 = q.y + Math.sin(a) * len * 0.8;
                    needles[(rand() * 3) | 0] += 'M' + q.x.toFixed(1) + ' ' + q.y.toFixed(1) + 'L' + x2.toFixed(1) + ' ' + y2.toFixed(1);
                }
            }
            var n = Math.max(4, Math.round(seg / 26));
            for (var j = 1; j < n; j++) {
                var lp = pt(x0, j / n);
                lights.push({ x: lp.x + (rand() - 0.5) * 8, y: lp.y + (rand() - 0.3) * 8 });
            }
            [0.3, 0.5, 0.72].forEach(function (t, m) {
                if (small && m === 1) return;
                var hp = pt(x0, t + (rand() - 0.5) * 0.08);
                hangs.push({ x: hp.x, y: hp.y + 3, len: 6 + rand() * 12, c: (s * 3 + m) % BAUBLES.length });
            });
        }
        ['#163b29', '#1f5238', '#2c6a49'].forEach(function (c, i) {
            el('path', { d: needles[i], stroke: c, 'stroke-width': 1.5, 'stroke-linecap': 'round', fill: 'none' }, garland);
        });
        hangs.forEach(function (b, i) {
            var at = el('g', { transform: 'translate(' + b.x.toFixed(1) + ' ' + b.y.toFixed(1) + ')' }, garland);
            var g = el('g', { class: 'hang' }, at);
            g.style.animationDelay = (-rand() * 4).toFixed(2) + 's';
            el('line', { x1: 0, y1: 0, x2: 0, y2: b.len, stroke: '#d9ae55', 'stroke-width': 0.8 }, g);
            el('rect', { x: -2.5, y: b.len, width: 5, height: 3.5, rx: 1, fill: '#e8c46e' }, g);
            el('circle', { cy: b.len + 3.5 + 7, r: 7.5, fill: 'url(#xb' + b.c + ')' }, g);
            el('circle', { cx: -2.6, cy: b.len + 3.5 + 4.6, r: 1.6, fill: '#fff', opacity: 0.85 }, g);
        });
        lights.forEach(function (b) {
            var c = COLORS[(rand() * COLORS.length) | 0], delay = (-rand() * 3.2).toFixed(2) + 's';
            var halo = el('circle', { class: 'halo', cx: b.x.toFixed(1), cy: b.y.toFixed(1), r: 6.5, fill: c, opacity: 0.28 }, garland);
            var bulb = el('circle', { class: 'bulb', cx: b.x.toFixed(1), cy: b.y.toFixed(1), r: 2.4, fill: c }, garland);
            halo.style.animationDelay = delay; bulb.style.animationDelay = delay;
        });
        for (var s2 = 0; s2 <= swags; s2++) {
            var bx = Math.min(w - 10, Math.max(10, s2 * seg));
            var bow = el('g', { transform: 'translate(' + bx.toFixed(1) + ' ' + (top + 2) + ')' }, garland);
            el('path', { d: 'M0 0C-4-7-13-8-12-1-11 4-4 3 0 0ZM0 0C4-7 13-8 12-1 11 4 4 3 0 0Z', fill: '#c8303e', stroke: '#8f1622', 'stroke-width': 0.8 }, bow);
            el('path', { d: 'M0 0-6 13-3 12-1 15 0 1ZM0 0 6 13 3 12 1 15 0 1Z', fill: '#b22533' }, bow);
            el('circle', { r: 2.6, fill: '#e03c4a' }, bow);
        }
    }

    // ---------- Falling snow ----------
    var canvas = document.createElement('canvas');
    canvas.className = 'xmas-snow';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.insertBefore(canvas, document.body.firstChild);
    var ctx = canvas.getContext('2d');
    var flakes = [], W = 0, H = 0, raf = 0, last = 0;

    function sizeSnow() {
        var dpr = Math.min(window.devicePixelRatio || 1, 2);
        W = window.innerWidth; H = window.innerHeight;
        canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        var want = Math.min(160, Math.round(W * H / 9000));
        while (flakes.length < want) flakes.push(newFlake(true));
        flakes.length = want;
    }
    function newFlake(anywhere) {
        var depth = Math.random();
        return {
            x: Math.random() * W, y: anywhere ? Math.random() * H : -10,
            r: 0.8 + depth * 2.8, vy: 18 + depth * 42, drift: Math.random() * Math.PI * 2,
            sway: 6 + Math.random() * 16, a: 0.35 + depth * 0.55
        };
    }
    function frame(now) {
        var dt = Math.min(0.05, (now - (last || now)) / 1000); last = now;
        ctx.clearRect(0, 0, W, H);
        for (var i = 0; i < flakes.length; i++) {
            var f = flakes[i];
            f.y += f.vy * dt; f.drift += dt * 0.8;
            var x = f.x + Math.sin(f.drift) * f.sway;
            if (f.y > H + 8) { flakes[i] = newFlake(false); continue; }
            ctx.globalAlpha = f.a;
            ctx.beginPath(); ctx.arc(x, f.y, f.r, 0, Math.PI * 2); ctx.fillStyle = '#fffaf0'; ctx.fill();
        }
        ctx.globalAlpha = 1;
        raf = requestAnimationFrame(frame);
    }
    function start() {
        if (raf || !root.classList.contains('xmas') || document.hidden) return;
        sizeSnow(); drawGarland(); last = 0; raf = requestAnimationFrame(frame);
    }
    function stop() { if (raf) cancelAnimationFrame(raf); raf = 0; ctx.clearRect(0, 0, W, H); }

    var resizeTimer = 0;
    window.addEventListener('resize', function () {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(function () { if (raf) { sizeSnow(); drawGarland(); } }, 150);
    });
    document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else start(); });

    // ---------- On/off switch ----------
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'xmas-toggle';
    btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7M9.5 3.5 12 6l2.5-2.5M9.5 20.5 12 18l2.5 2.5M3.6 10.4 6.8 9.6 6 6.4M18 17.6l-.8-3.2 3.2-.8M3.6 13.6l3.2.8-.8 3.2M18 6.4l-.8 3.2 3.2.8"/></svg>';
    function sync() {
        var on = root.classList.contains('xmas');
        btn.setAttribute('aria-pressed', on ? 'true' : 'false');
        btn.setAttribute('aria-label', on ? 'Turn off Christmas decorations' : 'Turn on Christmas decorations');
        btn.title = on ? 'Decorations off' : 'Decorations on';
    }
    btn.addEventListener('click', function () {
        var on = !root.classList.contains('xmas');
        root.classList.toggle('xmas', on);
        try { localStorage.setItem('xmas', on ? 'on' : 'off'); } catch (e) {}
        if (on) start(); else stop();
        sync();
    });
    document.body.appendChild(btn);
    sync();
    start();
})();
