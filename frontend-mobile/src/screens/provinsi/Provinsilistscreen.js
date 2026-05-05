import React, { useState, useCallback } from 'react';
import {
  View, Text, FlatList, TextInput, TouchableOpacity,
  StyleSheet, Alert, ActivityIndicator, RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { getProvinsi, createProvinsi, updateProvinsi, deleteProvinsi } from '../../api/api';

export default function Provinsilistscreen({ navigation }) {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [nama, setNama] = useState('');
  const [editId, setEditId] = useState(null);
  const [saving, setSaving] = useState(false);

  const loadData = async (showLoader = true) => {
    if (showLoader) setLoading(true);
    try {
      const data = await getProvinsi();
      setList(data || []);
    } catch {
      Alert.alert('Error', 'Gagal memuat data provinsi');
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
    if (!nama.trim()) {
      Alert.alert('Validasi', 'Nama provinsi tidak boleh kosong');
      return;
    }
    setSaving(true);
    try {
      if (editId) {
        await updateProvinsi(editId, { nama_provinsi: nama.trim() });
        setEditId(null);
        setNama('');
        await loadData(false);
        Alert.alert('Berhasil', 'Provinsi berhasil diperbarui');
      } else {
        await createProvinsi({ nama_provinsi: nama.trim() });
        setNama('');
        await loadData(false);
        Alert.alert('Berhasil', 'Provinsi berhasil ditambahkan');
      }
    } catch (err) {
      Alert.alert('Gagal', err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (p) => {
    setEditId(p.id_provinsi);
    setNama(p.nama_provinsi);
  };

  const handleDelete = (id, nama) => {
    Alert.alert('Hapus', `Hapus provinsi "${nama}"?`, [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Hapus', style: 'destructive',
        onPress: async () => {
          try {
            await deleteProvinsi(id);
            loadData(false);
          } catch {
            Alert.alert('Error', 'Gagal menghapus, mungkin masih memiliki kabkota');
          }
        },
      },
    ]);
  };

  const renderItem = ({ item: p }) => (
    <View style={styles.card}>
      <Text style={styles.cardText}>{p.nama_provinsi}</Text>
      <View style={styles.cardActions}>
        <TouchableOpacity style={styles.btnEdit} onPress={() => handleEdit(p)}>
          <Text style={styles.btnEditText}>✏️ Edit</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.btnHapus} onPress={() => handleDelete(p.id_provinsi, p.nama_provinsi)}>
          <Text style={styles.btnHapusText}>🗑️</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>🗺️ Provinsi</Text>
      </View>

      <View style={styles.formBox}>
        <Text style={styles.formTitle}>{editId ? '✏️ Edit Provinsi' : '➕ Tambah Provinsi'}</Text>
        <View style={styles.formRow}>
          <TextInput
            style={styles.input}
            value={nama}
            onChangeText={setNama}
            placeholder="Nama provinsi..."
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
          <TouchableOpacity style={styles.btnBatal} onPress={() => { setEditId(null); setNama(''); }}>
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
          keyExtractor={(item) => String(item.id_provinsi)}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadData(); }} tintColor="#6366f1" />
          }
          ListEmptyComponent={
            <View style={styles.center}>
              <Text style={styles.emptyText}>Belum ada data provinsi.</Text>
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
  formTitle: { fontSize: 13, fontWeight: '800', color: '#475569', marginBottom: 12, textTransform: 'uppercase' },
  formRow: { flexDirection: 'row', gap: 10 },
  input: {
    flex: 1, backgroundColor: '#f8fafc', borderWidth: 1, borderColor: '#e2e8f0',
    borderRadius: 12, paddingHorizontal: 14, paddingVertical: 11, fontSize: 14, color: '#1e293b',
  },
  btnSimpan: {
    backgroundColor: '#6366f1', paddingHorizontal: 18, borderRadius: 12,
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
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 6, elevation: 2,
  },
  cardText: { fontSize: 15, fontWeight: '700', color: '#1e293b', flex: 1 },
  cardActions: { flexDirection: 'row', gap: 8 },
  btnEdit: { backgroundColor: '#fef3c7', paddingHorizontal: 12, paddingVertical: 7, borderRadius: 9 },
  btnEditText: { color: '#92400e', fontWeight: '700', fontSize: 12 },
  btnHapus: { backgroundColor: '#fee2e2', paddingHorizontal: 10, paddingVertical: 7, borderRadius: 9 },
  btnHapusText: { fontSize: 14 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 40 },
  emptyText: { color: '#94a3b8', fontSize: 15 },
});