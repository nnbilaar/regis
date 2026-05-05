import React, { useState, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet,
  Alert, Image, ActivityIndicator, RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { getPeserta, deletePeserta, API_URL } from '../../api/api';

export default function PesertaListScreen({ navigation }) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = async (showLoader = true) => {
    if (showLoader) setLoading(true);
    try {
      const result = await getPeserta();
      setData(result);
    } catch (e) {
      Alert.alert('Error', 'Gagal memuat data peserta');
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

  const handleDelete = (id, nama) => {
    Alert.alert('Hapus Data', `Hapus data "${nama}"?`, [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Hapus', style: 'destructive',
        onPress: async () => {
          try {
            await deletePeserta(id);
            Alert.alert('Berhasil', 'Data berhasil dihapus');
            loadData(false);
          } catch {
            Alert.alert('Error', 'Gagal menghapus data');
          }
        },
      },
    ]);
  };

  const getAvatarUrl = (p) => {
    if (p.foto) {
      const path = p.foto.startsWith('/uploads/') ? p.foto : `/uploads/${p.foto}`;
      return `${API_URL}${path}`;
    }
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(p.nama)}&background=6366f1&color=fff`;
  };

  const renderItem = ({ item: p, index }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => navigation.navigate('PesertaDetail', { id: p.id })}
      activeOpacity={0.85}
    >
      <View style={styles.cardRow}>
        <Text style={styles.noText}>{index + 1}</Text>
        <Image source={{ uri: getAvatarUrl(p) }} style={styles.avatar} />
        <View style={styles.cardBody}>
          <Text style={styles.namaText}>{p.nama}</Text>
          <Text style={styles.subText}>
            {p.jk == 1 ? '♂ Laki-laki' : p.jk == 2 ? '♀ Perempuan' : '-'} · {p.agama || '-'}
          </Text>
          <Text style={styles.subText}>📍 {p.kabkota || '-'}, {p.provinsi || '-'}</Text>
          <Text style={styles.subText}>📞 {p.telepon || '-'}</Text>
        </View>
      </View>
      <View style={styles.actionRow}>
        <TouchableOpacity
          style={[styles.btn, styles.btnEdit]}
          onPress={() => navigation.navigate('PesertaForm', { id: p.id, isEdit: true })}
        >
          <Text style={styles.btnEditText}>✏️ Edit</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.btn, styles.btnHapus]}
          onPress={() => handleDelete(p.id, p.nama)}
        >
          <Text style={styles.btnHapusText}>🗑️ Hapus</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Daftar Peserta</Text>
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => navigation.navigate('PesertaForm', { isEdit: false })}
        >
          <Text style={styles.addBtnText}>+ Tambah</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#6366f1" />
          <Text style={styles.loadingText}>Memuat data...</Text>
        </View>
      ) : (
        <FlatList
          data={data}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadData(); }} tintColor="#6366f1" />
          }
          ListEmptyComponent={
            <View style={styles.center}>
              <Text style={styles.emptyText}>Belum ada data peserta.</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#f1f5f9' },
  header: {
    backgroundColor: '#1e293b', flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', paddingHorizontal: 18, paddingVertical: 16,
  },
  headerTitle: { color: '#fff', fontSize: 20, fontWeight: '800' },
  addBtn: { backgroundColor: '#6366f1', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 10 },
  addBtnText: { color: '#fff', fontWeight: '700', fontSize: 13 },
  list: { padding: 14, gap: 12 },
  card: {
    backgroundColor: '#fff', borderRadius: 16, padding: 14,
    shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 }, elevation: 3,
  },
  cardRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, marginBottom: 12 },
  noText: { color: '#94a3b8', fontWeight: '700', fontSize: 13, minWidth: 20, marginTop: 2 },
  avatar: { width: 50, height: 50, borderRadius: 25, borderWidth: 2, borderColor: '#e0e7ff' },
  cardBody: { flex: 1, gap: 3 },
  namaText: { fontSize: 15, fontWeight: '800', color: '#1e293b' },
  subText: { fontSize: 12, color: '#64748b' },
  actionRow: { flexDirection: 'row', gap: 10 },
  btn: { flex: 1, paddingVertical: 9, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  btnEdit: { backgroundColor: '#fef3c7' },
  btnEditText: { color: '#92400e', fontWeight: '700', fontSize: 13 },
  btnHapus: { backgroundColor: '#fee2e2' },
  btnHapusText: { color: '#991b1b', fontWeight: '700', fontSize: 13 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 40 },
  loadingText: { color: '#94a3b8', marginTop: 10 },
  emptyText: { color: '#94a3b8', fontSize: 15 },
});