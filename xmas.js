// Christmas season decorations: garland, a painted tree, falling and piling snow, a reindeer, and an on/off switch.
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


    // ---------- Background layers, back to front: tree, its lights, snow on the ground, reindeer, falling snow ----------
    function layer(tag, cls) {
        var e = document.createElement(tag);
        e.className = cls;
        e.setAttribute('aria-hidden', 'true');
        return e;
    }
    var tree = layer('canvas', 'xmas-tree');
    var glow = layer('canvas', 'xmas-tree xmas-tree-lights');
    var pileCv = layer('canvas', 'xmas-pile');
    var deer = layer('div', 'xmas-deer');
    var canvas = layer('canvas', 'xmas-snow');
    deer.innerHTML =
        '<svg viewBox="0 -32 205 196">' +
        '<defs><linearGradient id="dr-coat" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5f4430"/><stop offset=".6" stop-color="#7a5a40"/><stop offset="1" stop-color="#b59c7e"/></linearGradient></defs>' +
        '<ellipse cx="106" cy="159" rx="58" ry="4" fill="#0a1a12" opacity=".28"/>' +
        '<g class="leg"><path d="M131 96h10l-1 22c0 6 2 14 3 22l1 14h-6l-3-14c-2-10-3-18-3-24z" fill="#47301f"/><path d="M136 152h8l1 5h-10z" fill="#21160f"/></g>' +
        '<g class="leg b"><path d="M72 92l16 2c0 12-2 22-6 30l2 16 1 14h-6l-3-14c-2-10-2-18-2-24z" fill="#47301f"/><path d="M78 152h8l1 5h-10z" fill="#21160f"/></g>' +
        '<g class="bob">' +
        '<path d="M52 88c-2-16 14-26 40-26s48 2 60 10c10 7 10 24 0 32-12 8-48 10-74 8-16-2-24-10-26-24z" fill="url(#dr-coat)"/>' +
        '<ellipse cx="50" cy="82" rx="6" ry="5" fill="#e9dcc4"/>' +
        '<g class="head">' +
        '<path d="M140 72c6-12 12-24 20-34l10 4c-4 12-8 26-12 38z" fill="#6a4c35"/>' +
        '<path d="M152 52c-2 12 0 26 6 36l4-8c-2-10-2-20 0-32z" fill="#dccdb1"/>' +
        '<path d="M156 34c4-8 14-12 22-8l14 10c4 3 3 8-2 9l-12 1c-6 2-12 2-16 0-5-3-8-7-6-12z" fill="#6f5039"/>' +
        '<ellipse cx="191" cy="40" rx="3.2" ry="2.6" fill="#2a1c14"/>' +
        '<circle cx="172" cy="32" r="1.7" fill="#140d08"/>' +
        '<path d="M162 30c-4-6-6-10-4-12 4 2 7 7 7 12z" fill="#57402c"/>' +
        '<g fill="none" stroke-linecap="round" stroke-width="3.2">' +
        '<path stroke="#a48c68" d="M168 24c2-12 6-22 4-34-1-6-4-10-8-14M172 0c6-4 10-10 12-16M170-10c4-4 6-10 6-16"/>' +
        '<path stroke="#cdb48b" d="M164 24c-4-12-6-22-14-32-4-6-10-10-16-12M158 4c4-6 8-12 10-20M152-4c-2-6 0-12 4-18M162 18c6-4 10-8 10-14"/>' +
        '</g></g>' +
        '</g>' +
        '<g class="leg b"><path d="M139 96h10l-1 22c0 6 2 14 3 22l1 14h-6l-3-14c-2-10-3-18-3-24z" fill="#6a4c35"/><path d="M144 152h8l1 5h-10z" fill="#2a1c14"/></g>' +
        '<g class="leg"><path d="M62 92l16 2c0 12-2 22-6 30l2 16 1 14h-6l-3-14c-2-10-2-18-2-24z" fill="#6a4c35"/><path d="M68 152h8l1 5h-10z" fill="#2a1c14"/></g>' +
        '</svg>';
    var frag = document.createDocumentFragment();
    [tree, glow, pileCv, deer, canvas].forEach(function (e) { frag.appendChild(e); });
    document.body.insertBefore(frag, document.body.firstChild);

    // Glow sprites for lights, painted once
    function sprite(rgb, core) {
        var s = document.createElement('canvas'); s.width = s.height = 64;
        var g = s.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
        var c = rgb.join(',');
        r.addColorStop(0, 'rgba(255,255,255,1)');
        r.addColorStop(core, 'rgba(' + c + ',1)');
        r.addColorStop(core * 2.6, 'rgba(' + c + ',0.32)');
        r.addColorStop(1, 'rgba(' + c + ',0)');
        g.fillStyle = r; g.fillRect(0, 0, 64, 64);
        return s;
    }
    var WARM = [[255, 238, 205], [255, 214, 140], [255, 244, 222], [255, 190, 105], [255, 150, 120]];
    var sprites = WARM.map(function (c) { return sprite(c, 0.12); });
    var starSprite = sprite([255, 226, 150], 0.08);
    var bead = (function () {
        var s = document.createElement('canvas'); s.width = s.height = 16;
        var g = s.getContext('2d'), r = g.createRadialGradient(6, 5, 0, 8, 8, 8);
        r.addColorStop(0, '#fff8dc'); r.addColorStop(0.35, '#ebc062'); r.addColorStop(0.8, '#94681c'); r.addColorStop(1, 'rgba(90,60,10,0)');
        g.fillStyle = r; g.beginPath(); g.arc(8, 8, 8, 0, Math.PI * 2); g.fill();
        return s;
    })();

    // ---------- Paint the tree: thousands of needles on drooping branches, back to front ----------
    var treeLights = [], treeSize = '';
    function paintTree() {
        var box = tree.getBoundingClientRect();
        var dpr = Math.min(window.devicePixelRatio || 1, 2);
        var pw = Math.round(box.width * dpr), ph = Math.round(box.height * dpr);
        if (!pw || !ph || treeSize === pw + 'x' + ph) return;
        treeSize = pw + 'x' + ph;
        tree.width = glow.width = pw; tree.height = glow.height = ph;
        var c = tree.getContext('2d'), S = ph / 920;
        c.setTransform(S, 0, 0, S, 0, 0);
        var rand = rng(1225), TOP = 98, BASE = 846, MAXH = 282;
        function half(y) { return MAXH * Math.pow(Math.max(0, (y - TOP) / (BASE - TOP)), 0.9); }

        var core = c.createLinearGradient(0, TOP, 0, BASE);
        core.addColorStop(0, '#0e3022'); core.addColorStop(1, '#061710');
        c.fillStyle = core; c.beginPath(); c.moveTo(300, TOP + 12);
        for (var yy = TOP + 12; yy <= BASE; yy += 8) c.lineTo(300 + half(yy) * 0.76, yy);
        for (yy = BASE; yy >= TOP + 12; yy -= 8) c.lineTo(300 - half(yy) * 0.76, yy);
        c.fill();
        c.fillStyle = '#2a1a10'; c.fillRect(291, BASE - 30, 18, 80);

        var br = [];
        for (var y = TOP + 12; y < BASE - 4; y += 6.5 + (y - TOP) * 0.006) {
            var h = half(y), n = 4 + Math.round(h / 30);
            for (var k = 0; k < n; k++) {
                var phi = rand() * Math.PI * 2;
                br.push({ y: y + (rand() - 0.5) * 4, dx: Math.cos(phi), z: Math.sin(phi), L: h * (0.72 + rand() * 0.34) + 8, snow: rand() < 0.55, light: rand() });
            }
        }
        br.sort(function (a, b) { return a.z - b.z; });
        var PAL = 14, palette = [];
        for (var q = 0; q < PAL; q++) {
            var f = q / (PAL - 1);
            palette.push('rgb(' + Math.round(8 + f * 92) + ',' + Math.round(30 + f * 136) + ',' + Math.round(20 + f * 86) + ')');
        }
        var SL = 8, per = Math.ceil(br.length / SL);
        treeLights = [];
        for (var si = 0; si < SL; si++) {
            var slice = br.slice(si * per, (si + 1) * per);
            var buckets = [], twigs = new Path2D(), snow = new Path2D(), backLights = [];
            for (q = 0; q < PAL; q++) buckets.push(new Path2D());
            slice.forEach(function (b) {
                var zf = (b.z + 1) / 2;
                var droop = b.L * (0.14 + 0.24 * (1 - Math.abs(b.dx)) * zf) + 6;
                var x0 = 300, y0 = b.y, x2 = 300 + b.L * b.dx, y2 = b.y + droop;
                var x1 = 300 + b.L * b.dx * 0.55, y1 = b.y + droop * 0.12;
                twigs.moveTo(x0, y0); twigs.quadraticCurveTo(x1, y1, x2, y2);
                var steps = Math.max(6, Math.round(b.L / 3));
                for (var i = 2; i <= steps; i++) {
                    var t = i / steps, u = 1 - t;
                    var px = u * u * x0 + 2 * u * t * x1 + t * t * x2, py = u * u * y0 + 2 * u * t * y1 + t * t * y2;
                    var tx = 2 * u * (x1 - x0) + 2 * t * (x2 - x1), ty = 2 * u * (y1 - y0) + 2 * t * (y2 - y1), tl = Math.hypot(tx, ty) || 1;
                    tx /= tl; ty /= tl;
                    for (var sd = -1; sd <= 1; sd += 2) {
                        for (var m = 0; m < 2; m++) {
                            var ax = tx * 0.55 - ty * sd * 0.85, ay = ty * 0.55 + tx * sd * 0.85 + 0.3;
                            var al = Math.hypot(ax, ay) || 1; ax /= al; ay /= al;
                            var len = (5 + rand() * 5.5) * (1 - 0.3 * t);
                            var bright = 0.1 + 0.55 * zf + 0.24 * t + (ay < 0 ? 0.1 : -0.04) + (rand() - 0.5) * 0.2;
                            var bi = Math.max(0, Math.min(PAL - 1, Math.round(bright * (PAL - 1))));
                            var ox = px + (rand() - 0.5) * 2.4, oy = py + (rand() - 0.5) * 2.4;
                            buckets[bi].moveTo(ox, oy); buckets[bi].lineTo(ox + ax * len, oy + ay * len);
                        }
                    }
                    if (b.snow && b.z > -0.4 && t > 0.45 && t < 0.97 && rand() < 0.55) {
                        // clumps of snow resting on the upper side of the branch
                        var sx = px + (rand() - 0.5) * 3, sy = py - 3 - rand() * 1.5, sr = 1.4 + rand() * 1.9 * (1 - t * 0.4);
                        snow.moveTo(sx + sr * 1.5, sy); snow.ellipse(sx, sy, sr * 1.5, sr, 0, 0, Math.PI * 2);
                    }
                }
                if (b.light < 0.62) {
                    var lt = 0.5 + b.light * 0.7, lu = 1 - lt;
                    var lx = lu * lu * x0 + 2 * lu * lt * x1 + lt * lt * x2, ly = lu * lu * y0 + 2 * lu * lt * y1 + lt * lt * y2 + 2;
                    var L = { x: lx, y: ly, c: (rand() * sprites.length) | 0, r: 8 + rand() * 5, ph: rand() * 6.28, sp: 0.6 + rand() * 1.6, steady: rand() < 0.55 };
                    if (b.z < -0.1) backLights.push(L); else treeLights.push(L);
                }
            });
            c.lineCap = 'round';
            c.strokeStyle = 'rgba(36,26,16,0.85)'; c.lineWidth = 1.5; c.stroke(twigs);
            c.lineWidth = 1.2;
            for (q = 0; q < PAL; q++) { c.strokeStyle = palette[q]; c.stroke(buckets[q]); }
            c.save();
            c.shadowColor = 'rgba(255,255,255,0.55)'; c.shadowBlur = 3 * S;
            c.fillStyle = 'rgba(242,247,250,0.95)'; c.fill(snow);
            c.restore();
            if (backLights.length) {
                c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.5;
                backLights.forEach(function (l) { c.drawImage(sprites[l.c], l.x - l.r, l.y - l.r, l.r * 2, l.r * 2); });
                c.restore();
            }
            if (si === SL - 3) {
                // gold bead strands, partly tucked behind the front-most branches
                [0.27, 0.45, 0.63, 0.82].forEach(function (lv, j) {
                    var ly0 = TOP + (BASE - TOP) * lv, hw = half(ly0) * 0.9, tilt = j % 2 ? 16 : -16;
                    for (var xx = -hw; xx <= hw; xx += 5.2) {
                        var xn = xx / hw, by = ly0 + 26 * (1 - xn * xn) + tilt * xn;
                        c.drawImage(bead, 300 + xx - 2.6, by - 2.6, 5.2, 5.2);
                    }
                });
            }
        }
        // star
        c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.55;
        c.drawImage(starSprite, 300 - 70, 80 - 70, 140, 140);
        c.strokeStyle = 'rgba(255,230,160,0.35)'; c.lineWidth = 1.2;
        for (var r = 0; r < 8; r++) {
            var an = r * Math.PI / 4 + Math.PI / 8, rl = r % 2 ? 50 : 78;
            c.beginPath(); c.moveTo(300 + Math.cos(an) * 26, 80 + Math.sin(an) * 26); c.lineTo(300 + Math.cos(an) * rl, 80 + Math.sin(an) * rl); c.stroke();
        }
        c.restore();
        var sg = c.createLinearGradient(272, 52, 328, 108);
        sg.addColorStop(0, '#fff3c4'); sg.addColorStop(0.45, '#e8bd5b'); sg.addColorStop(1, '#8f6418');
        c.beginPath();
        for (var p = 0; p < 10; p++) {
            var rad = p % 2 ? 12.5 : 31, a2 = -Math.PI / 2 + p * Math.PI / 5;
            c[p ? 'lineTo' : 'moveTo'](300 + rad * Math.cos(a2), 82 + rad * Math.sin(a2));
        }
        c.closePath(); c.fillStyle = sg; c.fill(); c.strokeStyle = '#fff1c2'; c.lineWidth = 1; c.stroke();
    }
    function drawLights(now) {
        if (!glow.width) return;
        var g = glow.getContext('2d'), S = glow.height / 920;
        g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, glow.width, glow.height);
        g.setTransform(S, 0, 0, S, 0, 0); g.globalCompositeOperation = 'lighter';
        var s = now / 1000;
        for (var i = 0; i < treeLights.length; i++) {
            var l = treeLights[i];
            g.globalAlpha = l.steady ? 0.9 : 0.5 + 0.5 * Math.max(0, Math.sin(s * l.sp + l.ph));
            g.drawImage(sprites[l.c], l.x - l.r, l.y - l.r, l.r * 2, l.r * 2);
        }
        g.globalAlpha = 0.45 + 0.2 * Math.sin(s * 0.9);
        g.drawImage(starSprite, 300 - 95, 82 - 95, 190, 190);
        g.globalAlpha = 1;
    }

    // ---------- Falling snow that piles up at the bottom the longer you stay ----------
    var ctx = canvas.getContext('2d'), pctx = pileCv.getContext('2d');
    var flakes = [], W = 0, H = 0, raf = 0, last = 0, lastLights = 0;
    var readBox = null, BIN = 3, pile = [], pileCap = 120, PH = 160, VH = window.innerHeight, pileDirty = true, lastSmooth = 0;
    function pileAt(x) { var i = Math.max(0, Math.min(pile.length - 1, Math.round(x / BIN))); return pile[i] || 0; }
    function sizeSnow() {
        var dpr = Math.min(window.devicePixelRatio || 1, 2);
        var oldW = W, old = pile.slice();
        // The snow canvas spans the largest viewport (100lvh) and the pile canvas is a fixed-height
        // strip pinned to the bottom, so mobile toolbars sliding in and out never stretch either one.
        W = window.innerWidth; H = canvas.clientHeight || window.innerHeight; VH = window.innerHeight;
        pileCap = W < 600 ? Math.min(H * 0.12, 90) : Math.min(H * 0.15, 140);
        PH = Math.ceil(pileCap + 24);
        pileCv.style.height = PH + 'px';
        canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
        pileCv.width = Math.round(W * dpr); pileCv.height = Math.round(PH * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0); pctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        var n = Math.ceil(W / BIN) + 1;
        pile = [];
        for (var i = 0; i < n; i++) {
            var src = oldW && old.length ? old[Math.min(old.length - 1, Math.round(i * BIN * oldW / W / BIN))] : 5 + Math.random() * 3;
            pile.push(Math.min(src, pileCap));
        }
        pileDirty = true;
        // Where the main text column sits: snow is thinned out behind it so reading stays easy.
        var mainEl = document.querySelector('main');
        if (mainEl && W >= 900) { var mr = mainEl.getBoundingClientRect(); readBox = { l: mr.left - 24, r: mr.right + 24 }; } else readBox = null;
        var want = Math.min(1100, Math.round(W * H / 1400));
        while (flakes.length < want) flakes.push(newFlake(true));
        flakes.length = want;
    }
    // Heavy, fluffy snowfall in three depths plus a few out-of-focus flakes up close.
    var flakeSprite = (function () {
        var c = document.createElement('canvas'); c.width = c.height = 64;
        var g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
        r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.42, 'rgba(255,253,248,0.9)');
        r.addColorStop(0.72, 'rgba(250,250,255,0.35)'); r.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = r; g.fillRect(0, 0, 64, 64);
        return c;
    })();
    function newFlake(anywhere) {
        var q = Math.random(), f;
        if (q < 0.05) f = { big: true, r: 10 + Math.random() * 8, vy: 30 + Math.random() * 20, a: 0.12 + Math.random() * 0.1, sway: 30 + Math.random() * 30 };
        else if (q < 0.3) f = { r: 4.5 + Math.random() * 4.5, vy: 48 + Math.random() * 26, a: 0.78 + Math.random() * 0.2, sway: 18 + Math.random() * 26 };
        else if (q < 0.72) f = { r: 2.2 + Math.random() * 2.2, vy: 36 + Math.random() * 22, a: 0.6 + Math.random() * 0.25, sway: 10 + Math.random() * 18 };
        else f = { r: 0.9 + Math.random() * 1.2, vy: 22 + Math.random() * 16, a: 0.4 + Math.random() * 0.25, sway: 6 + Math.random() * 10 };
        f.x = Math.random() * W; f.y = anywhere ? Math.random() * H : -20 - Math.random() * 40;
        f.drift = Math.random() * Math.PI * 2; f.spin = 0.5 + Math.random() * 0.8; f.vx = 0; f.uy = 0;
        return f;
    }
    function deposit(x, r) {
        var c = Math.round(x / BIN), amt = (1.2 + r * 0.5);
        for (var k = -6; k <= 6; k++) {
            var i = c + k;
            if (i < 0 || i >= pile.length) continue;
            var room = Math.max(0, 1 - pile[i] / pileCap);
            pile[i] += amt * Math.exp(-(k * k) / 10) * room;
        }
        pileDirty = true;
    }
    function smoothPile() {
        var p = pile.slice();
        for (var i = 1; i < p.length - 1; i++) pile[i] = p[i] + 0.22 * (p[i - 1] + p[i + 1] - 2 * p[i]);
    }
    function drawPile() {
        pctx.clearRect(0, 0, W, PH);
        var g = pctx.createLinearGradient(0, PH - pileCap, 0, PH);
        g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#d4e0e8');
        pctx.beginPath(); pctx.moveTo(0, PH);
        for (var i = 0; i < pile.length; i++) pctx.lineTo(i * BIN, PH - pile[i]);
        pctx.lineTo(W, PH); pctx.closePath();
        pctx.fillStyle = g; pctx.shadowColor = 'rgba(255,255,255,0.6)'; pctx.shadowBlur = 8; pctx.fill();
        pctx.shadowBlur = 0;
        pctx.beginPath();
        for (i = 0; i < pile.length; i++) pctx[i ? 'lineTo' : 'moveTo'](i * BIN, PH - pile[i] + 2.5);
        pctx.strokeStyle = 'rgba(170,192,210,0.35)'; pctx.lineWidth = 2; pctx.stroke();
        pileDirty = false;
    }

    // ---------- A reindeer wandering along the snow ----------
    var dState = { x: 0, dir: 1, mode: 'walk', until: 0, lift: 0, placed: false };
    function moveDeer(now, dt) {
        var dw = deer.offsetWidth || 120;
        if (!dState.placed) { dState.x = W * 0.12; dState.placed = true; dState.until = now + 8000; }
        if (dState.mode === 'walk') {
            dState.x += dState.dir * (W < 600 ? 24 : 34) * dt;
            if (dState.x < 6) { dState.x = 6; dState.dir = 1; }
            if (dState.x > W - dw - 6) { dState.x = W - dw - 6; dState.dir = -1; }
            if (now > dState.until) {
                dState.mode = Math.random() < 0.6 ? 'graze' : 'look';
                dState.until = now + 2500 + Math.random() * 3500;
                deer.classList.add('rest');
                deer.classList.toggle('graze', dState.mode === 'graze');
            }
        } else if (now > dState.until) {
            dState.mode = 'walk';
            if (Math.random() < 0.4) dState.dir = -dState.dir;
            dState.until = now + 7000 + Math.random() * 9000;
            deer.classList.remove('rest', 'graze');
        }
        var ground = Math.max(pileAt(dState.x + dw * 0.35), pileAt(dState.x + dw * 0.65)) - 3;
        dState.lift += (ground - dState.lift) * Math.min(1, dt * 4);
        deer.style.transform = 'translate(' + dState.x.toFixed(1) + 'px,' + (-dState.lift).toFixed(1) + 'px) scaleX(' + dState.dir + ')';
    }

    // ---------- Wind from the mouse (desktop only): flakes near the cursor are blown along its path ----------
    var wind = { on: window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches, x: -999, y: -999, vx: 0, vy: 0, t: 0, gust: 0 };
    if (wind.on) {
        window.addEventListener('pointermove', function (e) {
            if (e.pointerType && e.pointerType !== 'mouse') return;
            var now = performance.now(), dtm = Math.max(8, now - wind.t);
            if (wind.t && now - wind.t < 200) {
                var k = Math.min(1, dtm / 60);
                wind.vx += ((e.clientX - wind.x) / dtm * 1000 - wind.vx) * k;
                wind.vy += ((e.clientY - wind.y) / dtm * 1000 - wind.vy) * k;
                wind.vx = Math.max(-2600, Math.min(2600, wind.vx));
                wind.vy = Math.max(-2600, Math.min(2600, wind.vy));
            }
            wind.x = e.clientX; wind.y = e.clientY; wind.t = now;
        }, { passive: true });
        document.addEventListener('mouseleave', function () { wind.vx = wind.vy = 0; wind.x = wind.y = -999; });
    }
    function blow(f, x, dt) {
        var R = 170, dx = x - wind.x, dy = f.y - wind.y, d2 = dx * dx + dy * dy;
        if (d2 < R * R) {
            var w = 1 - Math.sqrt(d2) / R, push = w * w * (f.big ? 4.5 : 7) * dt;
            f.vx += wind.vx * push;
            f.uy += wind.vy * push * 0.7;
            // a little swirl so the snow scatters instead of sliding as a block
            f.vx += -dy * w * 0.9 * dt * Math.min(1, Math.abs(wind.vx) / 400);
        }
    }

    function frame(now) {
        var dt = Math.min(0.05, (now - (last || now)) / 1000); last = now;
        ctx.clearRect(0, 0, W, H);
        var windy = false;
        if (wind.on) {
            var calm = Math.exp(-dt * 6);
            wind.vx *= calm; wind.vy *= calm;
            windy = Math.abs(wind.vx) + Math.abs(wind.vy) > 30;
            wind.gust += (wind.vx * 0.05 - wind.gust) * Math.min(1, dt * 2);
        }
        var drag = Math.exp(-dt * 1.4);
        for (var i = 0; i < flakes.length; i++) {
            var f = flakes[i];
            if (windy) blow(f, f.x + Math.sin(f.drift) * f.sway, dt);
            f.vx *= drag; f.uy *= drag;
            f.x += (f.vx + wind.gust * (0.4 + f.r / 6)) * dt;
            if (f.x < -40) f.x += W + 80; else if (f.x > W + 40) f.x -= W + 80;
            f.y += (f.vy + f.uy) * dt; f.drift += dt * f.spin;
            if (f.y < -60) f.y = -60;
            var x = f.x + Math.sin(f.drift) * f.sway;
            if (!f.big && f.y >= VH - pileAt(x)) { deposit(x, f.r); flakes[i] = newFlake(false); continue; }
            if (f.y > H + 8) { flakes[i] = newFlake(false); continue; }
            ctx.globalAlpha = f.a;
            ctx.drawImage(flakeSprite, x - f.r * 1.4, f.y - f.r * 1.4, f.r * 2.8, f.r * 2.8);
        }
        ctx.globalAlpha = 1;
        if (readBox) {
            var fg = ctx.createLinearGradient(readBox.l, 0, readBox.r, 0), edge = 48 / (readBox.r - readBox.l);
            fg.addColorStop(0, 'rgba(0,0,0,0)'); fg.addColorStop(edge, 'rgba(0,0,0,0.5)');
            fg.addColorStop(1 - edge, 'rgba(0,0,0,0.5)'); fg.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.globalCompositeOperation = 'destination-out'; ctx.fillStyle = fg;
            ctx.fillRect(readBox.l, 0, readBox.r - readBox.l, H);
            ctx.globalCompositeOperation = 'source-over';
        }
        if (now - lastSmooth > 120) { smoothPile(); lastSmooth = now; pileDirty = true; }
        if (pileDirty) drawPile();
        if (now - lastLights > 50) { drawLights(now); lastLights = now; }
        moveDeer(now, dt);
        raf = requestAnimationFrame(frame);
    }
    function start() {
        if (raf || !root.classList.contains('xmas') || document.hidden) return;
        sizeSnow(); drawGarland(); paintTree(); last = 0; raf = requestAnimationFrame(frame);
    }
    function stop() { if (raf) cancelAnimationFrame(raf); raf = 0; ctx.clearRect(0, 0, W, H); }

    var resizeTimer = 0;
    window.addEventListener('resize', function () {
        VH = window.innerHeight;
        // Height-only changes are mobile toolbars appearing and disappearing while scrolling: ignore them.
        if (window.innerWidth === W) return;
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(function () { if (raf) { sizeSnow(); drawGarland(); paintTree(); } }, 150);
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
