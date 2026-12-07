import React, { useState } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as Location from 'expo-location';
import * as Clipboard from 'expo-clipboard';
import * as Device from 'expo-device';
import * as Haptics from 'expo-haptics';
import {
  OUTLET_INFO,
  PROMO_CODE,
  calculateDistanceKm,
  triggerImpact,
  triggerNotification,
} from '@/utils/coffee-helpers';

export default function HomePage() {
  const router = useRouter();
  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [loadingLocation, setLoadingLocation] = useState(false);
  const [copiedPromo, setCopiedPromo] = useState(false);

  const handleGetLocation = async () => {
    await triggerImpact(Haptics.ImpactFeedbackStyle.Light);
    setLoadingLocation(true);
    setLocationError(null);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setLocationError('Izin lokasi ditolak. Aktifkan izin lokasi di pengaturan.');
        await triggerNotification(Haptics.NotificationFeedbackType.Warning);
        return;
      }
      const currentLocation = await Location.getCurrentPositionAsync({});
      setLocation(currentLocation);
      await triggerNotification(Haptics.NotificationFeedbackType.Success);
    } catch {
      setLocationError('Gagal mengambil koordinat perangkat.');
      await triggerNotification(Haptics.NotificationFeedbackType.Error);
    } finally {
      setLoadingLocation(false);
    }
  };

  const handleCopyPromo = async () => {
    await Clipboard.setStringAsync(PROMO_CODE);
    await triggerImpact(Haptics.ImpactFeedbackStyle.Light);
    setCopiedPromo(true);
    setTimeout(() => {
      setCopiedPromo(false);
    }, 2000);
  };

  const distanceKm = location
    ? calculateDistanceKm(
        location.coords.latitude,
        location.coords.longitude,
        OUTLET_INFO.latitude,
        OUTLET_INFO.longitude
      )
    : null;

  const deviceSummary = `${Device.brand ?? 'Device'} ${Device.modelName ?? Platform.OS} • ${Device.osName ?? Platform.OS}`;

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="light" />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.topContainer}>
          <View style={styles.brandBadge}>
            <Text style={styles.brandBadgeText}>ARTISAN COFFEE ROASTERS</Text>
          </View>

          <Image
            source={{
              uri: 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=800&q=80',
            }}
            style={styles.heroImage}
          />
        </View>

        <View style={styles.contentContainer}>
          <Text style={styles.title}>☕ Kedai Kopi Senja</Text>
          <Text style={styles.subtitle}>
            Temukan biji kopi arabika pilihan dan seduhan manual brew terbaik untuk menemani harimu.
          </Text>

          <View style={styles.badgeRow}>
            <View style={styles.infoPill}>
              <Text style={styles.infoPillText}>🌿 100% Single Origin</Text>
            </View>
            <View style={styles.infoPill}>
              <Text style={styles.infoPillText}>⭐ 4.9 Rating</Text>
            </View>
          </View>

          <View style={styles.promoCard}>
            <View style={styles.promoTextGroup}>
              <Text style={styles.promoLabel}>KODE PROMO HARI INI</Text>
              <Text style={styles.promoCode}>{PROMO_CODE} • Diskon 20%</Text>
            </View>
            <TouchableOpacity
              style={styles.copyPromoButton}
              activeOpacity={0.8}
              onPress={handleCopyPromo}
            >
              <Text style={styles.copyPromoText}>
                {copiedPromo ? 'Tersalin!' : 'Salin Kode'}
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.locationCard}>
            <View style={styles.locationHeader}>
              <View style={styles.locationTitleGroup}>
                <Text style={styles.locationLabel}>LOKASI & JARAK KEDAI</Text>
                <Text style={styles.outletName}>{OUTLET_INFO.name}</Text>
              </View>
              <TouchableOpacity
                style={styles.locationButton}
                activeOpacity={0.85}
                onPress={handleGetLocation}
                disabled={loadingLocation}
              >
                {loadingLocation ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Text style={styles.locationButtonText}>Cek Lokasi</Text>
                )}
              </TouchableOpacity>
            </View>

            {locationError && (
              <Text style={styles.locationErrorText}>{locationError}</Text>
            )}

            {location && (
              <View style={styles.locationResultBox}>
                <View style={styles.coordRow}>
                  <Text style={styles.coordLabel}>Latitude</Text>
                  <Text style={styles.coordValue}>
                    {location.coords.latitude.toFixed(6)}
                  </Text>
                </View>
                <View style={styles.coordRow}>
                  <Text style={styles.coordLabel}>Longitude</Text>
                  <Text style={styles.coordValue}>
                    {location.coords.longitude.toFixed(6)}
                  </Text>
                </View>
                <View style={styles.coordRow}>
                  <Text style={styles.coordLabel}>Akurasi GPS</Text>
                  <Text style={styles.coordValue}>
                    {location.coords.accuracy !== null
                      ? `${location.coords.accuracy.toFixed(1)} meter`
                      : 'Tidak tersedia'}
                  </Text>
                </View>
                {distanceKm !== null && (
                  <View style={styles.distanceBanner}>
                    <Text style={styles.distanceText}>
                      Jarak ke kedai: {distanceKm.toFixed(2)} km
                    </Text>
                  </View>
                )}
              </View>
            )}
          </View>

          <TouchableOpacity
            style={styles.mainButton}
            activeOpacity={0.85}
            onPress={async () => {
              await triggerImpact(Haptics.ImpactFeedbackStyle.Medium);
              router.push('/menu');
            }}
          >
            <Text style={styles.mainButtonText}>Lihat Menu Kopi</Text>
            <Text style={styles.mainButtonIcon}>→</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.cameraButton}
            activeOpacity={0.85}
            onPress={async () => {
              await triggerImpact(Haptics.ImpactFeedbackStyle.Light);
              router.push('/camera');
            }}
          >
            <Text style={styles.cameraButtonText}>📷 Scan QR Meja / Foto Pesanan</Text>
          </TouchableOpacity>

          <Text style={styles.footerNote}>Buka setiap hari • 08.00 - 23.00 WIB</Text>
          <Text style={styles.deviceNote}>{deviceSummary}</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F9F6F6',
  },
  scrollContent: {
    flexGrow: 1,
  },
  topContainer: {
    backgroundColor: '#6B1D2F',
    height: 280,
    borderBottomLeftRadius: 36,
    borderBottomRightRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 18,
    shadowColor: '#6B1D2F',
    shadowOpacity: 0.25,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
  brandBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    paddingVertical: 6,
    paddingHorizontal: 16,
    borderRadius: 20,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
  },
  brandBadgeText: {
    color: '#E0B4B4',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 2,
  },
  heroImage: {
    width: '100%',
    height: 175,
    borderRadius: 20,
  },
  contentContainer: {
    flex: 1,
    paddingHorizontal: 22,
    paddingTop: 22,
    alignItems: 'center',
    paddingBottom: 28,
    gap: 12,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#222222',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    color: '#666666',
    textAlign: 'center',
    lineHeight: 20,
    paddingHorizontal: 8,
  },
  badgeRow: {
    flexDirection: 'row',
    gap: 10,
  },
  infoPill: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#EAE5E5',
  },
  infoPillText: {
    fontSize: 12,
    color: '#6B1D2F',
    fontWeight: '600',
  },
  promoCard: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#EAE5E5',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  promoTextGroup: {
    flex: 1,
  },
  promoLabel: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
    color: '#888888',
  },
  promoCode: {
    fontSize: 14,
    fontWeight: '800',
    color: '#6B1D2F',
    marginTop: 2,
  },
  copyPromoButton: {
    backgroundColor: '#F5EBEB',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 12,
  },
  copyPromoText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#6B1D2F',
  },
  locationCard: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#EAE5E5',
    gap: 10,
  },
  locationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  locationTitleGroup: {
    flex: 1,
  },
  locationLabel: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
    color: '#888888',
  },
  outletName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#222222',
    marginTop: 2,
  },
  locationButton: {
    backgroundColor: '#6B1D2F',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 12,
    minWidth: 94,
    alignItems: 'center',
  },
  locationButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  locationErrorText: {
    fontSize: 12,
    color: '#B02A37',
    fontWeight: '600',
  },
  locationResultBox: {
    backgroundColor: '#FAF7F7',
    borderRadius: 12,
    padding: 12,
    gap: 6,
  },
  coordRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  coordLabel: {
    fontSize: 12,
    color: '#666666',
  },
  coordValue: {
    fontSize: 12,
    fontWeight: '700',
    color: '#222222',
  },
  distanceBanner: {
    marginTop: 4,
    backgroundColor: '#F5EBEB',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  distanceText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#6B1D2F',
  },
  mainButton: {
    backgroundColor: '#6B1D2F',
    width: '100%',
    paddingVertical: 16,
    borderRadius: 18,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#6B1D2F',
    shadowOpacity: 0.35,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 5 },
    elevation: 4,
    marginTop: 4,
  },
  mainButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    marginRight: 8,
  },
  mainButtonIcon: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
  },
  cameraButton: {
    backgroundColor: '#FFFFFF',
    width: '100%',
    paddingVertical: 14,
    borderRadius: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#6B1D2F',
  },
  cameraButtonText: {
    color: '#6B1D2F',
    fontSize: 14,
    fontWeight: '700',
  },
  footerNote: {
    fontSize: 12,
    color: '#999999',
    marginTop: 4,
  },
  deviceNote: {
    fontSize: 11,
    color: '#B0A8A8',
  },
});
