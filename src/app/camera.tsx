import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  CameraView,
  CameraType,
  useCameraPermissions,
  BarcodeScanningResult,
} from 'expo-camera';
import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { triggerImpact, triggerNotification } from '@/utils/coffee-helpers';

export default function CameraScreen() {
  const router = useRouter();
  const cameraRef = useRef<CameraView>(null);
  const [permission, requestPermission] = useCameraPermissions();
  const [facing, setFacing] = useState<CameraType>('back');
  const [torchEnabled, setTorchEnabled] = useState(false);
  const [capturing, setCapturing] = useState(false);
  const [capturedPhotoUri, setCapturedPhotoUri] = useState<string | null>(null);
  const [scannedResult, setScannedResult] = useState<{
    type: string;
    data: string;
  } | null>(null);
  const [copiedScan, setCopiedScan] = useState(false);

  const toggleCameraFacing = async () => {
    await triggerImpact(Haptics.ImpactFeedbackStyle.Light);
    setFacing((current) => (current === 'back' ? 'front' : 'back'));
  };

  const toggleTorch = async () => {
    await triggerImpact(Haptics.ImpactFeedbackStyle.Light);
    setTorchEnabled((current) => !current);
  };

  const handleBarcodeScanned = async (result: BarcodeScanningResult) => {
    if (scannedResult) {
      return;
    }
    await triggerNotification(Haptics.NotificationFeedbackType.Success);
    setScannedResult({
      type: result.type,
      data: result.data,
    });
    setCopiedScan(false);
  };

  const handleTakePhoto = async () => {
    if (!cameraRef.current || capturing) {
      return;
    }
    setCapturing(true);
    try {
      await triggerImpact(Haptics.ImpactFeedbackStyle.Medium);
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.7,
      });
      if (photo?.uri) {
        setCapturedPhotoUri(photo.uri);
        await triggerNotification(Haptics.NotificationFeedbackType.Success);
      }
    } catch {
      await triggerNotification(Haptics.NotificationFeedbackType.Error);
    } finally {
      setCapturing(false);
    }
  };

  const handleCopyScannedData = async () => {
    if (!scannedResult) {
      return;
    }
    await Clipboard.setStringAsync(scannedResult.data);
    await triggerImpact(Haptics.ImpactFeedbackStyle.Light);
    setCopiedScan(true);
  };

  if (!permission) {
    return (
      <SafeAreaView style={styles.centerScreen}>
        <StatusBar style="dark" />
        <ActivityIndicator size="large" color="#6B1D2F" />
        <Text style={styles.loadingText}>Memeriksa izin kamera...</Text>
      </SafeAreaView>
    );
  }

  if (!permission.granted) {
    return (
      <SafeAreaView style={styles.permissionScreen}>
        <StatusBar style="dark" />
        <View style={styles.permissionCard}>
          <Text style={styles.permissionEmoji}>📷</Text>
          <Text style={styles.permissionTitle}>Akses Kamera Diperlukan</Text>
          <Text style={styles.permissionDesc}>
            Kedai Kopi Senja membutuhkan izin kamera untuk memindai QR Code meja dan mengambil foto pesanan Anda.
          </Text>

          <TouchableOpacity
            style={styles.primaryButton}
            activeOpacity={0.85}
            onPress={async () => {
              await triggerImpact(Haptics.ImpactFeedbackStyle.Medium);
              await requestPermission();
            }}
          >
            <Text style={styles.primaryButtonText}>Izinkan Kamera</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.secondaryButton}
            activeOpacity={0.8}
            onPress={() => router.back()}
          >
            <Text style={styles.secondaryButtonText}>← Kembali</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="light" />

      <View style={styles.header}>
        <TouchableOpacity
          style={styles.headerBackButton}
          onPress={() => router.back()}
          activeOpacity={0.8}
        >
          <Text style={styles.headerBackText}>← Kembali</Text>
        </TouchableOpacity>
        <View style={styles.headerTextGroup}>
          <Text style={styles.headerSubtitle}>CAMERA & QR SCANNER</Text>
          <Text style={styles.headerTitle}>Scan Meja / Foto Kopi</Text>
        </View>
      </View>

      <View style={styles.cameraContainer}>
        {capturedPhotoUri ? (
          <View style={styles.previewWrapper}>
            <Image
              source={{ uri: capturedPhotoUri }}
              style={styles.previewImage}
              resizeMode="cover"
            />
            <View style={styles.previewFooter}>
              <Text style={styles.previewLabel}>Foto Pesanan Tersimpan</Text>
              <Text style={styles.previewUri} numberOfLines={2}>
                {capturedPhotoUri}
              </Text>
              <TouchableOpacity
                style={styles.primaryButton}
                activeOpacity={0.85}
                onPress={async () => {
                  await triggerImpact(Haptics.ImpactFeedbackStyle.Light);
                  setCapturedPhotoUri(null);
                }}
              >
                <Text style={styles.primaryButtonText}>Ambil Foto Ulang</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <CameraView
            ref={cameraRef}
            style={styles.camera}
            facing={facing}
            enableTorch={torchEnabled}
            barcodeScannerSettings={{
              barcodeTypes: ['qr'],
            }}
            onBarcodeScanned={scannedResult ? undefined : handleBarcodeScanned}
          >
            <View style={styles.overlayTop}>
              <View style={styles.modePill}>
                <Text style={styles.modePillText}>
                  Kamera: {facing === 'back' ? 'Belakang' : 'Depan'}
                </Text>
              </View>
              {facing === 'back' && (
                <TouchableOpacity
                  style={[styles.torchButton, torchEnabled && styles.torchButtonActive]}
                  onPress={toggleTorch}
                  activeOpacity={0.8}
                >
                  <Text style={styles.torchButtonText}>
                    {torchEnabled ? 'Flash: ON' : 'Flash: OFF'}
                  </Text>
                </TouchableOpacity>
              )}
            </View>

            <View style={styles.scanGuideWrapper}>
              <View style={styles.scanFrame} />
              <Text style={styles.scanGuideText}>
                Arahkan ke QR Meja atau potret momen kopi Anda
              </Text>
            </View>

            {scannedResult && (
              <View style={styles.scanResultCard}>
                <Text style={styles.scanResultLabel}>
                  QR TERDETEKSI ({scannedResult.type.toUpperCase()})
                </Text>
                <Text style={styles.scanResultData} numberOfLines={2}>
                  {scannedResult.data}
                </Text>
                <View style={styles.scanResultActions}>
                  <TouchableOpacity
                    style={styles.smallMaroonButton}
                    onPress={handleCopyScannedData}
                  >
                    <Text style={styles.smallMaroonButtonText}>
                      {copiedScan ? 'Tersalin!' : 'Salin Data'}
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.smallOutlineButton}
                    onPress={() => {
                      setScannedResult(null);
                      setCopiedScan(false);
                    }}
                  >
                    <Text style={styles.smallOutlineButtonText}>Scan Ulang</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}

            <View style={styles.controlsBar}>
              <TouchableOpacity
                style={styles.controlButton}
                onPress={toggleCameraFacing}
                activeOpacity={0.8}
              >
                <Text style={styles.controlButtonText}>Ganti Kamera</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.shutterOuter}
                onPress={handleTakePhoto}
                disabled={capturing}
                activeOpacity={0.8}
              >
                {capturing ? (
                  <ActivityIndicator color="#6B1D2F" />
                ) : (
                  <View style={styles.shutterInner} />
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.controlButton}
                onPress={() => router.push('/menu')}
                activeOpacity={0.8}
              >
                <Text style={styles.controlButtonText}>Buka Menu</Text>
              </TouchableOpacity>
            </View>
          </CameraView>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#1A0A0E',
  },
  centerScreen: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F9F6F6',
    padding: 24,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#6B1D2F',
    fontWeight: '600',
  },
  permissionScreen: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F9F6F6',
    padding: 24,
  },
  permissionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 24,
    width: '100%',
    alignItems: 'center',
    shadowColor: '#6B1D2F',
    shadowOpacity: 0.1,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  permissionEmoji: {
    fontSize: 40,
    marginBottom: 12,
  },
  permissionTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#222222',
    textAlign: 'center',
  },
  permissionDesc: {
    fontSize: 14,
    color: '#666666',
    textAlign: 'center',
    lineHeight: 20,
    marginTop: 8,
    marginBottom: 20,
  },
  header: {
    backgroundColor: '#6B1D2F',
    paddingHorizontal: 18,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerBackButton: {
    backgroundColor: 'rgba(255,255,255,0.16)',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 12,
  },
  headerBackText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  headerTextGroup: {
    flex: 1,
  },
  headerSubtitle: {
    fontSize: 10,
    letterSpacing: 1.5,
    color: '#E0B4B4',
    fontWeight: '700',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  cameraContainer: {
    flex: 1,
  },
  camera: {
    flex: 1,
    justifyContent: 'space-between',
    padding: 18,
  },
  overlayTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  modePill: {
    backgroundColor: 'rgba(0,0,0,0.55)',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 16,
  },
  modePillText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  torchButton: {
    backgroundColor: 'rgba(0,0,0,0.55)',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 16,
  },
  torchButtonActive: {
    backgroundColor: '#D48B00',
  },
  torchButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  scanGuideWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  scanFrame: {
    width: 220,
    height: 220,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.85)',
    backgroundColor: 'rgba(107, 29, 47, 0.08)',
  },
  scanGuideText: {
    marginTop: 12,
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    overflow: 'hidden',
  },
  scanResultCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    gap: 8,
  },
  scanResultLabel: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
    color: '#6B1D2F',
  },
  scanResultData: {
    fontSize: 14,
    fontWeight: '600',
    color: '#222222',
  },
  scanResultActions: {
    flexDirection: 'row',
    gap: 10,
  },
  smallMaroonButton: {
    backgroundColor: '#6B1D2F',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 10,
  },
  smallMaroonButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  smallOutlineButton: {
    borderWidth: 1,
    borderColor: '#6B1D2F',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 10,
  },
  smallOutlineButtonText: {
    color: '#6B1D2F',
    fontSize: 12,
    fontWeight: '700',
  },
  controlsBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.55)',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 24,
  },
  controlButton: {
    backgroundColor: 'rgba(255,255,255,0.18)',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 14,
    minWidth: 96,
    alignItems: 'center',
  },
  controlButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  shutterOuter: {
    width: 66,
    height: 66,
    borderRadius: 33,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#E0B4B4',
  },
  shutterInner: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#6B1D2F',
  },
  previewWrapper: {
    flex: 1,
    backgroundColor: '#F9F6F6',
  },
  previewImage: {
    flex: 1,
    width: '100%',
  },
  previewFooter: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    gap: 8,
  },
  previewLabel: {
    fontSize: 16,
    fontWeight: '800',
    color: '#222222',
  },
  previewUri: {
    fontSize: 12,
    color: '#666666',
    marginBottom: 8,
  },
  primaryButton: {
    backgroundColor: '#6B1D2F',
    width: '100%',
    paddingVertical: 14,
    borderRadius: 16,
    alignItems: 'center',
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  secondaryButton: {
    marginTop: 10,
    width: '100%',
    paddingVertical: 14,
    borderRadius: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E6DFDF',
  },
  secondaryButtonText: {
    color: '#666666',
    fontSize: 14,
    fontWeight: '600',
  },
});
