/* Example files for the manual's 결과물 찾기 tab. EVERYTHING here is invented (names, dates, values): the original lists
   the report and input folders of the PC it runs on. `day` = days before today, so the tab always has something new.
   {d} in a name becomes that date (YYYYMMDD). `pic` points at pictures the demo already has. */
window.DM_DATA = window.DM_DATA || {};
window.DM_DATA.manualfiles = {
  roots: [{ id: 'report', label: '리포트' }, { id: 'input', label: '입력' }],
  files: [
    { root: 'report', dir: 'Starshot', name: 'Starshot_예시_{d}.pdf', day: 0, time: '08:20', kb: 214,
      report: { title: 'STARSHOT ANALYSIS REPORT', pic: 'data/star_combined.png', rows: [['Isocenter Radius (mm)', '0.21', '1.0', 'PASS'], ['Isocenter Diameter (mm)', '0.42', '2.0', 'PASS'], ['Beams Detected', '12', '12', 'PASS']] } },
    { root: 'report', dir: 'Winston_Lutz', name: 'WinstonLutz_예시_{d}.pdf', day: 1, time: '17:42', kb: 388,
      report: { title: 'WINSTON-LUTZ REPORT', pic: 'data/wl_00.png', rows: [['3D Iso Center Offset (mm)', '0.48', '1.0', 'PASS'], ['Max. 2D Deviation (mm)', '0.71', '1.0', 'PASS'], ['Images', '11', '-', '-']] } },
    { root: 'input', dir: 'Winston_Lutz', name: 'WL_G000_예시_{d}.tif', day: 1, time: '17:30', kb: 2048, pic: 'data/wl_00.png' },
    { root: 'report', dir: 'Field', name: 'Field_Analysis_예시_{d}.pdf', day: 2, time: '09:15', kb: 308,
      report: { title: 'FIELD ANALYSIS REPORT', pic: 'data/field.png', rows: [['Symmetry H (%)', '0.6', '3.0', 'PASS'], ['Flatness H (%)', '1.9', '3.0', 'PASS'], ['Field Width H (mm)', '100.2', '-', 'AUTO']] } },
    { root: 'input', dir: 'EPID', name: 'RI_field_sample.dcm', day: 2, time: '09:02', kb: 2560, pic: 'data/field.png',
      head: [['종류', 'RT Image (예시)'], ['갠트리 각도', '0.0°'], ['에너지', '6 MV'], ['크기', '1024 x 1024']] },
    { root: 'input', dir: '물탱크', name: '6MV_프로파일_예시_{d}.csv', day: 4, time: '14:08', kb: 3,
      text: 'position_mm,dose_percent\n-60,3.1\n-55,12.4\n-50,50.2\n-45,92.8\n-30,99.4\n0,100.0\n30,99.1\n45,92.5\n50,49.8\n55,12.1\n60,3.0' },
    { root: 'report', dir: 'Picket Fence', name: 'PicketFence_예시_{d}.pdf', day: 5, time: '11:33', kb: 296,
      report: { title: 'PICKET FENCE REPORT', pic: 'data/pf_image.png', rows: [['Abs. Maximum Deviation (mm)', '0.18', '1.0', 'PASS'], ['Leaf Pairs Passing (%)', '100', '-', 'PASS']] } },
    { root: 'report', dir: 'MPC_QA', name: 'MPC_예시_{d}.pdf', day: 9, time: '07:55', kb: 180,
      report: { title: 'MPC REPORT', rows: [['IsoCenter Size (mm)', '0.31', '0.5', 'PASS'], ['Output Change (%)', '+0.6', '2.0', 'PASS'], ['Couch Lat (mm)', '0.12', '0.7', 'PASS']] } },
    { root: 'input', dir: 'Trajectory Log', name: 'log_메모_예시_{d}.txt', day: 13, time: '18:20', kb: 1,
      text: '예시 글 파일입니다.\n\n측정: Trajectory Log 2건\n확인: 갠트리 속도 이상 없음\n다음: 월간 점검 때 다시 봄' },
    { root: 'report', dir: 'Starshot', name: 'Starshot_예시_{d}.pdf', day: 20, time: '08:31', kb: 211,
      report: { title: 'STARSHOT ANALYSIS REPORT', pic: 'data/star_combined.png', rows: [['Isocenter Radius (mm)', '0.24', '1.0', 'PASS'], ['Isocenter Diameter (mm)', '0.48', '2.0', 'PASS'], ['Beams Detected', '12', '12', 'PASS']] } },
    { root: 'report', dir: 'AI_작업', name: '월간리포트_예시_{d}.pdf', day: 27, time: '16:05', kb: 420,
      report: { title: 'MONTHLY QA REPORT', rows: [['Starshot (mm)', '0.24', '1.0', 'PASS'], ['Winston-Lutz (mm)', '0.52', '1.0', 'PASS'], ['Picket Fence (mm)', '0.20', '1.0', 'PASS']] } },
    { root: 'report', dir: 'Winston_Lutz', name: 'WinstonLutz_예시_{d}.pdf', day: 34, time: '17:12', kb: 380,
      report: { title: 'WINSTON-LUTZ REPORT', pic: 'data/wl_00.png', rows: [['3D Iso Center Offset (mm)', '0.52', '1.0', 'PASS'], ['Max. 2D Deviation (mm)', '0.77', '1.0', 'PASS'], ['Images', '11', '-', '-']] } },
  ],
};
