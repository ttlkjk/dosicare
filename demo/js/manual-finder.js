/* 결과물 찾기: the manual's second tab (DosiMachine document/manual_html, served there by manual_server.py).
   The demo shows invented example files (data/manualfiles.js); the folder tree, the period buttons, the calendar, the
   name search and the preview work like the original. The buttons that open Windows Explorer only say so. */
(function (root) {
  const DM = root.DM = root.DM || {};

  /* ---------------- without DOM (tests/manual-window.test.js) ---------------- */
  const p2 = (n) => (n < 10 ? '0' : '') + n;
  const iso = (d) => d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate());
  const midnight = (s, add) => { const p = s.split('-'); return new Date(+p[0], p[1] - 1, +p[2] + (add || 0)); };

  // the example list with real dates: `day` days before now, never in the future
  function buildFiles(D, now) {
    return D.files.map((f) => {
      const t = f.time.split(':');
      let when = new Date(now.getFullYear(), now.getMonth(), now.getDate() - f.day, +t[0], +t[1]);
      if (when > now) when = new Date(Math.max(midnight(iso(now)), now - 5 * 60000));
      return Object.assign({}, f, { name: f.name.replace('{d}', iso(when).replace(/-/g, '')), when, date: iso(when) });
    }).sort((a, b) => b.when - a.when);
  }
  // o: { scope: 'all'|root id, from, to (YYYY-MM-DD, inclusive, '' = open), q }
  function filterFiles(files, o) {
    const q = (o.q || '').trim().toLowerCase();
    return files.filter((f) => (o.scope === 'all' || f.root === o.scope) &&
      (!o.from || f.date >= o.from) && (!o.to || f.date <= o.to) && (!q || f.name.toLowerCase().includes(q)));
  }
  const lastDays = (n, now) => ({ from: iso(midnight(iso(now), 1 - n)), to: iso(now) });
  const kind = (name) => ({ pdf: 'pdf', tif: 'img', png: 'img', csv: 'txt', txt: 'txt', dcm: 'dicom' }[name.split('.').pop().toLowerCase()] || '');
  function whenText(d, now) {
    const hm = p2(d.getHours()) + ':' + p2(d.getMinutes());
    if (iso(d) === iso(now)) return '오늘 ' + hm;
    if (iso(d) === iso(midnight(iso(now), -1))) return '어제 ' + hm;
    return iso(d) + ' ' + hm;
  }
  const sizeText = (kb) => (kb < 1024 ? kb + ' KB' : (kb / 1024).toFixed(1) + ' MB');

  /* ---------------- the tab ---------------- */
  function el(tag, attrs, kids) {
    const e = document.createElement(tag);
    Object.keys(attrs || {}).forEach((k) => {
      if (k === 'text') e.textContent = attrs[k];
      else if (k === 'cls') e.className = attrs[k];
      else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), attrs[k]);
      else e.setAttribute(k, attrs[k]);
    });
    (kids || []).forEach((c) => e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c));
    return e;
  }

  // side: the left panel of the tab, finder: the area right of it
  function mount(side, finder) {
    const D = root.DM_DATA.manualfiles, now = new Date(), today = iso(now);
    const files = buildFiles(D, now);
    const label = (id) => D.roots.find((r) => r.id === id).label;
    const dirsOf = (id) => [...new Set(files.filter((f) => f.root === id).map((f) => f.dir))].sort();
    let st = null;                                           // { mode: 'recent'|'dir', days, from, to, root, dir }
    let rows = [], sel = -1, drag = null;
    let cal = new Date(now.getFullYear(), now.getMonth(), 1);

    /* left: periods, calendar, folders */
    const dayBtns = [[1, '오늘'], [3, '3일'], [7, '7일'], [30, '30일']].map(([n, t]) =>
      el('button', { type: 'button', 'data-days': n, text: t, onclick: () => openDays(n) }));
    const month = el('span'), grid = el('div', { cls: 'gr' });
    const prev = el('button', { type: 'button', title: '앞 달', text: '‹', onclick: () => turn(-1) });
    const next = el('button', { type: 'button', title: '다음 달', text: '›', onclick: () => turn(1) });
    const inFrom = el('input', { type: 'date', title: '시작 날짜', max: today }), inTo = el('input', { type: 'date', title: '끝 날짜', max: today });
    const bAll = el('button', { type: 'button', cls: 'all', text: '기간 전체', onclick: () => openRange('', '') });
    const tree = el('div', { cls: 'mn-tree' });
    side.append(
      el('div', { cls: 'fs-h', text: '새로 생긴 파일 (리포트·입력 전체)' }),
      el('div', { cls: 'mn-days' }, dayBtns),
      el('div', { cls: 'mn-cal' }, [el('div', { cls: 'hd' }, [prev, month, next]), grid,
        el('div', { cls: 'rg' }, [inFrom, el('span', { text: '~' }), inTo]), bAll,
        el('div', { cls: 'tip', text: '하루는 누르고, 기간은 끌어서 고릅니다. 점이 있는 날에 파일이 있습니다.' })]),
      el('div', { cls: 'fs-h', text: '폴더' }), tree);

    /* right: title bar, list, preview */
    const title = el('div', { cls: 'mn-ftitle' });
    const search = el('input', { type: 'search', cls: 'mn-fsearch', placeholder: '파일 이름으로 찾기' });
    const scope = el('select', { title: '찾을 곳' }, [el('option', { value: 'all', text: '리포트+입력' }),
      el('option', { value: 'report', text: '리포트만' }), el('option', { value: 'input', text: '입력만' })]);
    const note = el('div', { cls: 'mn-fnote', text: '예시 파일입니다. 이름·날짜·값은 모두 지어낸 것입니다. 설치본에서는 이 PC의 리포트·입력 폴더가 보입니다.' });
    const list = el('div', { cls: 'mn-flist' }), head = el('div', { cls: 'mn-phead' }), body = el('div', { cls: 'mn-pbody' });
    const onlyInstalled = () => { note.textContent = '탐색기 열기는 설치본에서만 됩니다. 이 데모의 파일은 예시입니다.'; note.classList.add('hit'); };
    finder.append(
      el('div', { cls: 'mn-fbar' }, [title, search, scope, el('button', { type: 'button', cls: 'fd-btn', text: '다시 읽기', onclick: () => refresh() }),
        el('button', { type: 'button', cls: 'fd-btn', text: '탐색기에서 열기', onclick: onlyInstalled })]),
      note, el('div', { cls: 'mn-fbody' }, [list, el('div', { cls: 'mn-prev' }, [head, body])]));

    /* what is listed */
    function openDays(n) { openRecent(n, lastDays(n, now)); }
    function openRange(from, to) { openRecent(0, from > to ? { from: to, to: from } : { from, to }); }
    function openRecent(days, range) {
      st = { mode: 'recent', days, from: range.from, to: range.to };
      if (st.from) {                                         // show the month of the picked days
        const m = iso(cal).slice(0, 7);
        if (m < st.from.slice(0, 7) || m > st.to.slice(0, 7)) { const t = midnight(st.to); cal = new Date(t.getFullYear(), t.getMonth(), 1); }
      }
      refresh();
    }
    function openDir(r, dir) { st = { mode: 'dir', days: 0, from: '', to: '', root: r, dir }; search.value = ''; refresh(); }
    function turn(n) { cal = new Date(cal.getFullYear(), cal.getMonth() + n, 1); drawCal(); }
    function refresh() {
      if (st.mode === 'recent') rows = filterFiles(files, { scope: scope.value, from: st.from, to: st.to, q: search.value });
      else if (st.dir) rows = files.filter((f) => f.root === st.root && f.dir === st.dir);
      else rows = dirsOf(st.root).map((d) => ({ folder: true, name: d, root: st.root, dir: d }));
      dayBtns.forEach((b) => b.classList.toggle('on', +b.getAttribute('data-days') === st.days));
      drawTree(); drawCal(); drawTitle(); drawList();
    }

    function drawCal() {
      const y = cal.getFullYear(), m = cal.getMonth(), n = new Date(y, m + 1, 0).getDate();
      const wdCls = (i) => (i === 0 ? ' sun' : i === 6 ? ' sat' : '');
      month.textContent = y + '년 ' + (m + 1) + '월';
      next.disabled = iso(new Date(y, m + 1, 1)) > today;
      grid.textContent = '';
      ['일', '월', '화', '수', '목', '금', '토'].forEach((w, i) => grid.appendChild(el('div', { cls: 'wd' + wdCls(i), text: w })));
      for (let k = 0; k < cal.getDay(); k++) grid.appendChild(el('span'));
      for (let d = 1; d <= n; d++) {
        const s = iso(new Date(y, m, d));
        const b = el('button', { type: 'button', 'data-d': s, text: String(d), cls: 'dy' + wdCls((cal.getDay() + d - 1) % 7) + (s === today ? ' today' : '') });
        b.disabled = s > today;
        grid.appendChild(b);
      }
      paintCal();
    }
    function paintCal() {
      const r = drag ? [drag.a, drag.b].sort() : [st.from, st.to];
      const same = filterFiles(files, { scope: scope.value, q: search.value });
      grid.querySelectorAll('.dy').forEach((b) => {
        const s = b.getAttribute('data-d'), c = same.filter((f) => f.date === s).length;
        b.classList.toggle('in', !!r[0] && s >= r[0] && s <= r[1]);
        b.classList.toggle('a', s === r[0]); b.classList.toggle('b', s === r[1]);
        b.classList.toggle('has', c > 0);
        b.title = b.disabled ? '' : s + ' · 파일 ' + c + '개';
      });
      inFrom.value = r[0]; inTo.value = r[1];
      bAll.classList.toggle('on', st.mode === 'recent' && !st.from && !drag);
    }
    const dayOf = (e) => { const b = e.target.closest && e.target.closest('.dy'); return b && !b.disabled ? b.getAttribute('data-d') : ''; };
    grid.addEventListener('pointerdown', (e) => { const s = dayOf(e); if (s && e.button === 0) { drag = { a: s, b: s }; paintCal(); } });
    grid.addEventListener('pointerover', (e) => { const s = dayOf(e); if (s && drag) { drag.b = s; paintCal(); } });
    grid.addEventListener('click', (e) => { const s = dayOf(e); if (s && e.detail === 0) openRange(s, s); });   // keyboard Enter
    const drop = (e) => { if (!drag) return; const r = drag; drag = null; if (e.type === 'pointerup') openRange(r.a, r.b); else paintCal(); };
    document.addEventListener('pointerup', drop); document.addEventListener('pointercancel', drop);
    [inFrom, inTo].forEach((inp) => inp.addEventListener('change', () => {
      if (!inp.value || inp.value < '1990') return;          // a year being typed passes through 0002 and the like
      let a = inFrom.value, b = inTo.value;
      if (!a || !b || a > b) a = b = inp.value;
      openRange(a, b);
    }));

    function drawTree() {
      tree.textContent = '';
      const row = (r, dir) => tree.appendChild(el('div', {
        cls: 'row' + (dir ? '' : ' root') + (st.mode === 'dir' && st.root === r.id && st.dir === dir ? ' on' : ''), onclick: () => openDir(r.id, dir),
      }, [el('span', { cls: 'fold' }), el('span', { text: dir || r.label })]));
      D.roots.forEach((r) => { row(r, ''); dirsOf(r.id).forEach((d) => row(r, d)); });
    }
    function drawTitle() {
      title.textContent = '';
      if (st.mode === 'dir') {
        title.appendChild(el('a', { text: label(st.root), onclick: () => openDir(st.root, '') }));
        if (st.dir) title.append(el('span', { cls: 'sep', text: '›' }), st.dir);
      } else {
        const q = search.value.trim();
        title.append((st.days === 1 ? '오늘 생긴 파일' : st.days ? '최근 ' + st.days + '일(오늘 포함) 생긴 파일'
          : st.from ? (st.from === st.to ? st.from : st.from + ' ~ ' + st.to) + ' 생긴 파일' : '기간 전체') + (q ? ' · "' + q + '"' : ''));
      }
      title.appendChild(el('span', { cls: 'cnt', text: rows.length + '개' }));
    }
    function drawList() {
      sel = -1; list.textContent = ''; head.textContent = ''; body.textContent = '';
      body.appendChild(el('div', { cls: 'fd-empty', text: '왼쪽 목록에서 파일을 누르면 여기에 보입니다.' }));
      if (!rows.length) { list.appendChild(el('div', { cls: 'fd-empty', text: '해당하는 파일이 없습니다. 기간 전체를 누르거나 이름 칸을 비워 보세요.' })); return; }
      const tb = el('tbody');
      rows.forEach((f, i) => {
        const icon = f.folder ? el('span', { cls: 'fold' }) : el('span', { cls: 'ic ' + kind(f.name), text: f.name.split('.').pop().toUpperCase() });
        const name = el('td', { cls: 'n' }, [icon, f.name]);
        if (st.mode === 'recent') name.appendChild(el('div', { cls: 'w' }, [el('a', { title: '이 폴더 열기', text: label(f.root) + ' › ' + f.dir, onclick: (e) => { e.stopPropagation(); openDir(f.root, f.dir); } })]));
        tb.appendChild(el('tr', { 'data-name': f.name, onclick: () => (f.folder ? openDir(f.root, f.dir) : pick(i)) },
          [name, el('td', { cls: 'd', text: f.folder ? '' : whenText(f.when, now) }), el('td', { cls: 's', text: f.folder ? '' : sizeText(f.kb) })]));
      });
      list.appendChild(el('table', {}, [el('thead', {}, [el('tr', {}, [el('th', { text: st.mode === 'recent' ? '이름 · 위치' : '이름' }), el('th', { text: '바뀐 때' }), el('th', { text: '크기' })])]), tb]));
      list.scrollTop = 0;
    }

    function page(f) {                                       // an example "PDF": drawn here, not a real report
      const r = f.report, pg = el('div', { cls: 'mn-page' });
      pg.append(el('div', { cls: 'mk', text: '예시' }), el('div', { cls: 'br', text: 'DosiCare' }), el('h3', { text: r.title }),
        el('div', { cls: 'dt', text: 'Date: ' + f.date + '   ·   지어낸 값입니다' }),
        el('table', {}, [el('tr', {}, ['METRIC', 'VALUE', 'TOLERANCE', 'STATUS'].map((t) => el('th', { text: t })))]
          .concat(r.rows.map((x) => el('tr', {}, x.map((v) => el('td', { cls: v === 'PASS' ? 'pass' : '', text: v })))))));
      if (r.pic) pg.appendChild(el('img', { src: r.pic, alt: '' }));
      return pg;
    }
    function pick(i) {
      const f = rows[i];
      if (!f || f.folder) return;
      sel = i;
      list.querySelectorAll('tbody tr').forEach((tr, k) => tr.classList.toggle('on', k === i));
      head.textContent = ''; body.textContent = ''; body.scrollTop = 0;
      head.append(el('b', { text: f.name }), el('span', { cls: 'meta', text: whenText(f.when, now) + ' · ' + sizeText(f.kb) }),
        el('button', { type: 'button', cls: 'fd-btn', text: '탐색기에서 위치 열기', onclick: onlyInstalled }));
      if (f.report) body.appendChild(page(f));
      else if (f.text) body.appendChild(el('pre', { text: f.text }));
      else {
        if (f.head) body.appendChild(el('dl', {}, f.head.flatMap((r) => [el('dt', { text: r[0] }), el('dd', { text: r[1] })])));
        body.appendChild(el('img', { cls: 'pic', src: f.pic, alt: '' }));
      }
    }

    search.addEventListener('input', () => { if (st.mode === 'dir') openRange('', ''); else refresh(); });
    scope.addEventListener('change', () => { if (st.mode === 'recent') refresh(); else paintCal(); });
    openDays(7);
    return {
      // Up / Down move through the list, as in the original
      key(k) {
        if (k !== 'ArrowDown' && k !== 'ArrowUp') return false;
        pick(Math.max(0, Math.min(rows.length - 1, sel + (k === 'ArrowDown' ? 1 : -1))));
        return true;
      },
      destroy() { document.removeEventListener('pointerup', drop); document.removeEventListener('pointercancel', drop); },
    };
  }

  DM.manualFinder = { mount, buildFiles, filterFiles, lastDays, kind, whenText, sizeText, iso };
  if (typeof module === 'object' && module.exports) module.exports = DM.manualFinder;
})(typeof window !== 'undefined' ? window : globalThis);
