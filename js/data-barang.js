const tbody = document.getElementById("tbody-barang");
const inputCari = document.getElementById("cari");
const pilihKategori = document.getElementById("filter-kategori");
const modal = document.getElementById("modal");
const form = document.getElementById("form-barang");
let kodeDiedit = null; // null = mode tambah

// [FUNGSI UTAMA] Menyaring data barang, merender tabel, dan menghitung ringkasan stok
function tampilkan() {
  const kata = inputCari.value.toLowerCase();
  const kat = pilihKategori.value;

  const hasil = dataBarang.filter(function (b) {
    const cocokKata = b.nama.toLowerCase().includes(kata) || b.kode.toLowerCase().includes(kata);
    const cocokKat = kat === "" || b.kategori === kat;
    return cocokKata && cocokKat;
  });

  tbody.innerHTML = hasil.map(function (b) {
    const rendah = b.stok < b.min;
    return `
      <tr>
        <td>${b.kode}</td>
        <td>${b.nama}</td>
        <td>${b.kategori}</td>
        <td class="${rendah ? "rendah" : ""}">${b.stok.toLocaleString("id-ID")}${rendah ? " (rendah)" : ""}</td>
        <td>${b.satuan}</td>
        <td>
          <button class="btn-kecil" onclick="lihatRiwayat('${b.kode}')">Riwayat</button>
          <button class="btn-kecil" onclick="editBarang('${b.kode}')">Edit</button>
          <button class="btn-kecil btn-bahaya" onclick="hapusBarang('${b.kode}')">Hapus</button>
        </td>
      </tr>`;
  }).join("");

  if (hasil.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" style="text-align:center">Barang tidak ditemukan</td></tr>';
  }

  document.getElementById("info-jumlah").textContent =
    "Menampilkan " + hasil.length + " dari " + dataBarang.length + " barang";

  // Ringkasan kartu statistik atas
  document.getElementById("sum-jenis").textContent = dataBarang.length;
  document.getElementById("sum-stok").textContent =
    dataBarang.reduce(function (t, b) { return t + b.stok; }, 0).toLocaleString("id-ID");
  document.getElementById("sum-rendah").textContent =
    dataBarang.filter(function (b) { return b.stok < b.min; }).length;
}

// [KARTU STOK / AUDIT TRAIL] Menampilkan asal-usul stok dalam kotak putih solid + tombol silang (X)
function lihatRiwayat(kode) {
  const b = dataBarang.find(function (x) { return x.kode === kode; });
  if (!b) return;

  // Ambil riwayat barang masuk & keluar untuk barang ini dari data.js
  const listMasuk = (typeof dataMasuk !== "undefined" ? dataMasuk : []).filter(function (m) {
    return m.kode === kode || m.nama === b.nama;
  });
  const listKeluar = (typeof dataKeluar !== "undefined" ? dataKeluar : []).filter(function (k) {
    return k.kode === kode || k.nama === b.nama;
  });

  const totalMasuk = listMasuk.reduce(function (t, m) { return t + Number(m.jumlah); }, 0);
  const totalKeluar = listKeluar.reduce(function (t, k) { return t + Number(k.jumlah); }, 0);
  const stokAwal = Math.max(0, b.stok - totalMasuk + totalKeluar);

  // Buat container modal riwayat secara otomatis jika belum ada di HTML
  let modalRiwayat = document.getElementById("modal-riwayat-stok");
  if (!modalRiwayat) {
    modalRiwayat = document.createElement("div");
    modalRiwayat.id = "modal-riwayat-stok";
    modalRiwayat.className = "modal";
    // Klik area gelap di luar kotak untuk menutup modal
    modalRiwayat.addEventListener("click", function (e) {
      if (e.target === modalRiwayat) {
        modalRiwayat.classList.remove("buka");
      }
    });
    document.body.appendChild(modalRiwayat);
  }

  const barisMasuk = listMasuk.map(function (m) {
    const sumber = m.supplier ? " dari Supplier: <strong>" + m.supplier + "</strong>" : "";
    return `<li><span style="color:#166534;font-weight:600;">+${m.jumlah} ${b.satuan}</span> (${m.no}${sumber}) • <small>${m.tanggal}</small></li>`;
  }).join("");

  const barisKeluar = listKeluar.map(function (k) {
    const ket = k.tujuan || k.keterangan ? " (" + (k.tujuan || k.keterangan) + ")" : "";
    return `<li><span style="color:#991b1b;font-weight:600;">-${k.jumlah} ${b.satuan}</span> (${k.no}${ket}) • <small>${k.tanggal}</small></li>`;
  }).join("");

  modalRiwayat.innerHTML = `
    <div class="modal-isi kartu" style="max-width:500px;background:#ffffff;padding:24px;border-radius:12px;box-shadow:0 20px 25px -5px rgba(0,0,0,0.2);">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;margin-bottom:14px;">
        <div>
          <h3 style="margin:0 0 4px 0;font-size:18px;font-weight:700;color:#111827;">Kartu Stok: ${b.nama} (${b.kode})</h3>
          <p style="margin:0;font-size:13px;color:#6b7280;">Rincian asal-usul total stok saat ini</p>
        </div>
        <button type="button" aria-label="Tutup modal"
          onclick="document.getElementById('modal-riwayat-stok').classList.remove('buka')"
          style="background:#f3f4f6;border:none;border-radius:8px;width:32px;height:32px;font-size:20px;line-height:1;color:#374151;cursor:pointer;display:flex;align-items:center;justify-content:center;">
          &times;
        </button>
      </div>

      <div style="background:#f8fafc;border:1px solid #e5e7eb;border-radius:8px;padding:14px;margin-bottom:14px;font-size:14px;">
        <div style="display:flex;justify-content:space-between;margin-bottom:6px;">
          <span style="color:#374151;">Stok Awal / Input Master:</span>
          <strong style="color:#111827;">${stokAwal.toLocaleString("id-ID")} ${b.satuan}</strong>
        </div>
        <div style="display:flex;justify-content:space-between;margin-bottom:6px;color:#166534;">
          <span>Total Barang Masuk (Supplier):</span>
          <strong>+${totalMasuk.toLocaleString("id-ID")} ${b.satuan}</strong>
        </div>
        <div style="display:flex;justify-content:space-between;margin-bottom:8px;color:#991b1b;">
          <span>Total Barang Keluar:</span>
          <strong>-${totalKeluar.toLocaleString("id-ID")} ${b.satuan}</strong>
        </div>
        <div style="display:flex;justify-content:space-between;border-top:1px solid #d1d5db;padding-top:8px;font-size:15px;color:#111827;">
          <span><strong>Total Stok Tersedia:</strong></span>
          <strong>${b.stok.toLocaleString("id-ID")} ${b.satuan}</strong>
        </div>
      </div>

      <div style="max-height:180px;overflow-y:auto;font-size:13px;margin-bottom:16px;color:#374151;">
        <strong style="display:block;margin-bottom:6px;color:#111827;">Log Transaksi Barang Ini:</strong>
        <ul style="padding-left:18px;margin:0;display:flex;flex-direction:column;gap:6px;">
          ${barisMasuk || barisKeluar ? barisMasuk + barisKeluar : "<li style='color:#6b7280;'>Belum ada transaksi masuk/keluar tercatat.</li>"}
        </ul>
      </div>

      <div style="text-align:right;">
        <button type="button" class="btn" onclick="document.getElementById('modal-riwayat-stok').classList.remove('buka')">Tutup</button>
      </div>
    </div>
  `;

  modalRiwayat.classList.add("buka");
}

