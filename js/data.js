/* ===== Sistem Notifikasi Real-Time (Otomatis di Semua Halaman Admin) ===== */
let daftarNotifikasi = JSON.parse(localStorage.getItem("daftarNotifikasi")) || [];

function simpanNotifikasi() {
  localStorage.setItem("daftarNotifikasi", JSON.stringify(daftarNotifikasi));
  renderWidgetNotifikasi();
}

function tambahNotifikasi(judul, detail) {
  const waktu = new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
  daftarNotifikasi.unshift({
    id: Date.now(),
    judul: judul,
    detail: detail,
    waktu: tanggalHariIni() + " • " + waktu,
    dibaca: false
  });
  if (daftarNotifikasi.length > 20) daftarNotifikasi.pop(); // batasi maks 20 riwayat
  simpanNotifikasi();
}

function bersihkanNotifikasi() {
  daftarNotifikasi = [];
  simpanNotifikasi();
}

function renderWidgetNotifikasi() {
  const headerKanan = document.querySelector(".header-kanan");
  if (!headerKanan) return;

  // Cari elemen span pertama ("Notifikasi (x)") di header kanan
  const spanLama = headerKanan.querySelector("span");
  if (!spanLama) return;

  // Ganti span statis dengan tombol + panel dropdown notifikasi jika belum terpasang
  let pembungkus = document.getElementById("notif-wrapper");
  if (!pembungkus) {
    pembungkus = document.createElement("div");
    pembungkus.id = "notif-wrapper";
    pembungkus.style.position = "relative";
    pembungkus.style.display = "inline-block";
    spanLama.replaceWith(pembungkus);

    // Tutup panel jika klik di luar area notifikasi
    document.addEventListener("click", function (e) {
      const panel = document.getElementById("panel-notifikasi");
      if (panel && !pembungkus.contains(e.target)) {
        panel.style.display = "none";
      }
    });
  }

  const jumlahBaru = daftarNotifikasi.filter(function (n) { return !n.dibaca; }).length;
  const badgeAngka = jumlahBaru > 0
    ? `<span style="background:#dc2626;color:#fff;font-size:11px;font-weight:700;padding:1px 6px;border-radius:999px;margin-left:4px;">${jumlahBaru}</span>`
    : `<span style="color:#6b7280;margin-left:2px;">(0)</span>`;

  const isiList = daftarNotifikasi.length > 0
    ? daftarNotifikasi.map(function (n) {
        return `
          <div style="padding:10px 12px;border-bottom:1px solid #f3f4f6;background:${n.dibaca ? "#ffffff" : "#eff6ff"};">
            <div style="font-size:12px;font-weight:700;color:#111827;">${n.judul}</div>
            <div style="font-size:12px;color:#374151;margin-top:2px;">${n.detail}</div>
            <div style="font-size:11px;color:#6b7280;margin-top:4px;">${n.waktu}</div>
          </div>`;
      }).join("")
    : `<div style="padding:18px 12px;text-align:center;font-size:12px;color:#6b7280;">Belum ada notifikasi aktivitas baru.</div>`;

  pembungkus.innerHTML = `
    <button type="button" id="btn-toggle-notif" style="background:none;border:none;font:inherit;color:inherit;cursor:pointer;display:inline-flex;align-items:center;padding:4px 6px;border-radius:6px;">
      Notifikasi ${badgeAngka}
    </button>
    <div id="panel-notifikasi" style="display:none;position:absolute;right:0;top:120%;width:310px;background:#ffffff;border:1px solid #e5e7eb;border-radius:10px;box-shadow:0 12px 24px rgba(0,0,0,0.14);z-index:50;overflow:hidden;text-align:left;">
      <div style="display:flex;justify-content:space-between;align-items:center;padding:10px 12px;background:#f8fafc;border-bottom:1px solid #e5e7eb;">
        <strong style="font-size:13px;color:#111827;">Notifikasi Sistem</strong>
        ${daftarNotifikasi.length > 0 ? `<button type="button" onclick="bersihkanNotifikasi()" style="background:none;border:none;color:#2563eb;font-size:11px;font-weight:600;cursor:pointer;">Hapus semua</button>` : ""}
      </div>
      <div style="max-height:260px;overflow-y:auto;">
        ${isiList}
      </div>
    </div>
  `;

  document.getElementById("btn-toggle-notif").addEventListener("click", function () {
    const panel = document.getElementById("panel-notifikasi");
    const sedangBuka = panel.style.display === "block";
    panel.style.display = sedangBuka ? "none" : "block";

    // Tandai semua sebagai sudah dibaca saat panel dibuka
    if (!sedangBuka && jumlahBaru > 0) {
      daftarNotifikasi.forEach(function (n) { n.dibaca = true; });
      localStorage.setItem("daftarNotifikasi", JSON.stringify(daftarNotifikasi));
      const badge = this.querySelector("span");
      if (badge) {
        badge.style.background = "transparent";
        badge.style.color = "#6b7280";
        badge.style.fontWeight = "400";
        badge.textContent = "(0)";
      }
    }
  });
}

