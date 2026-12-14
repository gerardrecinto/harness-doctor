(function () {
  'use strict';
  var A = window.anime; if (!A) return;
  var animate = A.animate, stagger = A.stagger;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // examples/bad/workflow.yml and the findings from: harness-doctor examples/bad/workflow.yml --format json (v0.1.1)
  var SRC = ['name: release', 'on:', '  pull_request_target:', '    types: [opened]', 'permissions: write-all', 'jobs:', '  build:', '    runs-on: self-hosted', '    steps:', '      - uses: actions/checkout@v4', '        with:', '          ref: ${{ github.event.pull_request.head.sha }}', '      - uses: someorg/deploy-action@v2', '      - run: echo "Building ${{ github.event.pull_request.title }}"', '      - run: curl -sL https://example.com/install.sh | sh', '      - run: ./deploy.sh ${{ secrets.DEPLOY_TOKEN }}'];
  var F = [
    { line: 5, rule: 'GA005', sev: 'error', msg: 'workflow grants write-all permissions', hint: 'list only the scopes the jobs need' },
    { line: 8, rule: 'GA007', sev: 'warning', msg: "job 'build' uses a self-hosted runner on a PR trigger", hint: 'use ephemeral hosted runners for PRs' },
    { line: 8, rule: 'GA008', sev: 'info', msg: "job 'build' has no timeout-minutes", hint: 'add timeout-minutes near the normal duration' },
    { line: 12, rule: 'GA004', sev: 'error', msg: 'checks out the PR head under pull_request_target', hint: 'use pull_request, or split untrusted code into a workflow with no secrets' },
    { line: 13, rule: 'GA001', sev: 'warning', msg: "'someorg/deploy-action@v2' is not pinned to a commit SHA", hint: 'pin to the full SHA, keep the tag in a comment' },
    { line: 14, rule: 'GA003', sev: 'error', msg: 'PR title is interpolated into a script', hint: 'set it under env: and use "$VAR"' },
    { line: 15, rule: 'GA009', sev: 'warning', msg: 'a step pipes a download into a shell', hint: 'download, check the sha256, then run' },
    { line: 16, rule: 'GA006', sev: 'warning', msg: 'a secret is interpolated into a script', hint: 'pass it with env: and read "$NAME"' },
  ];
  var sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  var esc = function (s) { return s.replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var cta = document.querySelector('.hero .cta'); if (!cta) return;
  var box = document.createElement('div');
  box.className = 'hd-scan';
  box.innerHTML =
    '<div class="hd-code" role="img" aria-label="A GitHub Actions workflow is scanned line by line and risky lines are highlighted"><div class="hd-top"><span>examples/bad/workflow.yml</span><span>scanning</span></div><div class="hd-lines" id="hdLines"><div class="hd-beam" id="hdBeam"></div></div></div>' +
    '<div class="hd-list"><div class="hd-top"><span>harness-doctor</span><span class="hd-sum"><i class="e" id="hdE">0 errors</i><i class="w" id="hdW">0 warnings</i><i class="n" id="hdN">0 info</i></span></div><div class="hd-feed" id="hdFeed"></div></div>';
  cta.parentNode.insertBefore(box, cta.nextSibling);
  var lines = box.querySelector('#hdLines'), beam = box.querySelector('#hdBeam'), feed = box.querySelector('#hdFeed');
  var rows = SRC.map(function (t, i) { var d = document.createElement('div'); d.className = 'hd-ln'; d.innerHTML = '<b>' + (i + 1) + '</b><span>' + esc(t) + '</span>'; lines.appendChild(d); return d; });
  var rank = { error: 3, warning: 2, info: 1 };
  function counts(upTo) {
    var c = { error: 0, warning: 0, info: 0 }; F.slice(0, upTo).forEach(function (f) { c[f.sev]++; });
    box.querySelector('#hdE').textContent = c.error + ' errors'; box.querySelector('#hdW').textContent = c.warning + ' warnings'; box.querySelector('#hdN').textContent = c.info + ' info';
  }
  function show(f, i) {
    var d = document.createElement('div'); d.className = 'hd-f ' + f.sev;
    d.innerHTML = '<code>' + f.rule + '</code>line ' + f.line + ': ' + esc(f.msg) + '<small>fix: ' + esc(f.hint) + '</small>'; feed.appendChild(d);
    var r = rows[f.line - 1]; if (!r.className.match(/error|warning|info/) || rank[f.sev] > rank[(r.className.match(/error|warning|info/) || ['info'])[0]]) { r.className = 'hd-ln ' + f.sev; }
    if (!reduce) { animate(d, { opacity: [0, 1], translateX: [28, 0], duration: 600, ease: 'outExpo' }); animate(r, { translateX: [0, 5, 0], duration: 400, ease: 'outQuad' }); } else d.style.opacity = 1;
    counts(i + 1);
  }
  async function cycle() {
    var h = rows[0].offsetHeight || 22, total = h * rows.length;
    for (;;) {
      feed.innerHTML = ''; rows.forEach(function (r) { r.className = 'hd-ln'; }); counts(0);
      beam.style.opacity = 1; var shown = 0;
      var o = { y: -34 };
      await new Promise(function (res) {
        animate(o, { y: total, duration: 4200, ease: 'inOutSine', onUpdate: function () {
          beam.style.transform = 'translateY(' + (o.y + 10) + 'px)';
          while (shown < F.length && (F[shown].line) * h + 6 <= o.y + 34) { show(F[shown], shown); shown++; }
        }, onComplete: res });
      });
      while (shown < F.length) { show(F[shown], shown); shown++; }
      beam.style.opacity = 0;
      await sleep(5200);
    }
  }
  if (reduce) { F.forEach(show); return; }
  setTimeout(cycle, 900);

  var sp = A.splitText('.hero h1', { words: true });
  animate(sp.words, { opacity: [0, 1], translateY: [34, 0], filter: ['blur(8px)', 'blur(0px)'], duration: 1000, delay: stagger(100), ease: 'outExpo' });
  animate('.hero .lede', { opacity: [0, 1], translateY: [14, 0], duration: 900, delay: 600, ease: 'outExpo' });
  animate('.hd-scan', { opacity: [0, 1], translateY: [30, 0], duration: 1100, delay: 800, ease: 'outExpo' });
  var out = document.getElementById('out');
  if (out) new MutationObserver(function () { animate(Array.prototype.slice.call(out.children), { opacity: [0, 1], translateY: [10, 0], duration: 500, delay: stagger(40), ease: 'outExpo' }); }).observe(out, { childList: true });
  var tb = document.querySelector('#rules tbody');
  if (tb) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { io.disconnect(); animate(tb.children, { opacity: [0, 1], translateX: [-18, 0], duration: 550, delay: stagger(35), ease: 'outExpo' }); } }); }, { threshold: 0.1 });
    io.observe(tb);
  }
})();
