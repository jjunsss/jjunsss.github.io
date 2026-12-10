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
        var needles = ['', '', ''], lights = [];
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
        }
        ['#163b29', '#1f5238', '#2c6a49'].forEach(function (c, i) {
            el('path', { d: needles[i], stroke: c, 'stroke-width': 1.5, 'stroke-linecap': 'round', fill: 'none' }, garland);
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


    // ---------- A big snowy tree standing behind the page ----------
    function drawTree() {
        var rand = rng(1225);
        var t = el('svg', { class: 'xmas-tree', viewBox: '0 0 600 920', 'aria-hidden': 'true', preserveAspectRatio: 'xMidYMax meet' });
        var defs = el('defs', {}, t);
        var g1 = el('linearGradient', { id: 'xt-fir', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
        el('stop', { offset: 0, 'stop-color': '#2f7550' }, g1);
        el('stop', { offset: 1, 'stop-color': '#0f3a28' }, g1);
        var g2 = el('linearGradient', { id: 'xt-side', x1: 0, y1: 0, x2: 1, y2: 0 }, defs);
        el('stop', { offset: 0, 'stop-color': '#000', 'stop-opacity': 0 }, g2);
        el('stop', { offset: 0.55, 'stop-color': '#000', 'stop-opacity': 0 }, g2);
        el('stop', { offset: 1, 'stop-color': '#000', 'stop-opacity': 0.35 }, g2);
        var g3 = el('radialGradient', { id: 'xt-glow' }, defs);
        el('stop', { offset: 0, 'stop-color': '#ffe7a3', 'stop-opacity': 0.75 }, g3);
        el('stop', { offset: 1, 'stop-color': '#ffe7a3', 'stop-opacity': 0 }, g3);
        var g4 = el('linearGradient', { id: 'xt-gold', x1: 0, y1: 0, x2: 1, y2: 1 }, defs);
        el('stop', { offset: 0, 'stop-color': '#fff1bf' }, g4);
        el('stop', { offset: 0.5, 'stop-color': '#e6bb58' }, g4);
        el('stop', { offset: 1, 'stop-color': '#9c6f1d' }, g4);
        var sh = el('filter', { id: 'xt-shadow', x: '-10%', y: '-10%', width: '120%', height: '130%' }, defs);
        el('feDropShadow', { dx: 0, dy: 7, stdDeviation: 6, 'flood-color': '#020b07', 'flood-opacity': 0.55 }, sh);

        // trunk and snow bank
        el('rect', { x: 278, y: 800, width: 44, height: 90, fill: '#3b2416' }, t);
        el('path', { d: 'M0 920C60 872 150 868 240 884 330 900 430 866 520 874 560 878 590 890 600 900V920Z', fill: '#e9f0f4', opacity: 0.9 }, t);
        el('path', { d: 'M40 920C120 896 230 900 300 906 390 912 470 892 600 912V920Z', fill: '#ffffff' }, t);

        var tiers = 6, lights = '', snow = '', needles = ['', ''], beads = [];
        var shapes = [];
        for (var i = 0; i < tiers; i++) {
            var apex = 92 + i * 112, base = apex + 168 + i * 10, half = 64 + i * 45;
            var k = 4 + i, d = 'M300 ' + apex;
            d += ' Q' + (300 + half * 0.32) + ' ' + (apex + (base - apex) * 0.55) + ' ' + (300 + half) + ' ' + base;
            var edge = [];
            for (var s = 0; s < k; s++) {
                var xa = 300 + half - (2 * half) * s / k, xb = 300 + half - (2 * half) * (s + 1) / k;
                var droop = 16 + i * 2 + rand() * 6, tip = base - 6 + rand() * 6;
                d += ' Q' + ((xa + xb) / 2) + ' ' + (base + droop) + ' ' + xb + ' ' + (s === k - 1 ? base : tip);
                edge.push({ xa: xa, xb: xb, y: base, droop: droop });
            }
            d += ' Q' + (300 - half * 0.32) + ' ' + (apex + (base - apex) * 0.55) + ' 300 ' + apex + 'Z';
            shapes.push({ d: d, apex: apex, base: base, half: half, edge: edge });
        }
        // draw bottom tier first so upper tiers overlap it
        for (var n = tiers - 1; n >= 0; n--) {
            var sp = shapes[n];
            var g = el('g', { filter: 'url(#xt-shadow)' }, t);
            el('path', { d: sp.d, fill: 'url(#xt-fir)' }, g);
            el('path', { d: sp.d, fill: 'url(#xt-side)' }, g);
            var tn = '', tl = '';
            // needles on the drooping branch tips
            sp.edge.forEach(function (e) {
                var sx = e.xa + (e.xb - e.xa) * 0.12, ex = e.xa + (e.xb - e.xa) * 0.88;
                snow += 'M' + sx.toFixed(1) + ' ' + (e.y - 12).toFixed(1) + 'Q' + ((e.xa + e.xb) / 2).toFixed(1) + ' ' + (e.y - 12 + e.droop * 1.5).toFixed(1) + ' ' + ex.toFixed(1) + ' ' + (e.y - 12).toFixed(1);
                for (var q = 0; q <= 14; q++) {
                    var u = q / 14, x = e.xa + (e.xb - e.xa) * u, y = e.y + e.droop * 2 * u * (1 - u) * 1.9 - 2;
                    for (var r = 0; r < 3; r++) {
                        var ang = Math.PI * (0.25 + rand() * 0.5), len = 7 + rand() * 9;
                        tn += 'M' + x.toFixed(1) + ' ' + (y - 6).toFixed(1) + 'l' + (Math.cos(ang) * len * (rand() < 0.5 ? -1 : 1)).toFixed(1) + ' ' + (Math.sin(ang) * len).toFixed(1);
                    }
                }
            });
            // a few inner sprigs for texture
            for (var m = 0; m < 70 + n * 30; m++) {
                var yy = sp.apex + 30 + rand() * (sp.base - sp.apex - 30), w2 = sp.half * (yy - sp.apex) / (sp.base - sp.apex);
                var xx = 300 + (rand() * 2 - 1) * w2 * 0.92, ln = 6 + rand() * 8;
                tl += 'M' + xx.toFixed(1) + ' ' + yy.toFixed(1) + 'l' + ((rand() - 0.5) * ln).toFixed(1) + ' ' + ln.toFixed(1);
            }
            el('path', { d: tn, stroke: '#3f8c60', 'stroke-width': 2, 'stroke-linecap': 'round', fill: 'none', opacity: 0.85 }, g);
            el('path', { d: tl, stroke: '#123f2c', 'stroke-width': 1.6, 'stroke-linecap': 'round', fill: 'none', opacity: 0.7 }, g);
            // swag of lights and a gold bead strand across this tier
            var y0 = sp.apex + (sp.base - sp.apex) * 0.45, w0 = sp.half * 0.45 * 0.92;
            var y1 = sp.apex + (sp.base - sp.apex) * 0.82, w1 = sp.half * 0.82 * 0.95;
            beads.push('M' + (300 - w0) + ' ' + y0 + ' Q300 ' + (y0 + 34 + n * 3) + ' ' + (300 + w0) + ' ' + y0);
            for (var b = 0; b < 12 + n * 6; b++) {
                var fy = 0.3 + rand() * 0.62, ly = sp.apex + (sp.base - sp.apex) * fy;
                var lx = 300 + (rand() * 2 - 1) * sp.half * fy * 0.9;
                lights += lx.toFixed(1) + ',' + ly.toFixed(1) + ';';
            }
        }
        var blur = el('filter', { id: 'xt-soft' }, defs);
        el('feGaussianBlur', { stdDeviation: 1.4 }, blur);
        el('path', { d: snow, fill: 'none', stroke: '#f4f8fb', 'stroke-width': 6, 'stroke-linecap': 'round', opacity: 0.6, filter: 'url(#xt-soft)' }, t);
        beads.forEach(function (d) {
            el('path', { d: d, fill: 'none', stroke: '#8a6420', 'stroke-width': 1.2 }, t);
            el('path', { d: d, fill: 'none', stroke: 'url(#xt-gold)', 'stroke-width': 4.5, 'stroke-linecap': 'round', 'stroke-dasharray': '0.1 8' }, t);
        });
        var warm = ['#fff3cf', '#ffd77a', '#fff8e6', '#ffc85a', '#ff8a7a'];
        lights.split(';').forEach(function (p, idx) {
            if (!p) return;
            var xy = p.split(','), c = warm[(rand() * warm.length) | 0], delay = (-rand() * 3.4).toFixed(2) + 's';
            var h = el('circle', { class: 'tl', cx: xy[0], cy: xy[1], r: 7, fill: c, opacity: 0.2 }, t);
            var l = el('circle', { class: 'tl', cx: xy[0], cy: xy[1], r: 2.6, fill: c }, t);
            h.style.animationDelay = delay; l.style.animationDelay = delay;
        });
        // star on top
        var glow = el('circle', { class: 'star-glow', cx: 300, cy: 66, r: 92, fill: 'url(#xt-glow)' }, t);
        var star = '';
        for (var p = 0; p < 10; p++) {
            var rad = p % 2 ? 15 : 36, an = -Math.PI / 2 + p * Math.PI / 5;
            star += (p ? 'L' : 'M') + (300 + rad * Math.cos(an)).toFixed(1) + ' ' + (68 + rad * Math.sin(an)).toFixed(1);
        }
        el('path', { d: star + 'Z', fill: 'url(#xt-gold)', stroke: '#fff4cc', 'stroke-width': 1.2 }, t);
        document.body.insertBefore(t, document.body.firstChild);
        return t;
    }
    var treeEl = drawTree();

    // ---------- Falling snow ----------
    var canvas = document.createElement('canvas');
    canvas.className = 'xmas-snow';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.insertBefore(canvas, treeEl.nextSibling);  // snow falls in front of the tree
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
        var depth = Math.random(), big = Math.random() < 0.12;
        return {
            x: Math.random() * W, y: anywhere ? Math.random() * H : -10,
            r: big ? 4 + Math.random() * 4 : 0.8 + depth * 2.8, vy: big ? 14 + Math.random() * 10 : 18 + depth * 42,
            drift: Math.random() * Math.PI * 2, sway: 6 + Math.random() * 16, a: big ? 0.16 + Math.random() * 0.14 : 0.35 + depth * 0.55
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
