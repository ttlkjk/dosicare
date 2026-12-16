(function (root) {
  const S = { separator: true };
  const L = (label, extra) => Object.assign({ label, action: 'screen' }, extra);
  const D = (label) => ({ label, disabled: true });
  const Q = (label, id) => L(label, { action: 'live:iq-' + id });   // Image QA live window
  const T = (label, id) => L(label, { action: 'live:mq-' + id });   // MLC QA / TG-148 live window
  const menuDef = [
    // Menus follow DosiMachine main.py (2026-12-16): items of one kind sit together with one line per group (684bf5b).
    { label: 'File', items: [
      L('Open', { action: 'open' }), L('Add Data'), L('Save As...'), S, L('Configuration'), S, L('Exit'),
    ] },
    { label: 'Edit', items: [
      L('Undo', { accel: 'Ctrl+Z' }), L('Redo', { accel: 'Ctrl+Y' }), S,
      L('Cut', { accel: 'Ctrl+X' }), L('Copy', { accel: 'Ctrl+C' }), L('Paste', { accel: 'Ctrl+V' }), L('Delete', { accel: 'Del' }), S,
      L('Select All', { accel: 'Ctrl+A' }),
    ] },
    { label: 'Tools', items: [
      L('Invert Color'), S, L('Dicom Composite'), L('Dicom Header Editor'), L('Image_Rotate'), S,
      L('Gantry_Angle_Cal'), L('Collimator Angle Cal'), S,
      L('Profile / PDD Comparison'), L('Save Profile to ASC', { action: 'saveasc' }), S,
      L('Eclipse 로그 선량 재구성', { action: 'live:logrecon' }), L('CBCT 조직변화 선량', { action: 'live:cbct' }),
    ] },
    { label: 'Machine QA', items: [
      L('Field Analysis'), L('3D EPID PDD Reconstruction', { action: 'live:epipdd' }), S,
      L('Starshot Analysis', { action: 'live:starshot' }), L('Winston-Lutz Analysis', { action: 'live:wl' }), S,
      L('Picket Fence Analysis', { action: 'live:pf' }),
      // MLC QA and TG-148: self-playing windows too (js/windows/imgqa.js, grabs baked by bake/bake_machineqa.py)
      { label: 'MLC QA', items: [
        T('EPID Leaf Speed Test', 'leafspeed'), T('Varian RapidArc QA (Test 0.1 / 0.2 / 1.1 / 1.2)', 'rapidarcpf'),
        T('RapidArc Dose Rate / Gantry Speed / Leaf Speed', 'rapidarcvmat'), T('MLC Transmission (TG-50)', 'transmission'),
        { label: 'Elekta MLC', items: [
          T('2 Image Hancock Test', 'hancock2'), T('4 Image Hancock Test', 'hancock4'), T('Hancock Test With Backup Jaws', 'hancockjaws'),
        ] },
      ] }, S,
      // Photon TRS-398 presses Calculate on two captures of the original (js/windows/trs398.js); the other three are captures
      L('Photon TRS-398 Calibration', { action: 'live:trs398' }), L('Electron TRS-398 Calibration'),
      L('Photon TG-51 Calibration'), L('Electron TG-51 Calibration'), S,
      L('Offset Output', { action: 'live:offset' }), L('EPID Output Constancy / Wedge Factor', { action: 'live:epidout' }), S,
      L('Machine Log Analysis'), L('MPC Analyzer'), S,
      L('Gating QA'), S,
      { label: 'TG-148 (TomoTherapy)', items: [
        T('Beam Planarity and Jaw Twist', 'tomojaw'), T('Overhead Laser Position', 'tomolaser'), T('MLC Twist and Center of Rotation', 'tomomlc'),
        T('Field Center vs. Jaw Setting', 'tomofield'), T('Couch Translation per Gantry Rotation', 'tomocouch'), T('Static Gantry Angle', 'tomostatic'),
        T('Helical Gantry Angle', 'tomohelical'), T('Couch Speed Uniformity', 'tomospeed'), T('Interrupted Treatment', 'tomointerrupt'),
        T('IGRT Alignment', 'tomoigrt'), S, T('Film DQA (Registration & Gamma)', 'tomodqa'),
      ] },
    ] },
    { label: 'Device QA', items: [
      L('MyQA Daily QA'), L('BeamCheck(Raydose)'), L('Beamcheckplus'), S,
      L('Trajectory log QA'), L('DosiCare Trajectory Analyzer'), S,
      L('Film Calibration'),
    ] },
    // Image QA: every item opens its self-playing window (js/windows/imgqa.js, grabs baked by bake/bake_imgqa.py).
    // PTW Electron Density / RUBY run on a synthetic phantom (no PTW image exists) and say so on screen.
    { label: 'Image QA', items: [
      { label: 'CT', items: [
        { label: 'ACR CT Phantom Analysis', items: [
          Q('Module 1 (CT Number)', 'acr1'), Q('Module 2 (Low Contrast)', 'acr2'), Q('Module 3 (Uniformity)', 'acr3'), Q('Module 4 (Resolution)', 'acr4'),
        ] },
        Q('CT Water Phantom Analysis', 'ctwater'),
        { label: 'CATPHAN Analysis', items: [
          Q('Materials (CTP404)', 'ctp404'), Q('Uniformity (CTP486)', 'ctp486'), Q('Low Contrast (CTP515)', 'ctp515'), Q('Resolution (CTP528)', 'ctp528'),
        ] },
        Q('XVI CATPHAN Analysis', 'xvi'),
        Q('Siemens OBI Analysis', 'siemens'),
        { label: 'Electron Density Analysis', items: [
          Q('PTW Electron Density Phantom', 'ptwed'), Q('PTW RUBY Electron Density Insert', 'ptwruby'),
          Q('Gammex 467 Phantom', 'gammex'), Q('CIRS 062 Phantom', 'cirs062'), Q('Tomotherapy Cheese Materials Phantom', 'cheese'),
          Q('Tomotherapy Cheese Resolution Phantom', 'cheeseres'), Q('Tomotherapy Cheese Noise and Uniformity Phantom', 'cheesenu'),
        ] },
        Q('GE Phantom Analysis', 'ge'),
        Q('Leeds Dental Phantom', 'leeds'),
      ] },
      // MR: in the original, no demo window yet
      { label: 'MR', items: [L('ACR Large MR Phantom'), L('ACR Small MR Phantom')] }, S,
      { label: 'EPID', items: [
        Q('PTW EPID QC Phantom', 'ptwepid'), Q('QC-3 EPID Phantom', 'qc3'), Q('Las Vegas EPID Phantom', 'lasvegas'), Q('EPID QA Phantom', 'ritepid'),
      ] },
      { label: 'kV Imaging', items: [
        Q('IBA Primus L Phantom', 'primusl'), Q('PTW NORMI 4 Phantom', 'normi4'), Q('Leeds TOR18 Phantom', 'tor18'), Q('QCkV-1 Phantom', 'qckv1'),
      ] }, S,
      { label: 'Isocube Phantom', items: [
        Q('Isocube Test 1: kV-MV Coincidence', 'iso1'), Q('Isocube Test 2: CBCT', 'iso2'), Q('Isocube Test 3: kV Collimation', 'iso3'),
        Q('Isocube Test 4: MV Rad.- Light Coincidence', 'iso4'), Q('Isocube 6 DOF Couch Test', 'iso6dof'),
      ] },
      { label: 'PentaGuide Phantom', items: [
        Q('PentaGuide Test 1: DRR-MV-kV Coincidence', 'pg1'), Q('PentaGuide Test 2: CBCT', 'pg2'),
      ] },
    ] },
    { label: 'Data Handling', items: [
      L('Smoothing...'), L('Reset Smoothing'), S, L('Ionization to Dose...'), L('Edit Curve...'), S,
      L('Align Profiles'), L('Make Symmetric'), L('Move'), L('CAX Correction...'), L('Resample...'), L('Rescale...'), S,
      L('Toggle Crop'), L('Set Pixel Spacing'),
    ] },
    { label: 'RTPS', items: [L('Transfer Data...'), S, L('RTPS Setup...')] },
    { label: 'Reports', items: [
      L('Profile Analyze & Report(PDF)'), S, L('Auto PDD Report'), L('Photon PDD Report'), L('Electron PDD Report'), S,
      L('Total Report'), L('Report Viewer & HWP Editor'), S, L('QA Trend & SPC'), S, L('DosiReport', { action: 'live:dosireport' }), S,
      L('AI Consult (지능형 장비 분석)', { action: 'live:consult' }),
    ] },
    // ESAPI: not in DosiMachine's own menu bar. Added for the lecture to demonstrate the Eclipse scripts (ESAPI)
    // written alongside it; each item opens a self-playing re-drawn window of one script.
    { label: 'ESAPI', items: [
      L('Portal Dosimetry QA Report (QAReportScript_v15)', { action: 'live:pdqa' }),
    ] },
    // About: the original's clickable feature list (js/windows/about.js, baked from main.py by bake/bake_about.py)
    { label: 'Help', items: [L('About', { action: 'live:about' }), L('Demo Status'), S,
      L('질문 / 맞춤 수정 (Claude)', { action: 'live:customedit' }), L('사용 설명서', { action: 'live:manual' })] },
  ];
  function menuPath(...labels) { return labels.join(' > '); }
  function menuLeaves() {
    const out = [];
    const walk = (items, prefix) => items.forEach((it) => {
      if (it.separator) return;
      if (it.items) walk(it.items, [...prefix, it.label]);
      else out.push({ path: menuPath(...prefix, it.label), item: it });
    });
    menuDef.forEach((m) => walk(m.items, [m.label]));
    return out;
  }
  const api = { menuDef, menuPath, menuLeaves };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else { root.DM = root.DM || {}; Object.assign(root.DM, api); }
})(typeof window !== 'undefined' ? window : globalThis);