function bukaModal() {
  modal.classList.add("buka");
}
function tutupModal() {
  modal.classList.remove("buka");
  form.reset();
  kodeDiedit = null;
}

document.getElementById("btn-tambah").addEventListener("click", function () {
  document.getElementById("judul-modal").textContent = "Tambah barang";
  document.getElementById("f-kode").disabled = false;
  bukaModal();
});
document.getElementById("btn-batal").addEventListener("click", tutupModal);

form.addEventListener("submit", function (e) {
  e.preventDefault();
  const barang = {
    kode: document.getElementById("f-kode").value.trim(),
    nama: document.getElementById("f-nama").value.trim(),
    kategori: document.getElementById("f-kategori").value,
    stok: Number(document.getElementById("f-stok").value),
    satuan: document.getElementById("f-satuan").value.trim(),
    min: Number(document.getElementById("f-min").value)
  };

  if (kodeDiedit) {
    const i = dataBarang.findIndex(function (b) { return b.kode === kodeDiedit; });
    dataBarang[i] = barang;
  } else {
    const sudahAda = dataBarang.some(function (b) { return b.kode === barang.kode; });
    if (sudahAda) { alert("Kode barang sudah dipakai!"); return; }
    dataBarang.push(barang);
  }

  simpanBarang();
  tutupModal();
  tampilkan();
});

function editBarang(kode) {
  const b = dataBarang.find(function (x) { return x.kode === kode; });
  kodeDiedit = kode;
  document.getElementById("judul-modal").textContent = "Edit barang";
  document.getElementById("f-kode").value = b.kode;
  document.getElementById("f-kode").disabled = true;
  document.getElementById("f-nama").value = b.nama;
  document.getElementById("f-kategori").value = b.kategori;
  document.getElementById("f-stok").value = b.stok;
  document.getElementById("f-satuan").value = b.satuan;
  document.getElementById("f-min").value = b.min;
  bukaModal();
}

function hapusBarang(kode) {
  if (confirm("Hapus barang " + kode + "?")) {
    dataBarang = dataBarang.filter(function (b) { return b.kode !== kode; });
    simpanBarang();
    tampilkan();
  }
}

inputCari.addEventListener("input", tampilkan);
pilihKategori.addEventListener("change", tampilkan);

// Jalankan pertama kali saat halaman dibuka
tampilkan();