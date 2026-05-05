import React, { useState, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, ScrollView,
  StyleSheet, Alert, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Picker } from '@react-native-picker/picker';
import * as ImagePicker from 'expo-image-picker';
import {
  getProvinsi, getKabkotaByProvinsi,
  getPesertaById, createPeserta, updatePeserta,
} from '../../api/api';

export default function PesertaFormScreen({ navigation, route }) {
  const { isEdit = false, id = null } = route.params || {};

  const [form, setForm] = useState({
    nama: '', tempat_lahir: '', tanggal_lahir: '',
    agama: '', alamat: '', telepon: '',
    jk: '', id_kabkota: '', id_provinsi: '',
  });

  const [foto, setFoto] = useState(null);
  const [provinsiList, setProvinsiList] = useState([]);
  const [kabkotaList, setKabkotaList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(true);

  useEffect(() => {
    const init = async () => {
      try {
        const prov = await getProvinsi();
        setProvinsiList(prov || []);

        if (isEdit && id) {
          const data = await getPesertaById(id);
          setForm({
            nama: data.nama || '',
            tempat_lahir: data.tempat_lahir || '',
            tanggal_lahir: data.tanggal_lahir ? data.tanggal_lahir.split('T')[0] : '',
            agama: data.agama || '',
            alamat: data.alamat || '',
            telepon: data.telepon || '',
            jk: data.jk ? String(data.jk) : '',
            id_kabkota: data.id_kabkota ? String(data.id_kabkota) : '',
            id_provinsi: data.id_provinsi ? String(data.id_provinsi) : '',
          });
          if (data.id_provinsi) {
            const kab = await getKabkotaByProvinsi(data.id_provinsi);
            setKabkotaList(kab || []);
          }
        }
      } catch (err) {
        Alert.alert('Error', err.message);
      } finally {
        setLoadingData(false);
      }
    };
    init();
  }, []);

  const handleProvinsiChange = async (idProv) => {
    setForm({ ...form, id_provinsi: idProv, id_kabkota: '' });
    if (idProv) {
      const kab = await getKabkotaByProvinsi(idProv);
      setKabkotaList(kab || []);
    } else {
      setKabkotaList([]);
    }
  };

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Izin diperlukan', 'Izinkan akses galeri untuk memilih foto.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true, aspect: [1, 1], quality: 0.7,
    });
    if (!result.canceled) setFoto(result.assets[0]);
  };

  const handleSubmit = async () => {
    if (!form.nama || !form.id_provinsi || !form.id_kabkota || !form.jk) {
      Alert.alert('Validasi', 'Nama, Provinsi, Kab/Kota, dan Jenis Kelamin wajib diisi.');
      return;
    }
    setLoading(true);
    try {
      const formData = new FormData();
      Object.keys(form).forEach((key) => formData.append(key, form[key]));
      if (foto) {
        formData.append('foto', { uri: foto.uri, type: 'image/jpeg', name: 'foto.jpg' });
      }

      if (isEdit) {
        await updatePeserta(id, formData);
        Alert.alert('Berhasil', 'Data peserta berhasil diperbarui!', [
          { text: 'OK', onPress: () => navigation.goBack() },
        ]);
      } else {
        await createPeserta(formData);
        Alert.alert('Berhasil', 'Peserta berhasil ditambahkan!', [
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
    return <View style={styles.center}><ActivityIndicator size="large" color="#6366f1" /></View>;
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backText}>← Kembali</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{isEdit ? 'Edit Peserta' : 'Tambah Peserta'}</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">

        <Field label="Nama Lengkap *">
          <TextInput style={styles.input} value={form.nama}
            onChangeText={(v) => setForm({ ...form, nama: v })}
            placeholder="Nama lengkap" placeholderTextColor="#94a3b8" />
        </Field>

        <View style={styles.row}>
          <View style={{ flex: 1 }}>
            <Field label="Tempat Lahir">
              <TextInput style={styles.input} value={form.tempat_lahir}
                onChangeText={(v) => setForm({ ...form, tempat_lahir: v })}
                placeholder="Surabaya" placeholderTextColor="#94a3b8" />
            </Field>
          </View>
          <View style={{ flex: 1 }}>
            <Field label="Tgl Lahir">
              <TextInput style={styles.input} value={form.tanggal_lahir}
                onChangeText={(v) => setForm({ ...form, tanggal_lahir: v })}
                placeholder="YYYY-MM-DD" placeholderTextColor="#94a3b8" />
            </Field>
          </View>
        </View>

        <Field label="Jenis Kelamin *">
          <View style={styles.pickerWrap}>
            <Picker selectedValue={form.jk} onValueChange={(v) => setForm({ ...form, jk: v })} style={styles.picker}>
              <Picker.Item label="Pilih Jenis Kelamin" value="" />
              <Picker.Item label="Laki-laki" value="1" />
              <Picker.Item label="Perempuan" value="2" />
            </Picker>
          </View>
        </Field>

        <Field label="Agama">
          <View style={styles.pickerWrap}>
            <Picker selectedValue={form.agama} onValueChange={(v) => setForm({ ...form, agama: v })} style={styles.picker}>
              <Picker.Item label="Pilih Agama" value="" />
              <Picker.Item label="Islam" value="Islam" />
              <Picker.Item label="Kristen" value="Kristen" />
              <Picker.Item label="Katolik" value="Katolik" />
              <Picker.Item label="Hindu" value="Hindu" />
              <Picker.Item label="Buddha" value="Buddha" />
              <Picker.Item label="Konghucu" value="Konghucu" />
            </Picker>
          </View>
        </Field>

        <Field label="Provinsi *">
          <View style={styles.pickerWrap}>
            <Picker selectedValue={form.id_provinsi} onValueChange={handleProvinsiChange} style={styles.picker}>
              <Picker.Item label="Pilih Provinsi" value="" />
              {provinsiList.map((p) => (
                <Picker.Item key={p.id_provinsi} label={p.nama_provinsi} value={String(p.id_provinsi)} />
              ))}
            </Picker>
          </View>
        </Field>

        <Field label="Kabupaten / Kota *">
          <View style={styles.pickerWrap}>
            <Picker
              selectedValue={form.id_kabkota}
              onValueChange={(v) => setForm({ ...form, id_kabkota: v })}
              style={styles.picker}
              enabled={kabkotaList.length > 0}
            >
              <Picker.Item label={kabkotaList.length === 0 ? 'Pilih provinsi dulu' : 'Pilih Kab/Kota'} value="" />
              {kabkotaList.map((k) => (
                <Picker.Item key={k.id_kabkota} label={k.nama_kabkota} value={String(k.id_kabkota)} />
              ))}
            </Picker>
          </View>
        </Field>

        <Field label="Alamat">
          <TextInput style={[styles.input, { height: 80, textAlignVertical: 'top' }]}
            value={form.alamat} onChangeText={(v) => setForm({ ...form, alamat: v })}
            placeholder="Alamat lengkap" placeholderTextColor="#94a3b8" multiline />
        </Field>

        <Field label="Telepon">
          <TextInput style={styles.input} value={form.telepon}
            onChangeText={(v) => setForm({ ...form, telepon: v })}
            placeholder="Nomor telepon" placeholderTextColor="#94a3b8" keyboardType="phone-pad" />
        </Field>

        <Field label="Foto">
          <TouchableOpacity style={styles.fotoPicker} onPress={pickImage}>
            <Text style={styles.fotoText}>
              {foto ? `✅ Foto dipilih` : '📷 Pilih Foto dari Galeri'}
            </Text>
          </TouchableOpacity>
        </Field>

        <View style={styles.btnRow}>
          <TouchableOpacity style={styles.btnSubmit} onPress={handleSubmit} disabled={loading}>
            {loading
              ? <ActivityIndicator color="#fff" />
              : <Text style={styles.btnSubmitText}>{isEdit ? 'Simpan Perubahan' : 'Tambah Peserta'}</Text>
            }
          </TouchableOpacity>
          <TouchableOpacity style={styles.btnBatal} onPress={() => navigation.goBack()}>
            <Text style={styles.btnBatalText}>Batal</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function Field({ label, children }) {
  return (
    <View style={fieldStyles.wrap}>
      <Text style={fieldStyles.label}>{label}</Text>
      {children}
    </View>
  );
}

const fieldStyles = StyleSheet.create({
  wrap: { marginBottom: 14 },
  label: { fontSize: 12, fontWeight: '700', color: '#475569', marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.5 },
});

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
  scroll: { padding: 18, paddingBottom: 40 },
  row: { flexDirection: 'row', gap: 12 },
  input: {
    backgroundColor: '#fff', borderWidth: 1, borderColor: '#e2e8f0',
    borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, fontSize: 14, color: '#1e293b',
  },
  pickerWrap: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#e2e8f0', borderRadius: 12, overflow: 'hidden' },
  picker: { height: 52, color: '#1e293b' },
  fotoPicker: {
    backgroundColor: '#ede9fe', borderRadius: 12, paddingVertical: 14, paddingHorizontal: 16,
    alignItems: 'center', borderWidth: 1, borderColor: '#c4b5fd', borderStyle: 'dashed',
  },
  fotoText: { color: '#6d28d9', fontWeight: '600', fontSize: 14 },
  btnRow: { marginTop: 10, gap: 12 },
  btnSubmit: {
    backgroundColor: '#6366f1', paddingVertical: 16, borderRadius: 14, alignItems: 'center',
    shadowColor: '#6366f1', shadowOpacity: 0.35, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 5,
  },
  btnSubmitText: { color: '#fff', fontSize: 15, fontWeight: '800' },
  btnBatal: { backgroundColor: '#e2e8f0', paddingVertical: 14, borderRadius: 14, alignItems: 'center' },
  btnBatalText: { color: '#475569', fontSize: 15, fontWeight: '700' },
});