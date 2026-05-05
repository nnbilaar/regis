import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import { View, Text, StyleSheet } from 'react-native';

// Peserta Screens
import PesertaListScreen from './src/screens/peserta/PesertaListScreen';
import PesertaFormScreen from './src/screens/peserta/PesertaFormScreen';
import PesertaDetailScreen from './src/screens/peserta/PesertaDetailScreen';

// Provinsi Screens
import ProvinsiListScreen from './src/screens/provinsi/Provinsilistscreen';
import ProvinsiFormScreen from './src/screens/provinsi/Provinsiformscreen';

// Kabkota Screens
import KabkotaListScreen from './src/screens/kabkota/Kabkotalistscreen';
import KabkotaFormScreen from './src/screens/kabkota/Kabkotaformscreen';

const Tab = createBottomTabNavigator();
const PesertaStack = createNativeStackNavigator();
const ProvinsiStack = createNativeStackNavigator();
const KabkotaStack = createNativeStackNavigator();

function PesertaStackNav() {
  return (
    <PesertaStack.Navigator screenOptions={{ headerShown: false }}>
      <PesertaStack.Screen name="PesertaList" component={PesertaListScreen} />
      <PesertaStack.Screen name="PesertaForm" component={PesertaFormScreen} />
      <PesertaStack.Screen name="PesertaDetail" component={PesertaDetailScreen} />
    </PesertaStack.Navigator>
  );
}

function ProvinsiStackNav() {
  return (
    <ProvinsiStack.Navigator screenOptions={{ headerShown: false }}>
      <ProvinsiStack.Screen name="ProvinsiList" component={ProvinsiListScreen} />
      <ProvinsiStack.Screen name="ProvinsiForm" component={ProvinsiFormScreen} />
    </ProvinsiStack.Navigator>
  );
}

function KabkotaStackNav() {
  return (
    <KabkotaStack.Navigator screenOptions={{ headerShown: false }}>
      <KabkotaStack.Screen name="KabkotaList" component={KabkotaListScreen} />
      <KabkotaStack.Screen name="KabkotaForm" component={KabkotaFormScreen} />
    </KabkotaStack.Navigator>
  );
}

function TabIcon({ icon, label, focused }) {
  return (
    <View style={[tabStyles.wrap, focused && tabStyles.wrapActive]}>
      <Text style={[tabStyles.icon, focused && tabStyles.iconActive]}>{icon}</Text>
      <Text style={[tabStyles.label, focused && tabStyles.labelActive]}>{label}</Text>
    </View>
  );
}

const tabStyles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
    paddingHorizontal: 20,
    borderRadius: 14,
    minWidth: 80,
  },
  wrapActive: {
    backgroundColor: 'rgba(99,102,241,0.15)',
  },
  icon: {
    fontSize: 22,
    marginBottom: 3,
  },
  iconActive: {
    fontSize: 24,
  },
  label: {
    fontSize: 11,
    fontWeight: '600',
    color: '#64748b',
  },
  labelActive: {
    color: '#6366f1',
    fontWeight: '800',
  },
});

export default function App() {
  return (
    <NavigationContainer>
      <StatusBar style="light" />
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerShown: false,
          tabBarShowLabel: false,
          tabBarStyle: {
            backgroundColor: '#1e293b',
            borderTopColor: '#334155',
            borderTopWidth: 1,
            height: 80,           // Lebih tinggi = lebih mudah diklik
            paddingBottom: 12,
            paddingTop: 8,
            paddingHorizontal: 10,
          },
          tabBarItemStyle: {
            height: 70,           // Area tap lebih besar
            justifyContent: 'center',
            alignItems: 'center',
          },
          tabBarIcon: ({ focused }) => {
            const tabs = {
              Peserta:  { icon: '👥', label: 'Peserta' },
              Provinsi: { icon: '🗺️',  label: 'Provinsi' },
              Kabkota:  { icon: '🏙️', label: 'Kab/Kota' },
            };
            const t = tabs[route.name] || { icon: '📋', label: route.name };
            return <TabIcon icon={t.icon} label={t.label} focused={focused} />;
          },
        })}
      >
        <Tab.Screen name="Peserta"  component={PesertaStackNav} />
        <Tab.Screen name="Provinsi" component={ProvinsiStackNav} />
        <Tab.Screen name="Kabkota"  component={KabkotaStackNav} />
      </Tab.Navigator>
    </NavigationContainer>
  );
}