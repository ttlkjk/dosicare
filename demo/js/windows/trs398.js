/* DosiMachine - Machine QA > Photon TRS-398 Calibration (Calibration_TRS398.py, "TRS-398 Photon Calibration").
   Two captures of the original (DosiMachine 2026-12-16, full screen at 150 %, 2560 x 1494 px): the form with the
   sample readings typed in (screens/trs398_input.png; the Live Correction Factors already follow the readings, as in
   the original) and the same form after Calculate (screens/trs398_window.png). Calculate (button, Space or the
   window manager's auto-run) uncovers the Calculation Results box of the second capture one text line at a time and
   turns Save PDF on; Save PDF then shows the original's report (screens/trs398_report.png, the PDF it writes for these
   numbers, page 1).
   Not in the original: nothing can be typed (the boxes are a picture), the line-by-line reveal (the original prints
   the text at once), and the report is shown in the window instead of being saved and opened. */
(function (root) {
  const DM = root.DM = root.DM || {};
  DM.windows = DM.windows || {};

  const W = 1707, H = 996, K = 2560 / W;                         // window px; capture px = window px * K
  const IMG_IN = 'screens/trs398_input.png', IMG_OUT = 'screens/trs398_window.png', IMG_REP = 'screens/trs398_report.png';
  // capture px (measured on the two captures: these are the only places they differ)
  const CALC = { x: 409, y: 1292, w: 408, h: 64 };
  const PDF = { x: 857, y: 1292, w: 408, h: 64 };
  const RESULTS = { x: 1676, y: 58, w: 850, h: 1272 };
  const TEXT_TOP = 63, TEXT_END = 1000, LINE = 27.7;             // first text row, end of the text, Consolas 9 pt rows
  const LINE_MS = 55;

  function h(tag, css, cls) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (css) e.style.cssText = css;
    return e;
  }
  const px = (r) => `left:${r.x / K}px;top:${r.y / K}px;width:${r.w / K}px;height:${r.h / K}px;`;
  // a window onto the after-Calculate capture at the same place
  const piece = (r) => h('div', px(r) + `position:absolute;background:url(${IMG_OUT}) ${-r.x / K}px ${-r.y / K}px / ${W}px ${H}px no-repeat;`);

  function mount(body) {
    let destroyed = false, timer = 0, printing = false, done = false, loaded = 0;
    const root_ = h('div', `position:absolute;left:0;top:0;width:${W}px;height:${H}px;overflow:hidden;background:#EBF5FB;`);
    const base = h('img', `position:absolute;left:0;top:0;width:${W}px;height:${H}px;`);
    base.src = IMG_IN; base.alt = ''; base.draggable = false;
    const pre = new Image(); pre.src = IMG_OUT;                  // ready once both captures are in
    [base, pre].forEach((im) => { if (im.complete) loaded++; else im.addEventListener('load', () => { loaded++; }); });

    const results = piece(RESULTS);
    const pdfOn = piece(PDF);
    results.style.display = 'none'; pdfOn.style.display = 'none';

    const calcHit = h('div', px(CALC) + 'position:absolute;cursor:pointer;border-radius:6px;', 'dm-clickable');
    const pdfHit = h('div', px(PDF) + 'position:absolute;cursor:pointer;border-radius:6px;');
    calcHit.addEventListener('click', () => player.toggle());
    pdfHit.addEventListener('click', () => { if (done) showReport(true); });

    // the report the original's Save PDF writes, over the window
    const rep = h('div', 'position:absolute;inset:0;background:rgba(15,23,42,.55);display:none;cursor:zoom-out;z-index:2;');
    const repImg = h('img', `position:absolute;top:${H * 0.02}px;height:${H * 0.96}px;left:50%;transform:translateX(-50%);box-shadow:0 6px 24px rgba(0,0,0,.5);background:#fff;`);
    repImg.src = IMG_REP; repImg.alt = ''; repImg.draggable = false;
    rep.appendChild(repImg);
    rep.addEventListener('click', () => showReport(false));
    function showReport(on) { rep.style.display = on ? '' : 'none'; }
    const onEsc = (e) => { if (e.key === 'Escape' && rep.style.display !== 'none') { showReport(false); e.stopPropagation(); } };
    document.addEventListener('keydown', onEsc, true);

    root_.append(base, results, pdfOn, calcHit, pdfHit, rep);
    body.appendChild(root_);

    function reset() {
      clearTimeout(timer); printing = false; done = false;
      results.style.display = 'none'; pdfOn.style.display = 'none'; pdfHit.classList.remove('dm-clickable');
    }
    function finish() {
      clearTimeout(timer); printing = false; done = true;
      results.style.clipPath = 'none'; pdfOn.style.display = ''; pdfHit.classList.add('dm-clickable');
    }
    const clip = (y) => { results.style.clipPath = `inset(0 0 ${(RESULTS.y + RESULTS.h - y) / K}px 0)`; };
    function calculate() {
      if (destroyed) return;
      reset();
      printing = true;
      results.style.display = '';
      let y = TEXT_TOP;
      clip(y);
      const step = () => {
        if (destroyed || !printing) return;
        y += LINE;
        if (y >= TEXT_END) { finish(); return; }
        clip(y);
        timer = setTimeout(step, LINE_MS);
      };
      step();
    }

    const player = {
      toggle() { if (printing) finish(); else calculate(); },
      next() { if (printing) finish(); else calculate(); },
      prev() {},
      get state() { return { count: 1, index: done ? 0 : -1, playing: printing, busy: printing }; },
    };

    return {
      player,
      get ready() { return loaded >= 2; },
      destroy() {
        destroyed = true;
        clearTimeout(timer);
        document.removeEventListener('keydown', onEsc, true);
        root_.remove();
      },
    };
  }

  DM.windows.trs398 = { title: 'TRS-398 Photon Calibration', width: W, height: H, theme: 'light', mount };
})(typeof window !== 'undefined' ? window : globalThis);
