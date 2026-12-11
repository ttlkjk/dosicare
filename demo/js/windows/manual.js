/* Help > 사용 설명서 replica. The original opens its manual (one long HTML page with a side panel) in the browser; the
   demo shows it in a window. Text and pictures are baked by bake/bake_manual.py (data/manual.js): the whole table of
   contents, with chapters 1, 2, 4, 6 and 11 readable. Any other chapter says the installed manual has it (user, 2026-12-11).
   Left tabs as in the original: 설명서 (contents + search) and 결과물 찾기 (js/manual-finder.js).
   DM.manual.mount(el) draws it into any box (the 질문 / 맞춤 수정 window shows it too). DM.manual.questions = 내 질문 모음:
   filled by that window's 설명서에 넣기, kept until the page is reloaded. */
(function (root) {
  const DM = root.DM = root.DM || {};
  DM.windows = DM.windows || {};
  const W = 1707, H = 996;
  const LOCKED = '설치본의 설명서에서 볼 수 있습니다';
  const CATEGORIES = ['프로그램 사용법', '측정 방법', '측정 결과 분석'];

  const h = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  };

  /* ---------------- Claude's markdown -> HTML (lists, bold, code: what the demo's answers use) ---------------- */
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const inline = (s) => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
  const LIST = /^\s*([-*•]|\d+\.)\s/;
  function md(text) {
    const lines = String(text || '').split('\n'), out = [];
    let i = 0;
    while (i < lines.length) {
      if (!lines[i].trim()) { i++; continue; }
      if (LIST.test(lines[i])) {
        const tag = /^\s*\d+\./.test(lines[i]) ? 'ol' : 'ul', items = [];
        while (i < lines.length && LIST.test(lines[i])) items.push('<li>' + inline(lines[i++].replace(/^\s*([-*•]|\d+\.)\s+/, '')) + '</li>');
        out.push('<' + tag + '>' + items.join('') + '</' + tag + '>');
        continue;
      }
      const para = [];
      while (i < lines.length && lines[i].trim() && !LIST.test(lines[i])) para.push(inline(lines[i++]));
      out.push('<p>' + para.join('<br>') + '</p>');
    }
    return out.join('');
  }

  // 내 질문 모음 as a chapter: category = section, question = third level of the contents
  function questionChapter(items) {
    const ch = { id: 'myqa', title: '내 질문 모음', secs: [], html: '<h2 data-id="myqa">내 질문 모음</h2>' };
    if (!items.length) {
      ch.html += '<p class="lead">아직 넣은 질문이 없습니다. <span class="path">Help &gt; 질문 / 맞춤 수정 (Claude)</span>에서 ' +
        '<span class="btn">질문하기</span>로 답을 받은 뒤 <span class="btn">설명서에 넣기</span>를 누르면 여기에 쌓입니다.</p>';
      return ch;
    }
    ch.html += '<p class="lead">프로그램 안의 Claude에게 물어 받은 답입니다. 사람이 확인한 설명서 본문과 달리 검토를 거치지 않았습니다.</p>';
    CATEGORIES.forEach((c, k) => {
      const sec = { id: 'myqa-c' + (k + 1), title: (k + 1) + '. ' + c, qs: [] };
      const own = items.filter((q) => q.category === c);
      ch.html += '<h3 data-id="' + sec.id + '">' + esc(sec.title) + '</h3>';
      if (!own.length) ch.html += '<p class="qa-meta">아직 없습니다.</p>';
      own.forEach((q) => {
        const id = 'myqa-' + (items.indexOf(q) + 1);
        sec.qs.push({ id, title: q.title });
        ch.html += '<h4 class="qa-q" data-id="' + id + '">' + esc(q.title) + '</h4><p class="qa-meta">' + esc(q.saved_at) + ' · 질문: ' + esc(q.question) +
          '</p><div class="qa-answer">' + md(q.answer) + '</div>';
      });
      ch.secs.push(sec);
    });
    return ch;
  }

  /* ---------------- the manual ---------------- */
  // opts.go = chapter / section to start at, opts.embedded = drawn inside another window (does not take the focus)
  function mount(box, opts) {
    opts = opts || {};
    const D = root.DM_DATA && root.DM_DATA.manual;
    const el = h('div', 'mn-root');
    box.appendChild(el);
    if (!D) { el.appendChild(h('div', 'fd-empty', '설명서 데이터가 없습니다 (bake_manual.py).')); return { go() {}, destroy() { el.remove(); } }; }
    const chapters = D.chapters.concat([questionChapter(DM.manual.questions)]);

    const side = h('nav', 'mn-side');
    const brand = h('div', 'mn-brand'); brand.append(h('b', null, 'DosiMachine 사용 설명서'), h('span', null, D.date));
    const tabs = h('div', 'mn-tabs');
    const docSide = h('div', 'mn-docside'), fileSide = h('div', 'mn-fileside');
    const myqa = h('a', 'mn-myqa', '내 질문 바로가기'); myqa.dataset.go = 'myqa';
    const search = h('input', 'mn-search'); search.type = 'search'; search.placeholder = '목차에서 찾기 (예: 감마, Catphan)';
    const toc = h('div', 'mn-toc');
    docSide.append(myqa, search, toc);
    side.append(brand, tabs, docSide, fileSide);

    const main = h('main', 'mn-main'); main.tabIndex = -1;
    const cover = h('header', 'mn-cover'); cover.innerHTML = D.cover;
    const note = h('div', 'note tip');
    note.append(h('b', 't', '이 데모에서는'), document.createTextNode('목차는 전부 보이고, 1 · 2 · 4 · 11장만 읽을 수 있습니다. 나머지 장은 ' + LOCKED + '.'));
    cover.appendChild(note);
    main.appendChild(cover);
    const finder = h('section', 'mn-finder');
    const light = h('div', 'mn-light'), lightImg = h('img'); light.appendChild(lightImg);
    el.append(side, main, finder, light);

    /* body + contents */
    const links = [];                                       // every contents entry: { a, li, id, text }
    const item = (ol, id, title) => {
      const li = h('li'), a = h('a', null, title); a.dataset.go = id;
      li.appendChild(a); ol.appendChild(li);
      links.push({ a, li, id });
      return li;
    };
    const sub = (li) => { const ol = h('ol'); li.appendChild(ol); return ol; };
    const list = h('ol'); toc.appendChild(list);
    chapters.forEach((c) => {
      const sec = h('section', 'chap'); sec.dataset.ch = c.id;
      if (c.html) sec.innerHTML = c.html;
      else {
        const t = h('h2', null, c.title); t.dataset.id = c.id;
        const lock = h('div', 'mn-lock');
        lock.append(h('b', null, '🔒 ' + LOCKED), h('span', null, '이 데모에는 장 제목과 목차만 있습니다.'));
        sec.append(t, lock);
      }
      main.appendChild(sec);
      const top = item(list, c.id, c.title);
      if (!c.html) top.classList.add('locked');
      const second = c.secs.length ? sub(top) : null;
      c.secs.forEach((s) => {
        const li = item(second, s.id, s.title);
        if (s.qs && s.qs.length) { const third = sub(li); s.qs.forEach((q) => item(third, q.id, q.title)); }
      });
    });
    const heads = [...main.querySelectorAll('h2[data-id], h3[data-id], h4[data-id]')];
    const headOf = (id) => heads.find((x) => x.dataset.id === id);

    // jump to a chapter or section; a section of a locked chapter goes to that chapter's notice
    let quiet = 0;                                          // until then the scroll handler leaves the mark alone
    function go(id) {
      const c = chapters.find((x) => x.id === id || x.secs.some((s) => s.id === id));
      const t = headOf(id) || (c && headOf(c.id));
      if (!t) return;
      showTab('doc');
      quiet = Date.now() + 200;
      main.scrollTop = t.offsetTop - 12;
      mark(id);
      if (c && !c.html) {
        const lock = t.parentNode.querySelector('.mn-lock');
        lock.classList.remove('hit'); void lock.offsetWidth; lock.classList.add('hit');
      }
    }
    function mark(id) {
      links.forEach((l) => l.a.classList.toggle('active', l.id === id));
      const l = links.find((x) => x.id === id);
      if (!l) return;
      const top = l.a.offsetTop, bottom = top + l.a.offsetHeight;      // .mn-toc is the offset parent
      if (top < toc.scrollTop || bottom > toc.scrollTop + toc.clientHeight) toc.scrollTop = top - toc.clientHeight / 2;
    }
    main.addEventListener('scroll', () => {
      if (Date.now() < quiet) return;
      const past = heads.filter((t) => t.offsetTop <= main.scrollTop + 40);
      if (past.length) mark(past[past.length - 1].dataset.id);
    });
    el.addEventListener('click', (e) => {
      const a = e.target.closest('[data-go]');
      if (a) go(a.dataset.go);
      else if (e.target.tagName === 'IMG' && main.contains(e.target)) { lightImg.src = e.target.src; light.classList.add('on'); }
    });
    light.addEventListener('click', () => light.classList.remove('on'));

    /* search: titles, and the text of the open chapters */
    function sectionText(id) {
      const t = headOf(id);
      if (!t) return '';
      const stop = t.tagName === 'H4' ? /^H[234]$/ : /^H[23]$/;
      let s = '';
      for (let n = t.nextElementSibling; n && !stop.test(n.tagName); n = n.nextElementSibling) s += ' ' + n.textContent;
      return s;
    }
    links.forEach((l) => { l.text = (l.a.textContent + sectionText(l.id)).toLowerCase(); });
    const nohit = h('div', 'nohit', '찾는 말이 없습니다.');
    search.addEventListener('input', () => {
      const q = search.value.trim().toLowerCase(), hits = links.filter((l) => l.text.includes(q));
      links.forEach((l) => l.li.classList.toggle('hide', !hits.some((x) => l.li.contains(x.li))));   // a hit keeps its parents
      if (hits.length) nohit.remove(); else toc.appendChild(nohit);
    });

    /* tabs */
    let files = null;
    const tabBtns = [['doc', '설명서'], ['files', '결과물 찾기']].map(([id, t]) => {
      const b = h('button', null, t); b.type = 'button'; b.dataset.tab = id;
      b.addEventListener('click', () => showTab(id));
      tabs.appendChild(b);
      return b;
    });
    function showTab(id) {
      const f = id === 'files';
      tabBtns.forEach((b) => b.classList.toggle('on', b.dataset.tab === id));
      docSide.hidden = main.hidden = f;
      fileSide.hidden = finder.hidden = !f;
      if (f && !files) files = DM.manualFinder.mount(fileSide, finder);
    }
    showTab('doc');

    function onKey(e) {
      if (/INPUT|SELECT|TEXTAREA/.test(e.target.tagName || '') || e.ctrlKey || e.altKey || e.metaKey) return;
      if (e.key === 'Escape' && light.classList.contains('on')) { e.preventDefault(); e.stopImmediatePropagation(); light.classList.remove('on'); }
      else if (files && !finder.hidden && files.key(e.key)) e.preventDefault();
    }
    root.addEventListener('keydown', onKey, true);          // before the window manager's Esc
    if (opts.go) go(opts.go);
    if (!opts.embedded) setTimeout(() => main.focus({ preventScroll: true }), 0);
    return {
      go,
      destroy() { root.removeEventListener('keydown', onKey, true); if (files) files.destroy(); el.remove(); },
    };
  }

  DM.manual = { mount, md, questionChapter, questions: [], CATEGORIES };
  DM.windows.manual = { title: 'DosiMachine 사용 설명서', width: W, height: H, theme: 'manual', mount: (body) => mount(body) };
})(typeof window !== 'undefined' ? window : globalThis);
