import React, { useState, useCallback } from 'react';
import {
  View, Text, FlatList, TextInput, TouchableOpacity,
  StyleSheet, Alert, ActivityIndicator, RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Picker } from '@react-native-picker/picker';
import { useFocusEffect } from '@react-navigation/native';
import {
  getProvinsi, getKabkotaAll, createKabkota,
  updateKabkota, deleteKabkota,
} from '../../api/api';

export default function Kabkotalistscreen() {
  const [provinsiList, setProvinsiList] = useState([]);
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({ id_provinsi: '', nama_kabkota: '' });
  const [editId, setEditId] = useState(null);

  const loadData = async (showLoader = true) => {
    if (showLoader) setLoading(true);
    try {
      const [prov, kab] = await Promise.all([getProvinsi(), getKabkotaAll()]);
      setProvinsiList(prov || []);
      setList(kab || []);
    } catch {
      Alert.alert('Error', 'Gagal memuat data');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  const handleSubmit = async () => {
    if (!form.id_provinsi || !form.nama_kabkota.trim()) {
      Alert.alert('Validasi', 'Provinsi dan nama kab/kota wajib diisi');
      return;
    }
    setSaving(true);
    try {
      if (editId) {
        await updateKabkota(editId, form);
        setEditId(null);
        setForm({ id_provinsi: '', nama_kabkota: '' });
        await loadData(false);
        Alert.alert('Berhasil', 'Data berhasil diperbarui');
      } else {
        await createKabkota(form);
        setForm({ id_provinsi: '', nama_kabkota: '' });
        await loadData(false);
        Alert.alert('Berhasil', 'Data berhasil ditambahkan');
      }
    } catch (err) {
      Alert.alert('Gagal', err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (k) => {
    setEditId(k.id_kabkota);
    setForm({ id_provinsi: String(k.id_provinsi), nama_kabkota: k.nama_kabkota });
  };

  const handleDelete = (id, nama) => {
    Alert.alert('Hapus', `Hapus "${nama}"?`, [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Hapus', style: 'destructive',
        onPress: async () => {
          try {
            await deleteKabkota(id);
            loadData(false);
          } catch {
            Alert.alert('Error', 'Gagal menghapus data');
          }
        },
      },
    ]);
  };

  const renderItem = ({ item: k }) => (
    <View style={styles.card}>
      <View style={styles.cardInfo}>
        <Text style={styles.kabkotaText}>{k.nama_kabkota}</Text>
        <Text style={styles.provText}>{k.nama_provinsi}</Text>
      </View>
      <View style={styles.cardActions}>
        <TouchableOpacity style={styles.btnEdit} onPress={() => handleEdit(k)}>
          <Text style={styles.btnEditText}>✏️</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.btnHapus} onPress={() => handleDelete(k.id_kabkota, k.nama_kabkota)}>
          <Text style={styles.btnHapusText}>🗑️</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>🏙️ Kabupaten / Kota</Text>
      </View>

      <View style={styles.formBox}>
        <Text style={styles.formTitle}>{editId ? '✏️ Edit Kab/Kota' : '➕ Tambah Kab/Kota'}</Text>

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

        <View style={styles.formRow}>
          <TextInput
            style={styles.input}
            value={form.nama_kabkota}
            onChangeText={(v) => setForm({ ...form, nama_kabkota: v })}
            placeholder="Nama Kabupaten/Kota..."
            placeholderTextColor="#94a3b8"
          />
          <TouchableOpacity
            style={[styles.btnSimpan, editId && { backgroundColor: '#f59e0b' }]}
            onPress={handleSubmit}
            disabled={saving}
          >
            {saving
              ? <ActivityIndicator color="#fff" size="small" />
              : <Text style={styles.btnSimpanText}>{editId ? 'Update' : 'Simpan'}</Text>
            }
          </TouchableOpacity>
        </View>

        {editId && (
          <TouchableOpacity
            style={styles.btnBatal}
            onPress={() => { setEditId(null); setForm({ id_provinsi: '', nama_kabkota: '' }); }}
          >
            <Text style={styles.btnBatalText}>✕ Batal Edit</Text>
          </TouchableOpacity>
        )}
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#6366f1" />
        </View>
      ) : (
        <FlatList
          data={list}
          keyExtractor={(item) => String(item.id_kabkota)}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => { setRefreshing(true); loadData(); }}
              tintColor="#6366f1"
            />
          }
          ListEmptyComponent={
            <View style={styles.center}>
              <Text style={styles.emptyText}>Belum ada data kabkota.</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#f1f5f9' },
  header: { backgroundColor: '#1e293b', paddingHorizontal: 18, paddingVertical: 16 },
  headerTitle: { color: '#fff', fontSize: 20, fontWeight: '800' },
  formBox: {
    backgroundColor: '#fff', margin: 14, borderRadius: 16, padding: 16,
    shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 8, elevation: 3,
  },
  formTitle: { fontSize: 13, fontWeight: '800', color: '#475569', marginBottom: 10, textTransform: 'uppercase' },
  pickerWrap: {
    backgroundColor: '#f8fafc', borderWidth: 1, borderColor: '#e2e8f0',
    borderRadius: 12, overflow: 'hidden', marginBottom: 10,
  },
  picker: { height: 52, color: '#1e293b' },
  formRow: { flexDirection: 'row', gap: 10 },
  input: {
    flex: 1, backgroundColor: '#f8fafc', borderWidth: 1, borderColor: '#e2e8f0',
    borderRadius: 12, paddingHorizontal: 14, paddingVertical: 11, fontSize: 14, color: '#1e293b',
  },
  btnSimpan: {
    backgroundColor: '#6366f1', paddingHorizontal: 16, borderRadius: 12,
    justifyContent: 'center', alignItems: 'center',
  },
  btnSimpanText: { color: '#fff', fontWeight: '700', fontSize: 13 },
  btnBatal: {
    marginTop: 10, alignSelf: 'flex-start', backgroundColor: '#fee2e2',
    paddingHorizontal: 14, paddingVertical: 7, borderRadius: 8,
  },
  btnBatalText: { color: '#991b1b', fontWeight: '700', fontSize: 12 },
  list: { paddingHorizontal: 14, paddingBottom: 30, gap: 10 },
  card: {
    backgroundColor: '#fff', borderRadius: 14, paddingHorizontal: 16, paddingVertical: 14,
    flexDirection: 'row', alignItems: 'center',
    shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 6, elevation: 2,
  },
  cardInfo: { flex: 1 },
  kabkotaText: { fontSize: 15, fontWeight: '700', color: '#1e293b' },
  provText: { fontSize: 12, color: '#64748b', marginTop: 2 },
  cardActions: { flexDirection: 'row', gap: 8 },
  btnEdit: { backgroundColor: '#fef3c7', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 9 },
  btnEditText: { fontSize: 16 },
  btnHapus: { backgroundColor: '#fee2e2', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 9 },
  btnHapusText: { fontSize: 16 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 40 },
  emptyText: { color: '#94a3b8', fontSize: 15 },
});