let allData = [];
let charts = {};

// Ambil data dari server
fetch('/api/data')
  .then(res => res.json())
  .then(data => {
    allData = data;

    // Ambil semua tahun unik
    const tahunSet = [...new Set(data.map(d => d['Tahun Berangkat']))].sort();
    const tahunSelect = document.getElementById('tahunSelect');

    // Tambahkan opsi "Semua Tahun"
    const optAll = document.createElement('option');
    optAll.value = 'all';
    optAll.text = 'Semua Tahun';
    tahunSelect.appendChild(optAll);

    // Tambahkan opsi tiap tahun
    tahunSet.forEach(t => {
      const opt = document.createElement('option');
      opt.value = t;
      opt.text = t;
      tahunSelect.appendChild(opt);
    });

    // Render chart awal (tahun pertama)
    renderCharts(tahunSet[0]);

    // Event change dropdown
    tahunSelect.addEventListener('change', e => {
      const selectedYear = e.target.value;
      renderCharts(selectedYear);
    });
  })
  .catch(err => console.error(err));

function renderCharts(selectedYear) {
  const colors = [
    '#FF6384','#36A2EB','#FFCE56','#4BC0C0','#9966FF','#FF9F40',
    '#8AFF33','#FF33F6','#33FFF5','#FF5733','#FFA07A','#20B2AA'
  ];

  // Filter data by tahun
  const dataFiltered = selectedYear === 'all' ? allData : allData.filter(d => d['Tahun Berangkat'] == selectedYear);

  // =========================
  // 1. Bar Chart – Jumlah mahasiswa per Kabupaten/Kota
  const labelsKab = [...new Set(dataFiltered.map(d => d['Nama Kabupaten Kota']))];
  const jumlahKab = labelsKab.map(k =>
    dataFiltered.filter(d => d['Nama Kabupaten Kota'] === k)
      .reduce((sum, d) => sum + d['Jumlah Mahasiswa'], 0)
  );

  if (charts.barChartKab) charts.barChartKab.destroy();
  charts.barChartKab = new Chart(document.getElementById('barChartKab'), {
    type: 'bar',
    data: { labels: labelsKab, datasets: [{ label: 'Jumlah Mahasiswa', data: jumlahKab, backgroundColor: colors }] },
    options: {
      responsive: true,
      plugins: {
        title: { display: true, text: `Jumlah Mahasiswa per Kabupaten/Kota (${selectedYear === 'all' ? 'Semua Tahun' : selectedYear})` }
      },
      onClick: (evt, elements) => {
        if (elements.length > 0) {
          const idx = elements[0].index;
          alert(`Kabupaten/Kota: ${labelsKab[idx]}\nJumlah Mahasiswa: ${jumlahKab[idx]}`);
        }
      }
    }
  });

  // =========================
  // 2. Line Chart – Tren jumlah mahasiswa per Tahun (semua tahun)
  const labelsTahun = [...new Set(allData.map(d => d['Tahun Berangkat']))].sort();
  const jumlahTahun = labelsTahun.map(t =>
    allData.filter(d => d['Tahun Berangkat'] === t)
      .reduce((sum, d) => sum + d['Jumlah Mahasiswa'], 0)
  );

  if (charts.lineChartTahun) charts.lineChartTahun.destroy();
  charts.lineChartTahun = new Chart(document.getElementById('lineChartTahun'), {
    type: 'line',
    data: { labels: labelsTahun, datasets: [{ label: 'Jumlah Mahasiswa', data: jumlahTahun, borderColor: '#36A2EB', backgroundColor: 'rgba(54,162,235,0.2)', fill: true }] },
    options: {
      responsive: true,
      plugins: {
        title: { display: true, text: 'Tren Jumlah Mahasiswa per Tahun' }
      }
    }
  });

  // =========================
  // 3. Pie Chart – Jumlah mahasiswa per Negara Tujuan
  const labelsNegara = [...new Set(dataFiltered.map(d => d['Nama Negara']))];
  const jumlahNegara = labelsNegara.map(n =>
    dataFiltered.filter(d => d['Nama Negara'] === n)
      .reduce((sum, d) => sum + d['Jumlah Mahasiswa'], 0)
  );

  if (charts.barChartNegara) charts.barChartNegara.destroy();
  charts.barChartNegara = new Chart(document.getElementById('barChartNegara'), {
    type: 'pie',
    data: { labels: labelsNegara, datasets: [{ data: jumlahNegara, backgroundColor: colors }] },
    options: {
      responsive: true,
      plugins: {
        title: { display: true, text: `Jumlah Mahasiswa per Negara (${selectedYear === 'all' ? 'Semua Tahun' : selectedYear})` },
        tooltip: {
          callbacks: {
            label: function(context) {
              return `${context.label}: ${context.parsed} mahasiswa`;
            }
          }
        }
      },
      onClick: (evt, elements) => {
        if(elements.length > 0){
          const idx = elements[0].index;
          alert(`Negara: ${labelsNegara[idx]}\nJumlah Mahasiswa: ${jumlahNegara[idx]}`);
        }
      }
    }
  });

  // =========================
  // 4. Horizontal Bar Chart – Jumlah mahasiswa per Universitas
  const labelsUniv = [...new Set(dataFiltered.map(d => d['Nama Universitas']))];
  const jumlahUniv = labelsUniv.map(u =>
    dataFiltered.filter(d => d['Nama Universitas'] === u)
      .reduce((sum, d) => sum + d['Jumlah Mahasiswa'], 0)
  );

  if (charts.barChartUniv) charts.barChartUniv.destroy();
  charts.barChartUniv = new Chart(document.getElementById('barChartUniv'), {
    type: 'bar',
    data: { labels: labelsUniv, datasets: [{ label: 'Jumlah Mahasiswa', data: jumlahUniv, backgroundColor: colors }] },
    options: {
      indexAxis: 'y',
      responsive: true,
      plugins: {
        title: { display: true, text: `Jumlah Mahasiswa per Universitas (${selectedYear === 'all' ? 'Semua Tahun' : selectedYear})` }
      },
      onClick: (evt, elements) => {
        if(elements.length > 0){
          const idx = elements[0].index;
          alert(`Universitas: ${labelsUniv[idx]}\nJumlah Mahasiswa: ${jumlahUniv[idx]}`);
        }
      }
    }
  });

  // =========================
  // 5. Stacked Bar Chart – Jumlah mahasiswa per Kabupaten/Kota per Tahun
  const labelsKabAll = [...new Set(allData.map(d => d['Nama Kabupaten Kota']))];
  const datasetsStacked = labelsTahun.map((t, i) => ({
    label: t,
    data: labelsKabAll.map(k =>
      allData.filter(d => d['Nama Kabupaten Kota'] === k && d['Tahun Berangkat'] === t)
        .reduce((sum, d) => sum + d['Jumlah Mahasiswa'], 0)
    ),
    backgroundColor: colors[i % colors.length]
  }));

  if (charts.stackedBarChartKabTahun) charts.stackedBarChartKabTahun.destroy();
  charts.stackedBarChartKabTahun = new Chart(document.getElementById('stackedBarChartKabTahun'), {
    type: 'bar',
    data: { labels: labelsKabAll, datasets: datasetsStacked },
    options: {
      responsive: true,
      plugins: { title: { display: true, text: 'Jumlah Mahasiswa per Kabupaten/Kota per Tahun' } },
      scales: { x: { stacked: true }, y: { stacked: true } }
    }
  });
}
