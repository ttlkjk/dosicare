/* Plan View bottom pane: the "Calculation Models" sub-view (main.py setup_calc_models_frame).
   The Plan View is a capture (screens/plan_view_body.png, 1707 x 892 at DosiMachine's px) whose bottom pane shows the
   Fields tab. Clicking Calculation Models on it (or on the Plan Check sub-view's tab row, shell.js) lays the original's
   Calculation Models pane (screens/plan_view_calc.png, captured with the same sample plan) over the bottom pane.
   Its "로그 선량 재구성..." opens the Eclipse log dose reconstruction window (js/windows/logrecon.js), like
   main.py open_log_recon; Fields and Plan Check switch the sub-view; everything else needs Eclipse and only shows
   the demo toast.
   Not in the original: the thin blue box (.dm-clickable) on the working buttons (presenter cue, the same one every
   clickable button in the demo has). */
(function (root) {
  'use strict';
  const DM = root.DM = root.DM || {};
  const PV_W = 1707, PV_H = 892, PANE = { x: 0, y: 673, w: 1247, h: 219 };
  const HIT = { x: 492, y: 677, w: 128, h: 24 };              // the capture's own Calculation Models tab
  // on the pane (its px): pill tabs at y 4, the card buttons on the right (main.py setup_calc_models_frame)
  const TABS = [['Fields', 6, 53], ['Dose', 63, 48], ['Dose Statistics', 115, 103], ['Plan Objectives', 222, 107],
    ['Optimization Objectives', 333, 155], ['Calculation Models', 492, 128], ['Plan Check', 624, 84], ['Dose Profiles', 1148, 93]];
  const ECL = 'Eclipse가 연결된 PC에서만 동작합니다';
  const el = (tag, cls) => { const e = document.createElement(tag); if (cls) e.className = cls; return e; };
  const pct = (v, of) => (v / of * 100) + '%';
  const toast = (m) => { if (DM.shell && DM.shell.toast) DM.shell.toast(m); };
  const box = (cls, x, y, w, h, fn) => {
    const b = el('div', 'pv-cm-b' + (cls ? ' ' + cls : ''));
    Object.assign(b.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' });
    b.addEventListener('click', fn);
    return b;
  };
  let pane = null;

  function show(on) { if (pane) pane.classList.toggle('on', on); }

  function attach(planView) {
    if (!planView || planView.querySelector('.pv-cm')) return;
    const hit = el('div', 'pv-cm-hit dm-clickable');
    Object.assign(hit.style, { left: pct(HIT.x, PV_W), top: pct(HIT.y, PV_H), width: pct(HIT.w, PV_W), height: pct(HIT.h, PV_H) });
    hit.addEventListener('click', () => { const pc = planView.querySelector('.pv-pc'); if (pc) pc.classList.remove('on'); show(true); });

    pane = el('div', 'pv-cm');
    const img = el('img'); img.src = 'screens/plan_view_calc.png'; img.alt = ''; img.draggable = false;
    pane.appendChild(img);
    TABS.forEach(([t, x, w]) => {
      const cls = t === 'Fields' || t === 'Plan Check' ? 'dm-clickable' : '';
      pane.appendChild(box(cls, x, 4, w, 24, () => {
        if (t === 'Fields') show(false);
        else if (t === 'Plan Check') { show(false); const h = planView.querySelector('.pv-pc-hit'); if (h) h.click(); }
        else if (t !== 'Calculation Models') toast();
      }));
    });
    pane.appendChild(box('', 173, 75, 507, 21, () => toast()));          // model combo
    pane.appendChild(box('', 777, 75, 77, 21, () => toast()));           // grid size combo
    pane.appendChild(box('run', 972, 79, 254, 31, () => toast(ECL + ' · 시연: 로그 선량 재구성...')));
    pane.appendChild(box('', 972, 116, 124, 23, () => toast(ECL)));      // 모델 목록
    const recon = box('acc dm-clickable', 1100, 116, 126, 23, () => {
      if (!(DM.win && DM.win.openLive && DM.win.openLive('logrecon', recon.getBoundingClientRect()))) toast();
    });
    pane.appendChild(recon);
    pane.appendChild(box('', 972, 143, 254, 20, () => toast()));         // Reload plan data from disk
    planView.append(hit, pane);

    const fit = () => {
      const sx = planView.clientWidth / PV_W, sy = planView.clientHeight / PV_H;
      pane.style.left = (PANE.x * sx) + 'px'; pane.style.top = (PANE.y * sy) + 'px';
      pane.style.transform = 'scale(' + sx + ',' + sy + ')';
    };
    if (root.ResizeObserver) new ResizeObserver(fit).observe(planView);
    fit();
  }

  DM.calcmodels = { attach, show };
  if (typeof document !== 'undefined' && document.querySelector) attach(document.querySelector('.dm-planview'));
})(typeof window !== 'undefined' ? window : globalThis);
