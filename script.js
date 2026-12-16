(() => {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const colors = { iterative: '#315fe8', recursive: '#e37a58', grid: '#dfe5ec', text: '#687386' };
  let imported = null;
  let lastPoints = [];

  function demoData(n) {
    let seed = 103;
    const random = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
    return Array.from({ length: n }, (_, i) => ({
      id: `P${String(i + 1).padStart(3, '0')}`,
      name: `Pasien simulasi ${i + 1}`,
      weight: 1 + Math.floor(random() * 12),
      value: 15 + Math.floor(random() * 86),
    }));
  }

  function parseCSV(text) {
    const rows = [];
    let row = [], field = '', quoted = false;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (quoted && ch === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (ch === '"') quoted = !quoted;
      else if (ch === ',' && !quoted) { row.push(field); field = ''; }
      else if ((ch === '\n' || ch === '\r') && !quoted) {
        if (ch === '\r' && text[i + 1] === '\n') i++;
        row.push(field);
        if (row.some((cell) => cell.trim())) rows.push(row);
        row = []; field = '';
      } else field += ch;
    }
    row.push(field);
    if (row.some((cell) => cell.trim())) rows.push(row);
    if (quoted) throw new Error('Tanda kutip pada CSV belum berpasangan.');
    if (rows.length < 2) throw new Error('CSV harus berisi judul kolom dan data pasien.');

    const normalize = (s) => s.replace(/^\uFEFF/, '').trim().toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
    const headers = rows[0].map(normalize);
    const col = (...names) => headers.findIndex((h) => names.includes(h));
    const wi = col('weight', 'bed_day', 'bed_days', 'length_of_stay_days', 'length_of_stay', 'time_in_hospital');
    const vi = col('value', 'priority', 'priority_score');
    const ai = col('date_of_admission', 'admission_date');
    const di = col('discharge_date');
    const ti = col('admission_type', 'admissiontype');
    const ni = col('medical_condition', 'medicalcondition', 'primary_diagnosis', 'name');
    if (wi < 0 && (ai < 0 || di < 0)) throw new Error('CSV perlu kolom lama rawat atau tanggal masuk dan keluar.');

    const days = (value) => {
      const text = String(value || '').trim();
      let match = text.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
      let year, month, day;
      if (match) [, year, month, day] = match.map(Number);
      else {
        match = text.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
        if (match) [, month, day, year] = match.map(Number);
      }
      if (match) {
        const timestamp = Date.UTC(year, month - 1, day), date = new Date(timestamp);
        return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
          ? timestamp / 86400000 : NaN;
      }
      const date = Date.parse(text);
      return Number.isFinite(date) ? Math.floor(date / 86400000) : NaN;
    };
    const priority = (type) => {
      const value = String(type || '').toLowerCase();
      return value.includes('emergency') ? 100 : value.includes('urgent') ? 80 : value.includes('newborn') ? 70 : value.includes('elective') ? 50 : 60;
    };
    const patients = rows.slice(1).map((data, i) => {
      const rawWeight = wi >= 0 ? Number(data[wi]) : days(data[di]) - days(data[ai]);
      const weight = wi >= 0 ? Math.round(rawWeight) : rawWeight >= 0 ? Math.max(1, Math.round(rawWeight)) : NaN;
      const value = Math.round(vi >= 0 ? Number(data[vi]) : priority(data[ti]));
      return {
        id: `P${String(i + 1).padStart(3, '0')}`,
        name: ni >= 0 ? data[ni] || `Pasien ${i + 1}` : `Pasien ${i + 1}`,
        weight,
        value,
      };
    });
    const validPatients = patients.filter((p) => Number.isSafeInteger(p.weight) && p.weight > 0 && Number.isSafeInteger(p.value) && p.value > 0 && p.value <= 2000000);
    if (!validPatients.length) throw new Error('Tidak ada data pasien valid di CSV. Periksa tanggal, lama rawat, dan skor prioritas.');
    return { patients: validPatients, skipped: patients.length - validPatients.length };
  }

  function comparisonData(n, W, scenario) {
    if (scenario === 'light') return Array.from({ length: n }, (_, i) => ({ id: `P${i + 1}`, name: 'Kasus ringan', weight: W + 1, value: 60 }));
    if (scenario === 'dense') return Array.from({ length: n }, (_, i) => ({ id: `P${i + 1}`, name: 'Kasus padat', weight: 1, value: 60 }));
    return imported ? imported.slice(0, n) : demoData(n);
  }

  function iterative(items, W) {
    const n = items.length;
    const dp = Array.from({ length: n + 1 }, () => new Int32Array(W + 1));
    let operations = 0;
    for (let i = 1; i <= n; i++) {
      const { weight, value } = items[i - 1];
      for (let c = 0; c <= W; c++) {
        dp[i][c] = weight <= c ? Math.max(dp[i - 1][c], dp[i - 1][c - weight] + value) : dp[i - 1][c];
        operations++;
      }
    }
    const chosen = [];
    for (let i = n, c = W; i > 0; i--) {
      if (dp[i][c] !== dp[i - 1][c]) { chosen.push(i - 1); c -= items[i - 1].weight; }
    }
    return { value: dp[n][W], chosen: chosen.reverse(), operations };
  }

  // 0/1 Knapsack rekursif top-down dengan memo: paling banyak n·(W+1) state.
  function recursive(items, W) {
    const n = items.length;
    const memo = Array.from({ length: n + 1 }, () => new Int32Array(W + 1).fill(-1));
    let operations = 0;
    function best(i, c) {
      if (i === n || c === 0) return 0;
      if (memo[i][c] !== -1) return memo[i][c];
      operations++;
      const item = items[i];
      const skip = best(i + 1, c);
      const take = item.weight <= c ? item.value + best(i + 1, c - item.weight) : -1;
      return (memo[i][c] = Math.max(skip, take));
    }
    const value = best(0, W), chosen = [];
    for (let i = 0, c = W; i < n && c > 0; i++) {
      if (best(i, c) !== best(i + 1, c)) { chosen.push(i); c -= items[i].weight; }
    }
    return { value, chosen, operations };
  }

  function inputs() {
    const size = $('size'), capacity = $('capacity');
    const maxN = imported ? imported.length : 1000;
    const n = Math.max(1, Math.min(maxN, Number.parseInt(size.value, 10) || 36));
    const W = Math.max(5, Math.min(200, Number.parseInt(capacity.value, 10) || 90));
    size.min = '1'; size.max = String(maxN); size.value = n; capacity.value = W;
    return { n, W, items: imported ? imported.slice(0, n) : demoData(n) };
  }

  function measure(fn, items, W) {
    fn(items, W); // pemanasan agar pemanggilan pertama tidak mendominasi waktu.
    let result, total = 0;
    for (let i = 0; i < 5; i++) {
      const start = performance.now(); result = fn(items, W); total += performance.now() - start;
    }
    return { ...result, ms: total / 5 };
  }

  function renderPatients(items, result) {
    const selected = new Set(result.chosen);
    const shown = items.slice(0, 500);
    $('patientNote').textContent = items.length > shown.length ? `Menampilkan 500 dari ${items.length.toLocaleString('id-ID')} pasien agar tabel tetap ringan.` : `${items.length.toLocaleString('id-ID')} pasien ditampilkan.`;
    $('patients').innerHTML = shown.map((p, i) => `<tr><td>${p.id}</td><td>${p.name.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])}</td><td class="num">${p.weight}</td><td class="num">${p.value}</td><td>${selected.has(i) ? 'Dialokasikan' : 'Tidak dipilih'}</td></tr>`).join('');
  }

  function solve() {
    const { W, items } = inputs();
    const method = $('method').value;
    const result = measure(method === 'recursive' ? recursive : iterative, items, W);
    const used = result.chosen.reduce((sum, i) => sum + items[i].weight, 0);
    $('total').textContent = result.value.toLocaleString('id-ID');
    $('used').textContent = `${used} / ${W}`;
    $('count').textContent = result.chosen.length;
    $('countNote').textContent = `dari ${items.length} pasien`;
    $('ops').textContent = `${result.operations.toLocaleString('id-ID')} operasi dasar`;
    $('time').textContent = result.ms.toFixed(3).replace('.', ',');
    $('chosenLabel').textContent = method === 'recursive' ? 'Rekursif + memo' : 'Iteratif bottom-up';
    renderPatients(items, result);
    $('status').textContent = `Solusi ${method === 'recursive' ? 'rekursif bermemoisasi' : 'iteratif'} selesai; ${result.operations.toLocaleString('id-ID')} state dihitung.`;
  }

  function draw(points, W) {
    const canvas = $('chart'), box = canvas.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
    canvas.width = Math.max(1, Math.round(box.width * dpr));
    canvas.height = Math.max(1, Math.round(box.height * dpr));
    const ctx = canvas.getContext('2d'); ctx.scale(dpr, dpr);
    const width = box.width, height = box.height, pad = { l: 54, r: 12, t: 12, b: 30 };
    const plotW = Math.max(1, width - pad.l - pad.r), plotH = Math.max(1, height - pad.t - pad.b);
    const maxX = Math.max(1, ...points.map((p) => p.n));
    const maxY = Math.max(0.01, ...points.flatMap((p) => [p.iter, p.rec])) * 1.15;
    ctx.clearRect(0, 0, width, height); ctx.font = '11px system-ui'; ctx.fillStyle = colors.text;
    for (let i = 0; i <= 4; i++) {
      const y = pad.t + plotH * i / 4;
      ctx.strokeStyle = colors.grid; ctx.beginPath(); ctx.moveTo(pad.l, y); ctx.lineTo(width - pad.r, y); ctx.stroke();
      ctx.textAlign = 'right'; ctx.fillText((maxY * (1 - i / 4)).toFixed(maxY < 1 ? 2 : 1), pad.l - 7, y + 4);
    }
    for (const [key, color] of [['iter', colors.iterative], ['rec', colors.recursive]]) {
      ctx.beginPath(); ctx.strokeStyle = color; ctx.lineWidth = 2.5;
      points.forEach((p, i) => {
        const x = pad.l + plotW * p.n / maxX, y = pad.t + plotH * (1 - p[key] / maxY);
        i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      });
      ctx.stroke();
      points.forEach((p) => {
        const x = pad.l + plotW * p.n / maxX, y = pad.t + plotH * (1 - p[key] / maxY);
        ctx.beginPath(); ctx.fillStyle = color; ctx.arc(x, y, 3, 0, Math.PI * 2); ctx.fill();
      });
    }
    ctx.fillStyle = colors.text; ctx.textAlign = 'center'; ctx.fillText('Jumlah pasien (n)', pad.l + plotW / 2, height - 3);
    ctx.save(); ctx.translate(12, pad.t + plotH / 2); ctx.rotate(-Math.PI / 2);
    ctx.fillText('Waktu (ms)', 0, 0); ctx.restore();
    $('chartNote').textContent = `Kapasitas ${W} bed-day · waktu rata-rata 5 pengukuran dalam milidetik.`;
  }

  function compare() {
    const { n, W } = inputs(), scenario = $('scenario').value;
    const sizes = [...new Set(Array.from({ length: 9 }, (_, i) => Math.max(1, Math.round(n ** (i / 8)))))];
    const points = sizes.map((size) => {
      const items = comparisonData(size, W, scenario);
      const iter = measure(iterative, items, W), rec = measure(recursive, items, W);
      if (iter.value !== rec.value) throw new Error(`Hasil algoritma berbeda pada n=${size}.`);
      return { n: size, iter: iter.ms, rec: rec.ms, iterOps: iter.operations, recOps: rec.operations };
    });
    lastPoints = points;
    $('bench').innerHTML = points.map((p) => `<tr><td>${p.n}</td><td class="num">${p.iter.toFixed(4).replace('.', ',')}</td><td class="num">${p.rec.toFixed(4).replace('.', ',')}</td><td class="num">${p.iterOps.toLocaleString('id-ID')}</td><td class="num">${p.recOps.toLocaleString('id-ID')}</td></tr>`).join('');
    draw(points, W);
    $('chartCapacity').textContent = `Kapasitas tetap ${W} bed-day pada setiap ukuran input.`;
    $('scenarioNote').textContent = `${scenarioText(scenario)} Sumbu X = jumlah pasien (n); sumbu Y = waktu rata-rata (ms). Setiap titik adalah rata-rata 5 pengukuran; nilainya sama dengan tabel.`;
    $('status').textContent = 'Perbandingan iteratif dan rekursif selesai.';
  }

  function scenarioText(value) {
    return value === 'light'
      ? 'Kasus ringan memoization: lama rawat melebihi kapasitas sehingga sedikit state dihitung.'
      : value === 'dense'
        ? 'Kasus padat memoization: lama rawat satu bed-day sehingga banyak state kapasitas dicapai.'
        : 'Data memakai pasien yang dipilih (CSV atau simulasi).';
  }

  $('settingsForm').addEventListener('submit', (event) => event.preventDefault());
  $('solve').addEventListener('click', solve);
  $('compare').addEventListener('click', compare);
  $('method').addEventListener('change', solve);
  $('scenario').addEventListener('change', () => {
    $('scenarioHelp').textContent = scenarioText($('scenario').value);
  });
  $('loadCsv').addEventListener('click', async () => {
    const file = $('csv').files[0], previous = imported;
    if (!file) {
      $('status').textContent = 'Pilih file CSV terlebih dahulu, lalu klik Muat dataset CSV.';
      return;
    }
    try {
      const parsed = parseCSV(await file.text());
      imported = parsed.patients.slice(0, 1000);
      $('size').value = Math.min(36, imported.length);
      const notes = [];
      if (parsed.skipped) notes.push(`${parsed.skipped} baris tidak valid dilewati`);
      if (parsed.patients.length > imported.length) notes.push(`dibatasi ${imported.length} dari ${parsed.patients.length.toLocaleString('id-ID')} pasien`);
      $('datasetStatus').classList.add('active');
      $('datasetStatus').textContent = `${file.name} · ${imported.length.toLocaleString('id-ID')} pasien dimuat${notes.length ? ` · ${notes.join(' · ')}` : ''}`;
      solve(); compare();
      $('status').textContent = `Dataset CSV berhasil dimuat. ${imported.length.toLocaleString('id-ID')} pasien siap digunakan.`;
    } catch (error) {
      imported = previous;
      $('status').textContent = `CSV tidak dapat dimuat: ${error.message}${previous ? ' Dataset aktif sebelumnya tetap digunakan.' : ''}`;
      if (!previous) {
        $('datasetStatus').classList.remove('active');
        $('datasetStatus').textContent = 'Data simulasi aktif.';
      }
    }
  });

  let resizeTimer;
  window.addEventListener('resize', () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(() => { if (lastPoints.length) draw(lastPoints, Number($('capacity').value)); }, 180); });
  solve(); compare();
})();
