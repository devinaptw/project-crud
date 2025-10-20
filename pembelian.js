const pembelianRef = db.ref("pembelian");
const modal = new bootstrap.Modal(document.getElementById("pembelianModal"));
const form = document.getElementById("pembelianForm");
const pembelianList = document.getElementById("pembelianList");
const pembelianIdField = document.getElementById("pembelianId");

function formatRupiah(angka) {
	return "Rp " + Number(angka).toLocaleString("id-ID");
}

function resetForm() {
	form.reset();
	document.getElementById("pembelianModalLabel").textContent = "Tambah Pembelian Baru";
	pembelianIdField.value = "";
}

pembelianRef.on("value", (snapshot) => {
	pembelianList.innerHTML = "";
	if (!snapshot.exists()) {
		pembelianList.innerHTML = `<tr><td colspan="7" class="text-muted">Belum ada data pembelian</td></tr>`;
		return;
	}

	snapshot.forEach((child) => {
		const data = child.val();
		const id = child.key;

		pembelianList.innerHTML += `
      <tr>
        <td class="fw-semibold">${data.namaPelanggan}</td>
        <td>${data.namaMenu}</td>
        <td>${data.porsi}</td>
        <td>${formatRupiah(data.hargaSatuan)}</td>
        <td>${data.jumlahBeli}</td>
        <td>${formatRupiah(data.hargaTotal)}</td>
        <td>
          <button class="btn btn-warning btn-sm me-1" onclick="editPembelian('${id}')">Edit</button>
          <button class="btn btn-danger btn-sm" onclick="deletePembelian('${id}')">Hapus</button>
        </td>
      </tr>
    `;
	});
});

form.addEventListener("submit", (e) => {
	e.preventDefault();

	const id = pembelianIdField.value;
	const namaPelanggan = document.getElementById("namaPelanggan").value.trim();
	const namaMenu = document.getElementById("namaMenu").value;
	const porsi = document.getElementById("porsi").value;
	const hargaSatuan =
		parseInt(document.getElementById("hargaSatuan").value) || 0;
	const jumlahBeli = parseInt(document.getElementById("jumlahBeli").value) || 0;
	const hargaTotal = parseInt(document.getElementById("hargaTotal").value) || 0;

	if (!namaPelanggan || !namaMenu || !hargaSatuan || !porsi || !jumlahBeli || !hargaTotal) {
		alert("Mohon Lengkapi Data!");
		return;
	}

	const pembelianData = {
		namaPelanggan,
		namaMenu,
		porsi,
		hargaSatuan,
		jumlahBeli,
		hargaTotal,
	};

	if (id) {
		db.ref("pembelian/" + id)
			.update({
				...pembelianData,
				tanggal_diperbarui: new Date().toISOString(),
			})
			.then(() => {
				alert("Pembelian berhasil diperbarui!");
				modal.hide();
				form.reset();
			})
			.catch((err) => alert("Gagal memperbarui: " + err.message));
	} else {
		pembelianRef
			.push({
				...pembelianData,
				tanggal_dibuat: new Date().toISOString(),
			})
			.then(() => {
				alert("Pembelian baru berhasil ditambahkan!");
				modal.hide();
				form.reset();
			})
			.catch((err) => alert("Gagal menambahkan pembelian: " + err.message));
	}
});

function editPembelian(id) {
	db.ref("pembelian/" + id)
		.get()
		.then((snapshot) => {
			if (snapshot.exists()) {
				const data = snapshot.val();
				pembelianIdField.value = id;
				document.getElementById("namaPelanggan").value = data.namaPelanggan;
				document.getElementById("namaMenu").value = data.namaMenu;
				document.getElementById("porsi").value = data.porsi;
				document.getElementById("hargaSatuan").value = data.hargaSatuan;
				document.getElementById("jumlahBeli").value = data.jumlahBeli;
				document.getElementById("hargaTotal").value = data.hargaTotal;
				document.getElementById("pembelianModalLabel").textContent = "Edit Pembelian";
				modal.show();
			} else {
				alert("Pembelian tidak ditemukan!");
			}
		})
		.catch((err) => alert("Gagal memuat data: " + err.message));
}

function deletePembelian(id) {
	if (confirm("Apakah kamu yakin ingin menghapus pembelian ini?")) {
		db.ref("pembelian/" + id)
			.remove()
			.then(() => alert("Pembelian berhasil dihapus!"))
			.catch((err) => alert("Gagal menghapus pembelian: " + err.message));
	}
}
