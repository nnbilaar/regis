const express = require('express');
const pool = require('./db');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

const dir = './uploads';
if (!fs.existsSync(dir)) fs.mkdirSync(dir);

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, 'uploads/'),
    filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname))
});
const upload = multer({ storage });
app.use('/uploads', express.static('uploads'));

/* ========================
   PROVINSI CRUD
======================== */
app.get('/provinsi', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM provinsi ORDER BY nama_provinsi ASC');
        res.json(rows);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/provinsi/:id', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM provinsi WHERE id_provinsi = ?', [req.params.id]);
        if (!rows.length) return res.status(404).json({ message: 'Provinsi tidak ditemukan' });
        res.json(rows[0]);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/provinsi', async (req, res) => {
    try {
        const { nama_provinsi } = req.body;
        if (!nama_provinsi) return res.status(400).json({ error: 'nama_provinsi wajib diisi' });
        await pool.query('INSERT INTO provinsi (nama_provinsi) VALUES (?)', [nama_provinsi]);
        res.status(201).json({ message: 'Provinsi berhasil ditambahkan' });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.put('/provinsi/:id', async (req, res) => {
    try {
        const { nama_provinsi } = req.body;
        if (!nama_provinsi) return res.status(400).json({ error: 'nama_provinsi wajib diisi' });
        await pool.query('UPDATE provinsi SET nama_provinsi = ? WHERE id_provinsi = ?', [nama_provinsi, req.params.id]);
        res.json({ message: 'Provinsi berhasil diperbarui' });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.delete('/provinsi/:id', async (req, res) => {
    try {
        await pool.query('DELETE FROM provinsi WHERE id_provinsi = ?', [req.params.id]);
        res.json({ message: 'Provinsi berhasil dihapus' });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

/* ========================
   KABKOTA CRUD
   PENTING: route spesifik (/kabkota/provinsi/:id) HARUS
   didaftarkan SEBELUM route generik (/kabkota/:id)
======================== */

// GET ALL dengan nama provinsi
app.get('/kabkota', async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT k.*, p.nama_provinsi
            FROM kabkota k
            LEFT JOIN provinsi p ON k.id_provinsi = p.id_provinsi
            ORDER BY k.nama_kabkota ASC
        `);
        res.json(rows);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// GET BY PROVINSI — HARUS SEBELUM /:id agar tidak konflik!
app.get('/kabkota/provinsi/:id_provinsi', async (req, res) => {
    try {
        const [rows] = await pool.query(
            'SELECT * FROM kabkota WHERE id_provinsi = ? ORDER BY nama_kabkota ASC',
            [req.params.id_provinsi]
        );
        res.json(rows);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// GET BY ID — HARUS SETELAH route spesifik
app.get('/kabkota/:id', async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT k.*, p.nama_provinsi
            FROM kabkota k
            LEFT JOIN provinsi p ON k.id_provinsi = p.id_provinsi
            WHERE k.id_kabkota = ?
        `, [req.params.id]);
        if (!rows.length) return res.status(404).json({ message: 'Kabkota tidak ditemukan' });
        res.json(rows[0]);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/kabkota', async (req, res) => {
    try {
        const { id_provinsi, nama_kabkota } = req.body;
        if (!id_provinsi || !nama_kabkota) return res.status(400).json({ error: 'id_provinsi dan nama_kabkota wajib diisi' });
        await pool.query('INSERT INTO kabkota (id_provinsi, nama_kabkota) VALUES (?, ?)', [id_provinsi, nama_kabkota]);
        res.status(201).json({ message: 'Kabkota berhasil ditambahkan' });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.put('/kabkota/:id', async (req, res) => {
    try {
        const { id_provinsi, nama_kabkota } = req.body;
        if (!id_provinsi || !nama_kabkota) return res.status(400).json({ error: 'id_provinsi dan nama_kabkota wajib diisi' });
        await pool.query(
            'UPDATE kabkota SET id_provinsi = ?, nama_kabkota = ? WHERE id_kabkota = ?',
            [id_provinsi, nama_kabkota, req.params.id]
        );
        res.json({ message: 'Kabkota berhasil diperbarui' });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.delete('/kabkota/:id', async (req, res) => {
    try {
        await pool.query('DELETE FROM kabkota WHERE id_kabkota = ?', [req.params.id]);
        res.json({ message: 'Kabkota berhasil dihapus' });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

/* ========================
   PESERTA CRUD
======================== */
app.post('/peserta', upload.single('foto'), async (req, res) => {
    try {
        const { nama, tempat_lahir, tanggal_lahir, agama, alamat, telepon, jk, id_provinsi, id_kabkota } = req.body;
        const fotoPath = req.file ? `/uploads/${req.file.filename}` : null;
        await pool.query(
            `INSERT INTO peserta (nama, tempat_lahir, tanggal_lahir, agama, alamat, telepon, jk, foto, id_provinsi, id_kabkota)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [nama, tempat_lahir, tanggal_lahir || null, agama, alamat, telepon, jk, fotoPath, id_provinsi, id_kabkota]
        );
        res.status(201).json({ message: 'Data berhasil ditambahkan' });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/peserta', async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT p.*, pr.nama_provinsi AS provinsi, k.nama_kabkota AS kabkota
            FROM peserta p
            LEFT JOIN provinsi pr ON p.id_provinsi = pr.id_provinsi
            LEFT JOIN kabkota k ON p.id_kabkota = k.id_kabkota
            ORDER BY p.id DESC
        `);
        res.json(rows);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/peserta/:id', async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT p.*, pr.nama_provinsi AS provinsi, k.nama_kabkota AS kabkota
            FROM peserta p
            LEFT JOIN provinsi pr ON p.id_provinsi = pr.id_provinsi
            LEFT JOIN kabkota k ON p.id_kabkota = k.id_kabkota
            WHERE p.id = ?
        `, [req.params.id]);
        if (!rows.length) return res.status(404).json({ message: 'Data peserta tidak ditemukan' });
        res.json(rows[0]);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.put('/peserta/:id', upload.single('foto'), async (req, res) => {
    try {
        const { nama, tempat_lahir, tanggal_lahir, agama, alamat, telepon, jk, id_provinsi, id_kabkota } = req.body;
        let query = `UPDATE peserta SET nama=?, tempat_lahir=?, tanggal_lahir=?, agama=?, alamat=?, telepon=?, jk=?, id_provinsi=?, id_kabkota=?`;
        let params = [nama, tempat_lahir, tanggal_lahir || null, agama, alamat, telepon, jk, id_provinsi, id_kabkota];
        if (req.file) { query += `, foto=?`; params.push(`/uploads/${req.file.filename}`); }
        query += ` WHERE id=?`;
        params.push(req.params.id);
        await pool.query(query, params);
        res.json({ message: 'Data berhasil diupdate' });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.delete('/peserta/:id', async (req, res) => {
    try {
        await pool.query('DELETE FROM peserta WHERE id = ?', [req.params.id]);
        res.json({ message: 'Data berhasil dihapus' });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

const port = process.env.PORT || 8000;
app.listen(port, () => console.log(`Backend meluncur di http://localhost:${port}`));