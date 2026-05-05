import axios from 'axios';

// Ganti dengan IP Mac kamu (cek dengan: ipconfig getifaddr en0)
export const API_URL = 'http://192.168.137.143:8000';

const api = axios.create({
    baseURL: API_URL,
    timeout: 10000,
});

// Tangkap error dengan pesan yang jelas
api.interceptors.response.use(
    res => res,
    err => {
        const msg = err?.response?.data?.error || err?.response?.data?.message || err.message || 'Terjadi kesalahan';
        return Promise.reject(new Error(msg));
    }
);

/* ========================
   PROVINSI
======================== */
export const getProvinsi = async () => {
    const res = await api.get('/provinsi');
    return res.data;
};

export const getProvinsiById = async (id) => {
    const res = await api.get(`/provinsi/${id}`);
    return res.data;
};

export const createProvinsi = async (data) => {
    const res = await api.post('/provinsi', data);
    return res.data;
};

export const updateProvinsi = async (id, data) => {
    const res = await api.put(`/provinsi/${id}`, data);
    return res.data;
};

export const deleteProvinsi = async (id) => {
    const res = await api.delete(`/provinsi/${id}`);
    return res.data;
};

/* ========================
   KABKOTA
======================== */
export const getKabkotaAll = async () => {
    const res = await api.get('/kabkota');
    return res.data;
};

// Sesuai backend: GET /kabkota/:id
export const getKabkotaById = async (id) => {
    const res = await api.get(`/kabkota/${id}`);
    return res.data;
};

// Sesuai backend: GET /kabkota/provinsi/:id_provinsi
export const getKabkotaByProvinsi = async (idProvinsi) => {
    const res = await api.get(`/kabkota/provinsi/${idProvinsi}`);
    return res.data;
};

export const createKabkota = async (data) => {
    const res = await api.post('/kabkota', data);
    return res.data;
};

export const updateKabkota = async (id, data) => {
    const res = await api.put(`/kabkota/${id}`, data);
    return res.data;
};

export const deleteKabkota = async (id) => {
    const res = await api.delete(`/kabkota/${id}`);
    return res.data;
};

/* ========================
   PESERTA
======================== */
export const getPeserta = async () => {
    const res = await api.get('/peserta');
    return res.data;
};

export const getPesertaById = async (id) => {
    const res = await api.get(`/peserta/${id}`);
    return res.data;
};

export const createPeserta = async (formData) => {
    const res = await api.post('/peserta', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data;
};

export const updatePeserta = async (id, formData) => {
    const res = await api.put(`/peserta/${id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data;
};

export const deletePeserta = async (id) => {
    const res = await api.delete(`/peserta/${id}`);
    return res.data;
};