import React, { useState, useEffect } from 'react';
import {
  View, Text, Image, ScrollView, StyleSheet,
  ActivityIndicator, TouchableOpacity, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getPesertaById, deletePeserta, API_URL } from '../../api/api';

export default function PesertaDetailScreen({ navigation, route }) {
  const { id } = route.params;
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getPesertaById(id)
      .then(setData)
      .catch(() => Alert.alert('Error', 'Gagal memuat detail peserta'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleDelete = () => {
    Alert.alert('Hapus Data', `Hapus data "${data?.nama}"?`, [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Hapus', style: 'destructive',
        onPress: async () => {
          try {
            await deletePeserta(id);
            Alert.alert('Berhasil', 'Data berhasil dihapus');
            navigation.goBack();
          } catch {
            Alert.alert('Error', 'Gagal menghapus data');
          }
        },
      },
    ]);
  };

  const getAvatarUrl = () => {
    if (!data) return '';
    if (data.foto) {
      const path = data.foto.startsWith('/uploads/') ? data.foto : `/uploads/${data.foto}`;
      return `${API_URL}${path}`;
    }
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(data.nama)}&background=6366f1&color=fff&size=200`;
  };

  if (loading) {
    return <View style={styles.center}><ActivityIndicator size="large" color="#6366f1" /></View>;
  }

  if (!data) {
    return <View style={styles.center}><Text style={styles.emptyText}>Data tidak ditemukan.</Text></View>;
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backText}>← Kembali</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Detail Peserta</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.profileCard}>
          <Image source={{ uri: getAvatarUrl() }} style={styles.avatar} />
          <Text style={styles.namaText}>{data.nama}</Text>
          <View style={styles.badgeRow}>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>
                {data.jk == 1 ? '♂ Laki-laki' : data.jk == 2 ? '♀ Perempuan' : '-'}
              </Text>
            </View>
            {data.agama && (
              <View style={[styles.badge, { backgroundColor: '#ede9fe' }]}>
                <Text style={[styles.badgeText, { color: '#6d28d9' }]}>{data.agama}</Text>
              </View>
            )}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📋 Informasi Pribadi</Text>
          <InfoRow icon="🎂" label="Tempat, Tanggal Lahir"
            value={`${data.tempat_lahir || '-'}, ${data.tanggal_lahir ? data.tanggal_lahir.split('T')[0] : '-'}`} />
          <InfoRow icon="🙏" label="Agama" value={data.agama || '-'} />
          <InfoRow icon="⚧" label="Jenis Kelamin"
            value={data.jk == 1 ? 'Laki-laki' : data.jk == 2 ? 'Perempuan' : '-'} />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📍 Kontak & Domisili</Text>
          <InfoRow icon="📞" label="Telepon" value={data.telepon || '-'} />
          <InfoRow icon="🏠" label="Alamat" value={data.alamat || '-'} />
          <InfoRow icon="🗺️" label="Provinsi" value={data.provinsi || '-'} />
          <InfoRow icon="🏙️" label="Kab/Kota" value={data.kabkota || '-'} />
        </View>

        <View style={styles.actionRow}>
          <TouchableOpacity
            style={styles.btnEdit}
            onPress={() => navigation.navigate('PesertaForm', { id: data.id, isEdit: true })}
          >
            <Text style={styles.btnEditText}>✏️ Edit Data</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.btnHapus} onPress={handleDelete}>
            <Text style={styles.btnHapusText}>🗑️ Hapus</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function InfoRow({ icon, label, value }) {
  return (
    <View style={infoStyles.row}>
      <Text style={infoStyles.icon}>{icon}</Text>
      <View style={{ flex: 1 }}>
        <Text style={infoStyles.label}>{label}</Text>
        <Text style={infoStyles.value}>{value}</Text>
      </View>
    </View>
  );
}

const infoStyles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 12, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#f1f5f9' },
  icon: { fontSize: 18, width: 24 },
  label: { fontSize: 11, color: '#94a3b8', fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5 },
  value: { fontSize: 14, color: '#1e293b', fontWeight: '600', marginTop: 2 },
});

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#f1f5f9' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  emptyText: { color: '#94a3b8', fontSize: 15 },
  header: {
    backgroundColor: '#1e293b', flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 18, paddingVertical: 16, gap: 14,
  },
  backBtn: { paddingVertical: 4, paddingRight: 8 },
  backText: { color: '#94a3b8', fontSize: 14, fontWeight: '600' },
  headerTitle: { color: '#fff', fontSize: 18, fontWeight: '800' },
  scroll: { padding: 18, paddingBottom: 40 },
  profileCard: {
    backgroundColor: '#fff', borderRadius: 20, padding: 24, alignItems: 'center', marginBottom: 16,
    shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 10, shadowOffset: { width: 0, height: 3 }, elevation: 4,
  },
  avatar: { width: 100, height: 100, borderRadius: 50, borderWidth: 3, borderColor: '#e0e7ff', marginBottom: 14 },
  namaText: { fontSize: 22, fontWeight: '900', color: '#1e293b', textAlign: 'center' },
  badgeRow: { flexDirection: 'row', gap: 8, marginTop: 10 },
  badge: { backgroundColor: '#e0f2fe', paddingHorizontal: 12, paddingVertical: 5, borderRadius: 20 },
  badgeText: { fontSize: 12, fontWeight: '700', color: '#0369a1' },
  section: {
    backgroundColor: '#fff', borderRadius: 16, padding: 18, marginBottom: 14,
    shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 8, elevation: 2,
  },
  sectionTitle: { fontSize: 13, fontWeight: '800', color: '#475569', marginBottom: 10, textTransform: 'uppercase', letterSpacing: 0.5 },
  actionRow: { flexDirection: 'row', gap: 12, marginTop: 4 },
  btnEdit: {
    flex: 2, backgroundColor: '#6366f1', paddingVertical: 15, borderRadius: 14, alignItems: 'center',
    shadowColor: '#6366f1', shadowOpacity: 0.3, shadowRadius: 8, elevation: 4,
  },
  btnEditText: { color: '#fff', fontWeight: '800', fontSize: 14 },
  btnHapus: { flex: 1, backgroundColor: '#fee2e2', paddingVertical: 15, borderRadius: 14, alignItems: 'center' },
  btnHapusText: { color: '#991b1b', fontWeight: '800', fontSize: 14 },
});