document.addEventListener("DOMContentLoaded", renderWidgetNotifikasi);


/* ===== Barang ===== */
const barangAwal = [];
let dataBarang = JSON.parse(localStorage.getItem("dataBarang")) || barangAwal;
let jumlahBarangSebelumnya = dataBarang.length;

function simpanBarang() {
  localStorage.setItem("dataBarang", JSON.stringify(dataBarang));
  if (dataBarang.length > jumlahBarangSebelumnya) {
    const baru = dataBarang[dataBarang.length - 1];
    tambahNotifikasi("Master Barang Ditambahkan", `${baru.nama} (${baru.kode}) • Stok awal: ${baru.stok} ${baru.satuan}`);
  }
  jumlahBarangSebelumnya = dataBarang.length;
}


/* ===== Supplier ===== */
const supplierAwal = [];
let dataSupplier = JSON.parse(localStorage.getItem("dataSupplier")) || supplierAwal;
let jumlahSupplierSebelumnya = dataSupplier.length;

function simpanSupplier() {
  localStorage.setItem("dataSupplier", JSON.stringify(dataSupplier));
  if (dataSupplier.length > jumlahSupplierSebelumnya) {
    const baru = dataSupplier[dataSupplier.length - 1];
    const namaSup = baru.nama || baru.perusahaan || "Supplier Baru";
    tambahNotifikasi("Supplier Baru Terdaftar", `${namaSup} berhasil ditambahkan ke daftar pemasok.`);
  }
  jumlahSupplierSebelumnya = dataSupplier.length;
}


/* ===== Transaksi barang masuk ===== */
const masukAwal = [];
let dataMasuk = JSON.parse(localStorage.getItem("dataMasuk")) || masukAwal;
let jumlahMasukSebelumnya = dataMasuk.length;

function simpanMasuk() {
  localStorage.setItem("dataMasuk", JSON.stringify(dataMasuk));
  if (dataMasuk.length > jumlahMasukSebelumnya) {
    const baru = dataMasuk[0] || dataMasuk[dataMasuk.length - 1];
    const asal = baru.supplier ? ` dari ${baru.supplier}` : "";
    tambahNotifikasi("Barang Masuk Gudang", `+${baru.jumlah} ${baru.satuan || ""} ${baru.nama}${asal}`);
  }
  jumlahMasukSebelumnya = dataMasuk.length;
}


/* ===== Fungsi bantu ===== */
function tanggalHariIni() {
  const bulan = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
  const d = new Date();
  const hari = String(d.getDate()).padStart(2, "0");
  return hari + " " + bulan[d.getMonth()] + " " + d.getFullYear();
}

// bikin nomor berikutnya, contoh: nomorBerikut("BM", dataMasuk) -> "BM-0001"
function nomorBerikut(awalan, daftar) {
  let terbesar = 0;
  daftar.forEach(function (t) {
    const angka = parseInt(t.no.split("-")[1], 10);
    if (angka > terbesar) terbesar = angka;
  });
  return awalan + "-" + String(terbesar + 1).padStart(4, "0");
}


/* ===== Transaksi barang keluar ===== */
const keluarAwal = [];
let dataKeluar = JSON.parse(localStorage.getItem("dataKeluar")) || keluarAwal;
let jumlahKeluarSebelumnya = dataKeluar.length;

function simpanKeluar() {
  localStorage.setItem("dataKeluar", JSON.stringify(dataKeluar));
  if (dataKeluar.length > jumlahKeluarSebelumnya) {
    const baru = dataKeluar[0] || dataKeluar[dataKeluar.length - 1];
    tambahNotifikasi("Barang Keluar Gudang", `-${baru.jumlah} ${baru.satuan || ""} ${baru.nama}`);
  }
  jumlahKeluarSebelumnya = dataKeluar.length;
}


/* ===== Distribusi / pengiriman ===== */
const distribusiAwal = [];
let dataDistribusi = JSON.parse(localStorage.getItem("dataDistribusi")) || distribusiAwal;
let jumlahDistribusiSebelumnya = dataDistribusi.length;

function simpanDistribusi() {
  localStorage.setItem("dataDistribusi", JSON.stringify(dataDistribusi));
  if (dataDistribusi.length > jumlahDistribusiSebelumnya) {
    const baru = dataDistribusi[0];
    tambahNotifikasi("Jadwal Pengiriman Baru", `${baru.no}: ${baru.nama} (${baru.jumlah} ${baru.satuan}) ke ${baru.tujuan}`);
  }
  jumlahDistribusiSebelumnya = dataDistribusi.length;
}