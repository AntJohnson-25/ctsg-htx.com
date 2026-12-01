/* Christmas snow. Keep this file byte-identical in anthonyjctsg.com and ctsg-htx.com.
 *
 * The inline script in each page's <head> adds html.winter from Dec 1 to Dec 31
 * (or with ?season=winter, and never with ?season=off), and the site's stylesheet
 * holds the holiday colours. This only adds a flurry of snow that drifts down once
 * when the page opens and then removes itself, so nothing keeps animating.
 *
 * Two kinds of flake: six-armed crystals that turn slowly as they fall, and soft
 * round flakes. Each sways side to side on its own layer. Smaller flakes read as
 * farther away, so they are fainter and slower. */
(function () {
    'use strict';
    var root = document.documentElement;
    if (!root.classList.contains('winter')) { return; }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { return; }

    // One arm of a crystal (pointing up from the centre of a 24x24 box) with two
    // pairs of side branches, turned six times.
    var ARM = [[[12, 12], [12, 2.4]], [[12, 6.6], [9.6, 4.4]], [[12, 6.6], [14.4, 4.4]],
               [[12, 9.2], [10.4, 7.8]], [[12, 9.2], [13.6, 7.8]]];
    function crystal() {
        var d = '';
        for (var k = 0; k < 6; k++) {
            var a = k * Math.PI / 3, cos = Math.cos(a), sin = Math.sin(a);
            for (var j = 0; j < ARM.length; j++) {
                for (var p = 0; p < 2; p++) {
                    var x = ARM[j][p][0] - 12, y = ARM[j][p][1] - 12;
                    d += (p ? 'L' : 'M') + (12 + x * cos - y * sin).toFixed(2) + ' ' + (12 + x * sin + y * cos).toFixed(2);
                }
            }
        }
        return d;
    }
    var CRYSTAL = crystal();

    var css =
        '.winter-snow{position:fixed;inset:0;z-index:15;overflow:hidden;pointer-events:none}' +
        '.winter-snow>span{position:absolute;top:-40px;will-change:transform,opacity}' +
        '.winter-snow i{display:block;width:100%;height:100%}' +
        // A light page sets --snow (a pale ice blue) and --snow-glow (a darker edge) so
        // the flakes still show up; on a dark page the white default is right.
        '.winter-snow svg{display:block;width:100%;height:100%;overflow:visible;' +
            'filter:drop-shadow(0 0 2px var(--snow-glow,rgba(120,150,190,.55)))}' +
        '.winter-snow path{stroke:var(--snow,#fff)}.winter-snow circle{fill:var(--snow,#fff)}' +
        '.winter-snow b{display:block;width:100%;height:100%;border-radius:50%;' +
            'background:radial-gradient(circle at 40% 38%,#fff,var(--snow,#eef5ff) 55%,transparent 72%);' +
            'box-shadow:0 0 3px var(--snow-glow,rgba(120,150,190,.45))}' +
        '@keyframes winter-drop{0%{transform:translate3d(0,0,0);opacity:0}6%{opacity:1}88%{opacity:1}' +
            '100%{transform:translate3d(var(--drift),calc(100vh + 80px),0);opacity:0}}' +
        '@keyframes winter-sway{from{transform:translateX(calc(var(--sway) * -1))}to{transform:translateX(var(--sway))}}' +
        '@keyframes winter-spin{to{transform:rotate(var(--spin))}}';

    var style = document.createElement('style');
    style.textContent = css;
    document.head.appendChild(style);

    var layer = document.createElement('div');
    layer.className = 'winter-snow';
    layer.setAttribute('aria-hidden', 'true');

    function rand(min, max) { return min + Math.random() * (max - min); }

    var count = window.innerWidth < 640 ? 12 : 22;
    var longest = 0;
    var html = '';
    for (var i = 0; i < count; i++) {
        var depth = Math.random(); // 0 = far away, 1 = close up
        var isCrystal = i % 2 === 0;
        var size = isCrystal ? Math.round(12 + depth * 16) : Math.round(4 + depth * 7);
        var dur = rand(11, 14) - depth * 4;
        var delay = rand(0, 3.5);
        // Spread across the width in even slots, jittered, so flakes never bunch.
        var x = ((i + 0.2 + Math.random() * 0.6) / count) * 100;
        var drift = Math.round(rand(-60, 60) * (0.6 + depth * 0.6));
        var swayDur = rand(2.2, 3.8);
        longest = Math.max(longest, dur + delay);

        html += '<span style="left:' + x.toFixed(1) + '%;width:' + size + 'px;height:' + size + 'px;' +
                '--drift:' + drift + 'px;animation:winter-drop ' + dur.toFixed(2) + 's linear ' + delay.toFixed(2) + 's both">' +
            '<i style="opacity:' + (0.55 + depth * 0.45).toFixed(2) + ';--sway:' + Math.round(rand(10, 28)) + 'px;' +
                'animation:winter-sway ' + swayDur.toFixed(2) + 's ease-in-out ' + delay.toFixed(2) + 's ' +
                Math.ceil(dur / swayDur) + ' alternate both">' +
            (isCrystal
                ? '<svg viewBox="0 0 24 24" style="--spin:' + (Math.random() < 0.5 ? '-' : '') + Math.round(rand(120, 300)) + 'deg;' +
                    'animation:winter-spin ' + dur.toFixed(2) + 's linear ' + delay.toFixed(2) + 's both">' +
                  '<path d="' + CRYSTAL + '" fill="none" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/>' +
                  '<circle cx="12" cy="12" r="1.6" fill="#fff"/></svg>'
                : '<b></b>') +
            '</i></span>';
    }
    layer.innerHTML = html;
    document.body.appendChild(layer);

    setTimeout(function () {
        layer.remove();
        style.remove();
    }, (longest + 0.5) * 1000);
}());
