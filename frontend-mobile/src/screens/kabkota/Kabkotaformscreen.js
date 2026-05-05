import React, { useState, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  Alert, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Picker } from '@react-native-picker/picker';
import { getProvinsi, getKabkotaById, createKabkota, updateKabkota } from '../../api/api';

export default function Kabkotaformscreen({ navigation, route }) {
  const { isEdit = false, id = null } = route.params || {};
  const [provinsiList, setProvinsiList] = useState([]);
  const [form, setForm] = useState({ id_provinsi: '', nama_kabkota: '' });
  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(true);

  useEffect(() => {
    const init = async () => {
      try {
        const prov = await getProvinsi();
        setProvinsiList(prov || []);
        if (isEdit && id) {
          const data = await getKabkotaById(id);
          setForm({ id_provinsi: String(data.id_provinsi), nama_kabkota: data.nama_kabkota });
        }
      } catch (err) {
        Alert.alert('Error', err.message);
      } finally {
        setLoadingData(false);
      }
    };
    init();
  }, []);

  const handleSubmit = async () => {
    if (!form.id_provinsi || !form.nama_kabkota.trim()) {
      Alert.alert('Validasi', 'Provinsi dan nama kab/kota wajib diisi');
      return;
    }
    setLoading(true);
    try {
      if (isEdit) {
        await updateKabkota(id, form);
        Alert.alert('Berhasil', 'Data berhasil diperbarui!', [
          { text: 'OK', onPress: () => navigation.goBack() },
        ]);
      } else {
        await createKabkota(form);
        Alert.alert('Berhasil', 'Data berhasil ditambahkan!', [
          { text: 'OK', onPress: () => navigation.goBack() },
        ]);
      }
    } catch (err) {
      Alert.alert('Gagal', err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loadingData) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#6366f1" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backText}>← Kembali</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{isEdit ? 'Edit Kab/Kota' : 'Tambah Kab/Kota'}</Text>
      </View>

      <View style={styles.content}>
        <View style={styles.card}>
          <Text style={styles.label}>PILIH PROVINSI</Text>
          <View style={styles.pickerWrap}>
            <Picker
              selectedValue={form.id_provinsi}
              onValueChange={(v) => setForm({ ...form, id_provinsi: v })}
              style={styles.picker}
            >
              <Picker.Item label="-- Pilih Provinsi --" value="" />
              {provinsiList.map((p) => (
                <Picker.Item key={p.id_provinsi} label={p.nama_provinsi} value={String(p.id_provinsi)} />
              ))}
            </Picker>
          </View>

          <Text style={[styles.label, { marginTop: 16 }]}>NAMA KABUPATEN / KOTA</Text>
          <TextInput
            style={styles.input}
            value={form.nama_kabkota}
            onChangeText={(v) => setForm({ ...form, nama_kabkota: v })}
            placeholder="Contoh: Kota Surabaya"
            placeholderTextColor="#94a3b8"
          />

          <TouchableOpacity style={styles.btnSubmit} onPress={handleSubmit} disabled={loading}>
            {loading
              ? <ActivityIndicator color="#fff" />
              : <Text style={styles.btnSubmitText}>{isEdit ? 'Simpan Perubahan' : 'Simpan Data'}</Text>
            }
          </TouchableOpacity>
          <TouchableOpacity style={styles.btnBatal} onPress={() => navigation.goBack()}>
            <Text style={styles.btnBatalText}>Batal</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#f1f5f9' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  header: {
    backgroundColor: '#1e293b', flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 18, paddingVertical: 16, gap: 14,
  },
  backBtn: { paddingVertical: 4, paddingRight: 8 },
  backText: { color: '#94a3b8', fontSize: 14, fontWeight: '600' },
  headerTitle: { color: '#fff', fontSize: 18, fontWeight: '800' },
  content: { flex: 1, padding: 18 },
  card: {
    backgroundColor: '#fff', borderRadius: 20, padding: 24,
    shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 12, elevation: 5,
  },
  label: { fontSize: 11, fontWeight: '800', color: '#94a3b8', letterSpacing: 1, marginBottom: 8 },
  pickerWrap: {
    backgroundColor: '#f8fafc', borderWidth: 1, borderColor: '#e2e8f0',
    borderRadius: 12, overflow: 'hidden', marginBottom: 4,
  },
  picker: { height: 52, color: '#1e293b' },
  input: {
    backgroundColor: '#f8fafc', borderWidth: 1, borderColor: '#e2e8f0',
    borderRadius: 12, paddingHorizontal: 14, paddingVertical: 13,
    fontSize: 15, color: '#1e293b', marginBottom: 20,
  },
  btnSubmit: {
    backgroundColor: '#6366f1', paddingVertical: 16, borderRadius: 14,
    alignItems: 'center', marginBottom: 12,
    shadowColor: '#6366f1', shadowOpacity: 0.3, shadowRadius: 8, elevation: 4,
  },
  btnSubmitText: { color: '#fff', fontSize: 15, fontWeight: '800' },
  btnBatal: { backgroundColor: '#e2e8f0', paddingVertical: 14, borderRadius: 14, alignItems: 'center' },
  btnBatalText: { color: '#475569', fontSize: 15, fontWeight: '700' },
});