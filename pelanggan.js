const pelangganRef = db.ref("pelanggan");
const modal = new bootstrap.Modal(document.getElementById("pelangganModal"));
const form = document.getElementById("pelangganForm");
const pelangganList = document.getElementById("pelangganList");
const pelangganIdField = document.getElementById("pelangganId");

function resetForm() {
	form.reset();
	document.getElementById("pelangganModalLabel").textContent = "Tambah Pelanggan Baru";
	pelangganIdField.value = "";
}

pelangganRef.on("value", (snapshot) => {
	pelangganList.innerHTML = "";
	if (!snapshot.exists()) {
		pelangganList.innerHTML = `<tr><td colspan="6" class="text-muted">Belum ada data pelanggan</td></tr>`;
		return;
	}

	snapshot.forEach((child) => {
		const data = child.val();
		const id = child.key;

		pelangganList.innerHTML += `
      <tr>
        <td class="fw-semibold">${data.nama}</td>
        <td>${data.nomor_telp}</td>
        <td>${data.email}</td>
        <td>${data.jenis_kelamin}</td>
        <td>${data.member}</td>
        <td>
          <button class="btn btn-warning btn-sm me-1" onclick="editPelanggan('${id}')">Edit</button>
          <button class="btn btn-danger btn-sm" onclick="deletePelanggan('${id}')">Hapus</button>
        </td>
      </tr>
    `;
	});
});

form.addEventListener("submit", (e) => {
	e.preventDefault();

	const id = pelangganIdField.value;
	const nama = document.getElementById("namaPelanggan").value.trim();
	const nomor_telp = document.getElementById("nomorTelpPelanggan").value;
	const email = document.getElementById("emailPelanggan").value;
	const jenis_kelamin = document.getElementById("jenisKelaminPelanggan").value;
	const member = document.getElementById("memberPelanggan").value;

	if (!nama) {
		alert("Nama pelanggan wajib diisi!");
		return;
	}

	const pelangganData = {
		nama,
		nomor_telp,
		email,
		jenis_kelamin,
		member,
	};

	if (id) {
		db.ref("pelanggan/" + id)
			.update({
				...pelangganData,
				tanggal_diperbarui: new Date().toISOString(),
			})
			.then(() => {
				alert("Data pelanggan berhasil diperbarui!");
				modal.hide();
				form.reset();
			})
			.catch((err) => alert("Gagal memperbarui: " + err.message));
	} else {
		pelangganRef
			.push({
				...pelangganData,
				tanggal_dibuat: new Date().toISOString(),
			})
			.then(() => {
				alert("Pelanggan baru berhasil ditambahkan!");
				modal.hide();
				form.reset();
			})
			.catch((err) => alert("Gagal menambahkan pelanggan: " + err.message));
	}
});

function editPelanggan(id) {
	db.ref("pelanggan/" + id)
		.get()
		.then((snapshot) => {
			if (snapshot.exists()) {
				const data = snapshot.val();
				pelangganIdField.value = id;
				document.getElementById("namaPelanggan").value = data.nama;
				document.getElementById("nomorTelpPelanggan").value = data.nomor_telp;
				document.getElementById("emailPelanggan").value = data.email;
				document.getElementById("jenisKelaminPelanggan").value = data.jenis_kelamin;
				document.getElementById("memberPelanggan").value = data.member;
				document.getElementById("pelangganModalLabel").textContent = "Edit Pelanggan";
				modal.show();
			} else {
				alert("Data pelanggan tidak ditemukan!");
			}
		})
		.catch((err) => alert("Gagal memuat data: " + err.message));
}

function deletePelanggan(id) {
	if (confirm("Apakah kamu yakin ingin menghapus data pelanggan ini?")) {
		db.ref("pelanggan/" + id)
			.remove()
			.then(() => alert("Pelanggan berhasil dihapus!"))
			.catch((err) => alert("Gagal menghapus pelanggan: " + err.message));
	}
}
