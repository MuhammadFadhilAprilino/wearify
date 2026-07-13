import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mysql from 'mysql2/promise';
import { dbConfig, pool } from '../server/config/db.js';
import { ensureSeedData } from '../server/models/store.model.js';

// Menentukan folder root project dari lokasi script ini.
const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// Menentukan lokasi file schema SQL yang akan dieksekusi ke MySQL.
const schemaPath = path.join(projectRoot, 'database', 'schema.sql');

// Membuat ulang database dari schema.sql lalu mengisi data awal aplikasi.
export async function setupDatabase() {
  // Membaca seluruh isi schema database sebagai string SQL.
  const schema = await fs.readFile(schemaPath, 'utf8');

  // Membuka koneksi khusus setup tanpa memilih database agar CREATE DATABASE dapat berjalan.
  const connection = await mysql.createConnection({
    ...dbConfig,
    database: undefined,
    multipleStatements: true,
  });

  try {
    // Menjalankan schema SQL yang membuat tabel, index, constraint, dan data pengaturan awal.
    await connection.query(schema);
  } finally {
    // Menutup koneksi setup walaupun eksekusi schema berhasil atau gagal.
    await connection.end();
  }

  // Mengisi data seed seperti user, kategori, produk, aktivitas, dan audit log awal.
  await ensureSeedData();
}

// Menjalankan setup hanya ketika file ini dipanggil langsung lewat Node.js.
if (process.argv[1]?.endsWith('setupDatabase.js')) {
  setupDatabase()
    .then(async () => {
      // Menutup pool aplikasi setelah setup selesai agar proses Node.js bisa berhenti.
      await pool.end();

      // Memberi pesan sukses di terminal untuk operator.
      console.log('Database wearify berhasil dibuat dan diisi data awal.');
    })
    .catch(async (error) => {
      // Menutup pool aplikasi saat terjadi error agar koneksi tidak menggantung.
      await pool.end();

      // Menampilkan error setup dan mengembalikan exit code gagal.
      console.error(error);
      process.exitCode = 1;
    });
}
