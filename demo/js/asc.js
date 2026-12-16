/* Save Profile to ASC: the RFA300 ASCII text DosiMachine writes (profile_analysis.save_current_as_iba,
   main.py save_center_profile_to). Each profile is one :MSR block, normalised to 100 % at its maximum,
   CRLF line ends. The demo has no DICOM header to read, so field size, energy and SSD take the
   original's defaults (100 x 100 mm, PHO 6, 1000). */
(function (root) {
  const DM = root.DM = root.DM || {};

  const coord = (n) => n.toFixed(1).padStart(7);
  const tag = (t, v) => t + '\t' + v;

  /* profiles: [{ name: 'Crossline' | 'Inline' | 'PDD...', x: [mm], y: [values], note? }], now: Date */
  function ascText(profiles, now) {
    const p2 = (n) => String(n).padStart(2, '0');
    const date = p2(now.getMonth() + 1) + '-' + p2(now.getDate()) + '-' + now.getFullYear();
    const time = p2(now.getHours()) + ':' + p2(now.getMinutes()) + ':' + p2(now.getSeconds());
    const L = [':MSR\t' + profiles.length + '\t # Total number of measurements in file', ':SYS BDS 0 # Beam Data Scanner System'];
    profiles.forEach((p, i) => {
      const pdd = p.name.toUpperCase().includes('PDD');
      const max = Math.max(...p.y);
      const y = max > 0 ? p.y.map((v) => (v / max) * 100) : p.y.slice();
      const depth = 100;
      const xyz = (c) => (pdd ? [0, 0, c] : p.name === 'Crossline' ? [c, 0, depth] : [0, c, depth]);
      const scanVals = (c) => { const [a, b, d] = xyz(c); return '   ' + coord(a) + '\t  ' + coord(b) + '\t   ' + coord(d); };
      if (i > 0) L.push('');
      L.push('#', '# RFA300 ASCII Measurement Dump ( BDS format )', '#', '# Measurement number \t' + (i + 1));
      if (p.note) L.push('# ' + p.note);
      L.push('#',
        tag('%VNR', '1.0'), tag('%MOD', 'RAT'), tag('%TYP', 'SCN'), tag('%SCN', pdd ? 'PDD' : 'PRO'), tag('%FLD', 'ION'),
        tag('%DAT', date), tag('%TIM', time), tag('%FSZ', '100'.padEnd(8) + '100'), tag('%BMT', 'PHO\t    6'), tag('%SSD', '1000'),
        tag('%BUP', '0'), tag('%BRD', '1000'), tag('%FSH', '-1'), tag('%ASC', '0'), tag('%WEG', '0'), tag('%GPO', '0'),
        tag('%CPO', '0'), tag('%MEA', '2'), tag('%PRD', '3000'), tag('%PTS', String(y.length)),
        '%STS\t' + scanVals(p.x[0]) + ' # Start Scan values in mm ( X , Y , Z )',
        '%EDS\t' + scanVals(p.x[p.x.length - 1]) + ' # End Scan values in mm ( X , Y , Z )',
        '#', '#' + ' '.repeat(7) + 'X' + ' '.repeat(7) + 'Y' + ' '.repeat(7) + 'Z' + ' '.repeat(7) + 'Dose', '#');
      y.forEach((v, j) => L.push('= \t ' + scanVals(p.x[j]) + '\t    ' + v.toFixed(1)));
      L.push(':EOM  # End of Measurement');
    });
    L.push(':EOF # End of File');
    return L.map((s) => s + '\r\n').join('');
  }

  /* The browser's download stands in for the original's Save As dialog. */
  function download(name, text) {
    const url = URL.createObjectURL(new Blob([text], { type: 'text/plain' }));
    const a = document.createElement('a');
    a.href = url; a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  DM.asc = { ascText, download };
  if (typeof module === 'object' && module.exports) module.exports = { ascText };
})(typeof window !== 'undefined' ? window : globalThis);
