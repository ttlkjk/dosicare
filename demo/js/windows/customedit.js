/* Help > 질문 / 맞춤 수정 (Claude) replica (DosiMachine custom_edit_window.py) with a self-playing walkthrough.
   NO Claude behind it: the question, its answer and the edit are written here and nothing can be typed (user, 2026-12-11).
   The answer is the installed program's real answer about Starshot, shortened; the edit (Winston-Lutz to the top of the
   Machine QA menu) is invented. The strip under the toolbar says so, with the conditions of the real feature: source
   install only, Claude Code installed and signed in, request and program files sent to Anthropic.

   Steps: question -> 설명서에 넣기 -> the manual's 내 질문 모음 -> edit request -> review + changed lines -> 유지 ->
   앱 다시 켜기 -> 마지막 수정 되돌리기. Space pauses, arrows step, like the other self-playing windows. A step leaves its
   result on screen (manual, review, restarted menu); the next step puts it away first. */
(function (root) {
  const DM = root.DM = root.DM || {};
  DM.windows = DM.windows || {};
  const W = 1707, H = 996;

  const QUESTION = 'Starshot을 사용하는 방법 말해줘';
  const ANSWER = [
    '**Starshot 사용법** (코드는 고치지 않았습니다)', '',
    '1. **창 열기**: `Machine QA > Starshot Analysis`를 누릅니다.',
    '2. **영상 넣기**: `LOAD IMAGE(S)...`로 고릅니다. 합쳐진 영상 한 장이나, 각도마다 찍은 여러 장을 넣습니다. 고르면 분석이 한 번 자동으로 돌아갑니다.',
    '3. **설정 확인**: `Target Beams`는 기대하는 선 개수, `Tol (mm)`은 합격 기준입니다. `Auto-Opt`는 켜 두는 것을 권합니다.',
    '4. **분석**: 설정을 바꿨으면 `RUN ANALYSIS`를 다시 누릅니다. 표와 아래 띠에 PASS 또는 FAIL이 나옵니다.',
    '5. **보고서**: `EXPORT PDF`로 저장합니다.', '',
    '`RESET`은 설정만 처음으로 돌리고, `CLOSE IMAGE`는 영상을 내립니다.',
  ].join('\n');
  const CATEGORY = '프로그램 사용법';
  const REQUEST = 'Machine QA 메뉴에서 Winston-Lutz를 맨 위로 옮겨줘';
  const EDITED = [
    'Machine QA 메뉴에서 **Winston-Lutz Analysis**를 맨 위로 옮겼습니다.', '',
    '- 바꾼 곳: `main.py`에서 메뉴를 만드는 줄',
    '- 메뉴 순서만 바꿨고, 분석 계산은 건드리지 않았습니다.',
  ].join('\n');
  const DIFF = [
    ' machine_qa_menu = tk.Menu(menubar, tearoff=0, font=menu_font)',
    '+machine_qa_menu.add_command(label="Winston-Lutz Analysis", command=self.run_winston_lutz)',
    '+machine_qa_menu.add_separator()',
    ' machine_qa_menu.add_command(label="Field_Analysis", command=self.run_analysis)',
    ' machine_qa_menu.add_separator()',
    ' ...',
    '-machine_qa_menu.add_command(label="Winston-Lutz Analysis", command=self.run_winston_lutz)',
    '-machine_qa_menu.add_separator()',
    ' machine_qa_menu.add_command(label="Photon TRS-398 Calibration", command=self.run_trs398_calibration)',
  ];
  const NOTE = {
    saved: "사용 설명서의 '내 질문 모음'에 넣었습니다.",
    kept: "수정을 유지했습니다. 반영하려면 '앱 다시 켜기'를 눌러 주세요. 이미 열려 있는 화면은 다시 켜기 전까지 옛 코드로 돕니다.",
    restarted: '앱을 다시 켰습니다.',
    undone: "마지막 수정을 되돌렸습니다. 반영하려면 '앱 다시 켜기'를 눌러 주세요.",
  };
  const STEPS = [
    { t: '쓰는 법 물어보기', cap: '① 쓰는 법을 묻고 [질문하기]를 누릅니다', sub: '질문하기는 읽기만 합니다 · 코드를 바꾸지 않습니다' },
    { t: '답을 설명서에 넣기', cap: '② [설명서에 넣기]를 누릅니다', sub: '제목과 분류를 정해 저장합니다' },
    { t: '설명서에서 다시 보기', cap: '③ 사용 설명서의 내 질문 모음', sub: '넣은 답이 분류별로 쌓입니다' },
    { t: '고쳐 달라고 하기', cap: '④ 바꾸고 싶은 것을 쓰고 [수정하기]를 누릅니다', sub: '고치기 전에 원래 파일을 먼저 보관합니다' },
    { t: '바뀐 줄 확인', cap: '⑤ [바뀐 줄 보기]로 무엇이 바뀌었는지 봅니다', sub: '초록 = 넣은 줄, 빨강 = 뺀 줄' },
    { t: '유지할지 정하기', cap: '⑥ 사람이 [유지] 또는 [버리기]를 고릅니다', sub: '' },
    { t: '앱 다시 켜기', cap: '⑦ [앱 다시 켜기]를 누르면 반영됩니다', sub: '' },
    { t: '되돌리기', cap: '⑧ [마지막 수정 되돌리기]', sub: '마음에 들지 않으면 수정 전으로 돌아갑니다' },
  ];

  const h = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  };
  const div = (cls, kids) => { const e = h('div', cls); e.append(...kids); return e; };
  const btn = (text, primary) => h('button', 'ce-btn' + (primary ? ' primary' : ''), text);

  // what is on screen at the end of step i (-1 = just opened); pure, tested in node
  function stateAt(i) {
    const talk = [];
    if (i >= 0) talk.push({ who: '질문', text: QUESTION }, { who: 'Claude', md: ANSWER });
    if (i >= 1) talk.push({ who: '알림', text: NOTE.saved });
    if (i >= 3) talk.push({ who: '요청', text: REQUEST }, { who: 'Claude', md: EDITED });
    if (i >= 5) talk.push({ who: '알림', text: NOTE.kept });
    if (i >= 6) talk.push({ who: '알림', text: NOTE.restarted });
    if (i >= 7) talk.push({ who: '알림', text: NOTE.undone });
    return { talk, saved: i >= 1, kept: i === 5 || i === 6, over: { 2: 'manual', 3: 'review', 4: 'diff', 6: 'menu' }[i] || '' };
  }
  // the Machine QA menu of this demo, with the moved entry on top
  function movedMenu(menuDef) {
    const all = menuDef.find((m) => m.label === 'Machine QA').items.filter((x) => !x.separator).map((x) => x.label);
    const wl = 'Winston-Lutz Analysis';
    return [wl].concat(all.filter((x) => x !== wl));
  }

  function mount(body) {
    const now = new Date(), p2 = (n) => (n < 10 ? '0' : '') + n;
    const stamp = now.getFullYear() + '-' + p2(now.getMonth() + 1) + '-' + p2(now.getDate()) + ' ' + p2(now.getHours()) + ':' + p2(now.getMinutes());
    let destroyed = false, manual = null;

    /* ---------------- layout (custom_edit_window.py) ---------------- */
    const app = h('div', 'ce-app');
    const bar = div('ce-bar', [btn('로그인'), btn('로그아웃'), btn('상태 새로 고침'), btn('설명서 질문 관리'), h('span', 'fill'),
      h('span', null, '모델'), h('span', 'ce-combo', 'opus'), h('span', null, '노력'), h('span', 'ce-combo', 'medium')]);
    const strip = div('ce-strip', [h('b', null, '미리 만든 시연입니다. 실제 Claude에 연결되지 않고, 글을 입력할 수 없습니다.'),
      h('span', null, '실제 기능: 소스 설치본 전용 · Claude Code 설치와 로그인 필요 · 요청 글과 프로그램 파일 내용이 Anthropic으로 전송됨')]);
    const talk = h('div', 'ce-talk'), progress = h('div', 'ce-progress'), input = h('div', 'ce-input');
    const bEdit = btn('수정하기', true), bAsk = btn('질문하기'), bStop = btn('중단'), bSave = btn('설명서에 넣기');
    const left = div('ce-left', [talk, progress, h('div', 'ce-label', '요청 또는 질문 (환자 정보는 적지 마세요)'), input,
      div('ce-row', [bEdit, bAsk, bStop, bSave, h('span', 'fill'), h('span', 'ce-hint', '그림: Win+Shift+S 캡처 뒤 Ctrl+V'), btn('그림 빼기'), btn('새 대화')])]);
    const hist = h('div', 'ce-hist'), detail = h('div', 'ce-detail');
    const bUndo = btn('마지막 수정 되돌리기'), bRestart = btn('앱 다시 켜기');
    const right = div('ce-right', [h('div', 'ce-label', '수정 기록'), hist, detail, div('ce-row', [btn('요청 글 복사'), bUndo, bRestart])]);
    const over = h('div', 'ce-over');                       // dialogs, the manual, the restarted program
    app.append(div('ce-head', [h('b', null, '질문 / 맞춤 수정 (Claude)'), h('span', null, 'Claude Code - 로그인됨 (시연)')]), bar, strip,
      div('ce-main', [left, right]), over);
    app.querySelectorAll('button').forEach((b) => { b.tabIndex = -1; });
    body.appendChild(app);
    // a visitor's own click does nothing here: point at the strip that says why
    app.addEventListener('click', () => { strip.classList.remove('hit'); void strip.offsetWidth; strip.classList.add('hit'); });

    const O = DM.demoOverlay(app, { W, H, title: '자동 시연 · 묻고, 고치고, 되돌리기', steps: STEPS });
    const { at, wait, moveTo, click, scrollTo, begin, say } = O;

    /* ---------------- painting ---------------- */
    function bubble(m) {
      const who = { 질문: 'me', 요청: 'me', Claude: 'ai', 알림: 'note' }[m.who];
      const b = div('ce-msg ' + who, [h('b', null, m.who)]);
      const t = h('div');
      if (m.md) t.innerHTML = DM.manual.md(m.md); else t.textContent = m.text;
      b.appendChild(t);
      return b;
    }
    function addMsg(m) { const b = bubble(m); talk.appendChild(b); talk.scrollTop = talk.scrollHeight; return b; }
    function paintHistory(kept) {
      hist.textContent = '';
      if (kept) hist.appendChild(h('div', 'on', stamp + '  ' + REQUEST));
      detail.textContent = kept ? '요청: ' + REQUEST + '\n\n바뀐 파일:\n  main.py' : '아직 유지한 수정이 없습니다.';
      [bUndo, bRestart].forEach((b) => b.classList.toggle('off', !kept));
    }
    function saveAnswer(on) {
      const list = DM.manual.questions, i = list.findIndex((q) => q.title === QUESTION);
      if (on && i < 0) list.push({ title: QUESTION, question: QUESTION, answer: ANSWER, category: CATEGORY, saved_at: stamp });
      if (!on && i >= 0) list.splice(i, 1);
    }
    function closeOver() {
      if (manual) { manual.destroy(); manual = null; }
      over.textContent = ''; over.className = 'ce-over';
    }
    // a Windows-style dialog: content, then its buttons; returns the button elements
    function dialog(title, w, kids, buttons) {
      closeOver();
      const bs = buttons.map((t, i) => btn(t, i === buttons.length - 1));
      const d = div('ce-dlg', [h('div', 'ce-dlg-t', title), div('ce-dlg-b', kids), div('ce-dlg-f', bs)]);
      d.style.width = w + 'px';
      over.appendChild(d); over.classList.add('on');
      return bs;
    }
    const para = (text) => h('p', null, text);
    function openManual() {
      closeOver();
      const box = h('div', 'ce-manual'), inner = h('div', 'ce-manual-b');
      box.append(h('div', 'ce-dlg-t', 'DosiMachine 사용 설명서'), inner);
      over.appendChild(box); over.classList.add('on');
      manual = DM.manual.mount(inner, { embedded: true, go: 'myqa-1' });
    }
    function openReview() {
      const text = h('div', 'ce-md'); text.innerHTML = DM.manual.md(EDITED);
      return dialog('수정 결과 - 유지할까요?', 720, [h('b', null, 'Claude의 설명'), text, h('b', null, '바뀐 파일'), para('main.py'),
        h('p', 'warn', '주의  main.py에는 계산 코드도 섞여 있습니다. Claude의 설명을 확인하세요.'),
        h('p', 'muted', '검사는 문법과 불러오기까지만 봅니다. 화면과 계산이 맞는지는 앱을 다시 켜서 직접 확인해야 합니다.')],
      ['바뀐 줄 보기', '버리기', '유지']);
    }
    function openDiff() {                                   // on top of the review, as in the program
      const d = div('ce-dlg ce-diff', [h('div', 'ce-dlg-t', '바뀐 줄 - main.py'),
        div('ce-code', DIFF.map((l) => h('div', l[0] === '+' ? 'add' : l[0] === '-' ? 'del' : '', l)))]);
      over.appendChild(d);
      return d;
    }
    function openRestarted() {
      closeOver();
      const list = div('ce-menu', movedMenu(DM.menuDef).map((t, i) => h('div', i ? '' : 'moved', t)));
      const names = ['File', 'Edit', 'Tools', 'Machine QA', 'Device QA', 'Image QA', 'Data Handling', 'RTPS', 'Reports', 'Help'];
      const menubar = div('ce-mbar', names.map((t) => h('span', t === 'Machine QA' ? 'on' : '', t)));
      over.appendChild(div('ce-appwin', [h('div', 'ce-dlg-t', 'Dosi Machine by DosiCare'), menubar, list,
        h('div', 'ce-appnote', '지어낸 예시 화면입니다. 이 데모의 실제 메뉴는 바뀌지 않습니다.')]));
      over.classList.add('on');
      return list.firstChild;
    }

    function setFor(i) {                                    // end state of step i
      const s = stateAt(i);
      closeOver();
      talk.textContent = ''; s.talk.forEach((m) => talk.appendChild(bubble(m)));
      talk.scrollTop = talk.scrollHeight;
      progress.textContent = ''; input.textContent = '';
      app.querySelectorAll('.hot').forEach((b) => b.classList.remove('hot'));
      paintHistory(s.kept);
      saveAnswer(s.saved);
      if (s.over === 'manual') openManual();
      else if (s.over === 'review') openReview();
      else if (s.over === 'diff') { openReview(); openDiff(); }
      else if (s.over === 'menu') openRestarted();
      O.settle(i, '시연 끝 · 바뀐 화면과 계산이 맞는지는 쓰는 사람이 확인합니다');
    }

    /* ---------------- the walkthrough ---------------- */
    async function press(b, t) {
      await moveTo(at(b), t); b.classList.add('hot');
      await wait(220, t); await click(t);
      b.classList.remove('hot');
    }
    async function type(text, t) {
      await moveTo(at(input, 0.3, 0.4), t); await click(t);
      for (let n = 1; n <= text.length; n++) { input.textContent = text.slice(0, n); await wait(45, t); }
      await wait(350, t);
    }
    async function work(lines, t) { for (const l of lines) { progress.textContent = l; await wait(850, t); } progress.textContent = ''; }

    const steps = [
      async (t) => {                                        // 1. ask
        await type(QUESTION, t);
        await press(bAsk, t);
        input.textContent = ''; addMsg({ who: '질문', text: QUESTION });
        await work(['Claude가 답을 찾는 중입니다...', '파일 살펴보는 중: Grep run_starshot', '파일 살펴보는 중: Read dosicare_starshot_window.py'], t);
        addMsg({ who: 'Claude', md: ANSWER });
        await wait(2600, t);
      },
      async (t) => {                                        // 2. put the answer into the manual
        await press(bSave, t);
        const bs = dialog('설명서에 넣기', 560, [h('b', null, '제목'), h('div', 'ce-field', QUESTION), h('b', null, '분류'), h('div', 'ce-field ce-combo', CATEGORY)], ['취소', '넣기']);
        await wait(900, t);
        await press(bs[1], t);
        closeOver(); saveAnswer(true);
        addMsg({ who: '알림', text: NOTE.saved });
        await wait(900, t);
      },
      async (t) => {                                        // 3. see it there
        const bs = dialog('설명서에 넣기', 460, [para('사용 설명서를 열어 볼까요?')], ['아니요', '예']);
        await wait(600, t);
        await press(bs[1], t);
        openManual();
        await moveTo(at(over, 0.5, 0.5), t, 600);
        await wait(2600, t);
      },
      async (t) => {                                        // 4. ask for a change
        closeOver();
        await type(REQUEST, t);
        await press(bEdit, t);
        input.textContent = ''; addMsg({ who: '요청', text: REQUEST });
        await work(['Claude가 작업 중입니다...', '파일 살펴보는 중: Grep machine_qa_menu', '파일 고치는 중: main.py', '바뀐 파일을 검사하는 중...'], t);
        addMsg({ who: 'Claude', md: EDITED });
        openReview();
        say('④ 고치기가 끝나면 결과를 보여 줍니다', '아직 정해진 것이 아닙니다. 유지할지 사람이 고릅니다');
        await wait(2200, t);
      },
      async (t) => {                                        // 5. look at the changed lines
        const bs = openReview();
        await press(bs[0], t);
        const d = openDiff();
        await moveTo(at(d, 0.6, 0.36), t, 700);
        await wait(2400, t);
      },
      async (t) => {                                        // 6. keep it
        const bs = openReview();
        await press(bs[2], t);
        closeOver(); paintHistory(true);
        addMsg({ who: '알림', text: NOTE.kept });
        await moveTo(at(hist, 0.5, 0.2), t);
        say('⑥ 수정 기록에 남습니다', '무엇을 왜 바꿨는지 나중에도 볼 수 있습니다');
        await wait(1600, t);
      },
      async (t) => {                                        // 7. restart the program
        closeOver();
        await press(bRestart, t);
        const bs = dialog('앱 다시 켜기', 520, [para('DosiMachine을 닫고 다시 켭니다.'), para('저장하지 않은 작업이 있으면 먼저 저장하세요. 계속할까요?')], ['아니요', '예']);
        await wait(700, t);
        await press(bs[1], t);
        closeOver(); over.classList.add('on', 'dark'); over.appendChild(h('div', 'ce-boot', 'DosiMachine을 다시 켜는 중...'));
        await wait(1300, t);
        const row = openRestarted();
        addMsg({ who: '알림', text: NOTE.restarted });
        await moveTo(at(row, 0.75), t, 700);
        say('⑦ Winston-Lutz가 맨 위로 왔습니다', '지어낸 예시 화면입니다');
        await wait(2200, t);
      },
      async (t) => {                                        // 8. undo
        closeOver();
        await press(bUndo, t);
        const bs = dialog('맞춤 수정', 560, [para('마지막 수정을 되돌릴까요?'), para('요청: ' + REQUEST), para('파일: main.py')], ['아니요', '예']);
        await wait(900, t);
        await press(bs[1], t);
        closeOver(); paintHistory(false);
        addMsg({ who: '알림', text: NOTE.undone });
        await moveTo(at(talk, 0.35, 0.95), t);
        O.markSteps(7, -1);
        say('시연 끝', '바뀐 화면과 계산이 맞는지는 쓰는 사람이 확인합니다');
        await wait(900, t);
      },
    ].map((fn, i) => ({ async run(t) { begin(i); await fn(t); } }));

    paintHistory(false);
    const player = new DM.Player({ steps, render(i) { if (!destroyed) setFor(i); } });
    return {
      player, ready: true,
      destroy() { destroyed = true; player.destroy(); O.destroy(); if (manual) manual.destroy(); },
    };
  }

  const api = { title: '질문 / 맞춤 수정 (Claude)', width: W, height: H, theme: 'customedit', mount, stateAt, movedMenu, STEPS, ANSWER, DIFF };
  DM.windows.customedit = api;
  if (typeof module === 'object' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
