// Memilih satu fakta elektro untuk hari ini dan menyimpannya di data/harian.json.
// Fakta tidak diulang sampai semua fakta sudah pernah muncul.
const fs = require('fs');

const fakta = JSON.parse(fs.readFileSync('data/fakta.json', 'utf8'));
const file = 'data/harian.json';

let data = { riwayat: [] };
try { data = JSON.parse(fs.readFileSync(file, 'utf8')); } catch {}

const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' }).format(new Date());
if (data.riwayat[0] && data.riwayat[0].tanggal === today) {
  console.log('Fakta untuk ' + today + ' sudah ada, tidak ada yang diubah.');
  process.exit(0);
}

const dipakai = new Set(data.riwayat.slice(0, data.riwayat.length % fakta.length).map(r => r.fakta));
const pilihan = fakta.filter(f => !dipakai.has(f));
const fakt = pilihan[Math.floor(Math.random() * pilihan.length)];

data.riwayat.unshift({ tanggal: today, hari_ke: data.riwayat.length + 1, fakta: fakt });
fs.writeFileSync(file, JSON.stringify(data, null, 1) + '\n');
console.log('Hari ke-' + data.riwayat.length + ': ' + fakt);
