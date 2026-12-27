// ===== Data layanan (harga contoh, ganti sesuai keinginan) =====
const services = [
  {
    id: 1,
    name: "Cuci Kiloan",
    price: 7000,
    unit: "kg",
    icon: "fas fa-soap",
    desc: "Cuci bersih dan dikeringkan, dilipat rapi",
  },
  {
    id: 2,
    name: "Cuci + Setrika",
    price: 9000,
    unit: "kg",
    icon: "fas fa-temperature-high",
    desc: "Cuci bersih, dikeringkan, dan disetrika rapi",
  },
  {
    id: 3,
    name: "Setrika Saja",
    price: 6000,
    unit: "kg",
    icon: "fas fa-wind",
    desc: "Setrika pakaian kering, dilipat rapi",
  },
  {
    id: 4,
    name: "Selimut",
    price: 25000,
    unit: "pcs",
    icon: "fas fa-bed",
    desc: "Cuci selimut tebal sampai bersih dan lembut",
  },
];

//Batas jumlah per pesanan (kg atau pcs)
const MAX_QUANTITY = 100;

// Fast Wash = harga reguler dikali 1.5 (+50%)
const FAST_WASH_MULTIPLIER = 1.5;

// Nomor WhatsApp untuk pesanan (format 62..., tanpa + atau 0 di depan).
// Ganti dengan nomor khusus demo supaya nomor pribadi tidak ikut tersebar.
const PHONE_NUMBER = "6285213467890";

// ===== Menu hamburger (sama seperti di Kopi Senja) =====
function toggleMenu() {
  document.querySelector(".nav-links").classList.toggle("active");
}

// ===== Format rupiah =====
function formatRupiah(angka) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(angka);
}

// ===== LANGKAH 2 (tugasmu): tampilkan kartu layanan dari array services =====
// Tips: mirip renderMenu() di Kopi Senja. Target: elemen #serviceGrid.
// Setelah jalan, hapus 4 kartu manual di index.html.
function renderServices() {
  const grid = document.getElementById("serviceGrid");
  grid.innerHTML = ""; // kosongkan dulu

  services.forEach(function (service) {
    grid.innerHTML += `
      <div class="service-card">
        <i class="${service.icon}"></i>
        <h3>${service.name}</h3>
        <p>${service.desc}</p>
        <span class="price">${formatRupiah(service.price)} / ${service.unit}</span>
      </div>
    `;
  });
}

// TODO

// ===== LANGKAH 3 (tugasmu): hitung harga =====
// Dipanggil dari HTML setiap pilihan atau angka berubah.
// Yang perlu dibaca:
//   - layanan terpilih: #serviceSelect (value = id layanan)
//   - jumlah:           #quantityInput
//   - kecepatan:        input[name="speed"]:checked
// Yang perlu diisi:
//   - total:  #resultTotal (pakai formatRupiah)
//   - pesan:  #errorMsg (kalau jumlah kosong atau kurang dari / sama dengan 0)
function calculate() {
  const serviceID = Number(document.getElementById("serviceSelect").value);
  const rawQty = document.getElementById("quantityInput").value;
  const quantity = parseFloat(rawQty);
  const speed = document.querySelector('input[name="speed"]:checked').value;
  const errorMsg = document.getElementById("errorMsg");
  const resultTotal = document.getElementById("resultTotal");

  if (rawQty === "") {
    errorMsg.innerText = "";
    resultTotal.innerText = formatRupiah(0);
    return 0;
  }

  if (isNaN(quantity) || quantity <= 0) {
    errorMsg.innerText = "Jumlah harus lebih dari 0";
    resultTotal.innerText = formatRupiah(0);
    return 0;
  }

  if (quantity > MAX_QUANTITY) {
    errorMsg.innerText = `Maksimal ${MAX_QUANTITY} per pesanan.`;
    resultTotal.innerText = formatRupiah(0);
    return 0;
  }

  errorMsg.innerText = "";

  const service = services.find(function (s) {
    return s.id === serviceID;
  });

  let total = service.price * quantity;
  if (speed === "express") {
    total = total * FAST_WASH_MULTIPLIER;
  }

  total = Math.round(total); // bulatkan ke Rupiah terdekat
  resultTotal.innerText = formatRupiah(total);
  return total;
}

// ===== LANGKAH 5 (tugasmu): kirim ringkasan ke WhatsApp =====
// Mirip checkoutWhatsApp() di Kopi Senja: susun pesan, lalu buka wa.me.
function orderWhatsApp() {
  const total = calculate();
  if (total === 0) {
    if (document.getElementById("quantityInput").value === "") {
      document.getElementById("errorMsg").innerText =
        "Isi Berat atau Jumlah sebelum memesan.";
    }
    return;
  }

  const serviceID = Number(document.getElementById("serviceSelect").value);
  const quantity = parseFloat(document.getElementById("quantityInput").value);
  const speed = document.querySelector('input[name="speed"]:checked').value;
  const service = services.find(function (s) {
    return s.id === serviceID;
  });

  const message = [
    "Halo, saya ingin memesan:",
    `- layanan: *${service.name}*`,
    `- Jumlah: *${quantity} ${service.unit}*`,
    `- Kecepatan *${speed === "express" ? "Fast Wash" : "Reguler"}*`,
    `- Total: *${formatRupiah(total)}*`,
    "",
    "Terima kasih.",
  ].join("\n");

  const encodedMessage = encodeURIComponent(message);
  const waLink = `https://wa.me/${PHONE_NUMBER}?text=${encodedMessage}`;
  window.open(waLink, "_blank");
}

renderServices();

function limitQuantity(input) {
  let value = input.value.replace(",", "."); // Ganti koma dengan titik
  value = value.replace(/[^0-9.]/g, ""); // Hanya angka dan titik
  const parts = value.split(".");
  if (parts.length > 1) {
    value = parts[0] + "." + parts.slice(1).join("").slice(0, 1); // Hanya satu titik
  }

  input.value = value;
}
