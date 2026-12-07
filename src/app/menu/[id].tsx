import React, { useState } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Modal,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as DocumentPicker from 'expo-document-picker';
import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';
import {
  formatFileSize,
  triggerImpact,
  triggerNotification,
} from '@/utils/coffee-helpers';

type OrderStatus = 'unpaid' | 'verifying' | 'waiting' | 'brewing' | 'done';

export default function MenuDetail() {
  const { id, name, price, image, category } = useLocalSearchParams();
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [showQRModal, setShowQRModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [orderStatus, setOrderStatus] = useState<OrderStatus>('unpaid');
  const [statusText, setStatusText] = useState('Menunggu konfirmasi kasir...');
  const [document, setDocument] = useState<DocumentPicker.DocumentPickerAsset | null>(
    null
  );
  const [copiedRef, setCopiedRef] = useState(false);

  const parsedPrice = Number(price) || 0;
  const tax = Math.round(parsedPrice * 0.1);
  const total = parsedPrice + tax;
  const orderRef = `QRIS-SENJA-${id || '1'}-${total}`;

  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=QRIS_KEDAI_SENJA_RP_${total}`;

  const handlePickDocument = async () => {
    await triggerImpact(Haptics.ImpactFeedbackStyle.Light);
    try {
      const result = await DocumentPicker.getDocumentAsync({
        copyToCacheDirectory: true,
      });
      if (!result.canceled && result.assets.length > 0) {
        setDocument(result.assets[0]);
        await triggerNotification(Haptics.NotificationFeedbackType.Success);
      }
    } catch {
      await triggerNotification(Haptics.NotificationFeedbackType.Error);
    }
  };

  const handleCopyReference = async () => {
    await Clipboard.setStringAsync(orderRef);
    await triggerImpact(Haptics.ImpactFeedbackStyle.Light);
    setCopiedRef(true);
    setTimeout(() => {
      setCopiedRef(false);
    }, 2000);
  };

  const verifikasiPembayaranQRIS = (): Promise<string> => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const sukses = true;
        if (sukses) {
          resolve('Pembayaran Rp ' + total.toLocaleString('id-ID') + ' Berhasil Diterima!');
        } else {
          reject('Gagal memverifikasi transaksi.');
        }
      }, 1500);
    });
  };

  const delayStatus = (
    ms: number,
    statusMessage: string,
    nextStatus: OrderStatus
  ): Promise<void> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        setStatusText(statusMessage);
        setOrderStatus(nextStatus);
        resolve();
      }, ms);
    });
  };

  const handleSimulasiBayar = async () => {
    await triggerImpact(Haptics.ImpactFeedbackStyle.Medium);
    setLoading(true);

    verifikasiPembayaranQRIS()
      .then(async () => {
        setLoading(false);
        setShowQRModal(false);
        setShowSuccessModal(true);
        setOrderStatus('waiting');
        setStatusText('Menunggu antrean barista...');
        await triggerNotification(Haptics.NotificationFeedbackType.Success);

        return delayStatus(2500, 'Barista sedang meracik biji kopi...', 'brewing');
      })
      .then(async () => {
        await delayStatus(
          3000,
          'Pesanan selesai & siap diambil di meja pick-up!',
          'done'
        );
        await triggerNotification(Haptics.NotificationFeedbackType.Success);
      })
      .catch(async (err) => {
        setLoading(false);
        await triggerNotification(Haptics.NotificationFeedbackType.Error);
        alert(err);
      });
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="light" />

      <View style={styles.header}>
        <Text style={styles.headerSubtitle}>CHECKOUT PESANAN #{id}</Text>
        <Text style={styles.headerTitle}>Konfirmasi Pembayaran</Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.topCards}>
          <View style={styles.card}>
            <View style={styles.itemRow}>
              {image ? (
                <Image source={{ uri: String(image) }} style={styles.itemImage} />
              ) : (
                <View style={[styles.itemImage, styles.placeholderImage]}>
                  <Text style={{ fontSize: 24 }}>☕</Text>
                </View>
              )}

              <View style={styles.itemDetail}>
                <Text style={styles.categoryText}>{category || 'Specialty Coffee'}</Text>
                <Text style={styles.itemName}>{name}</Text>
                <Text style={styles.itemPrice}>
                  Rp {parsedPrice.toLocaleString('id-ID')}
                </Text>
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.billRow}>
              <Text style={styles.billLabel}>Harga Menu</Text>
              <Text style={styles.billValue}>Rp {parsedPrice.toLocaleString('id-ID')}</Text>
            </View>
            <View style={styles.billRow}>
              <Text style={styles.billLabel}>PB1 (Pajak Restoran 10%)</Text>
              <Text style={styles.billValue}>Rp {tax.toLocaleString('id-ID')}</Text>
            </View>

            <View style={styles.divider} />

            <View style={styles.billRow}>
              <Text style={styles.totalLabel}>Total Tagihan</Text>
              <Text style={styles.totalValue}>Rp {total.toLocaleString('id-ID')}</Text>
            </View>
          </View>

          <View style={styles.card}>
            <View style={styles.docHeaderRow}>
              <View style={styles.docTitleGroup}>
                <Text style={styles.docSectionLabel}>LAMPIRAN PESANAN</Text>
                <Text style={styles.docSectionTitle}>
                  Bukti Transfer / Voucher PDF
                </Text>
              </View>
              <TouchableOpacity
                style={styles.pickDocButton}
                activeOpacity={0.85}
                onPress={handlePickDocument}
              >
                <Text style={styles.pickDocButtonText}>Pilih File</Text>
              </TouchableOpacity>
            </View>

            {document && (
              <View style={styles.docResultBox}>
                <View style={styles.docInfoRow}>
                  <Text style={styles.docInfoLabel}>Nama File</Text>
                  <Text style={styles.docInfoValue} numberOfLines={1}>
                    {document.name}
                  </Text>
                </View>
                <View style={styles.docInfoRow}>
                  <Text style={styles.docInfoLabel}>Ukuran</Text>
                  <Text style={styles.docInfoValue}>
                    {formatFileSize(document.size)}
                  </Text>
                </View>
                <View style={styles.docInfoRow}>
                  <Text style={styles.docInfoLabel}>MIME Type</Text>
                  <Text style={styles.docInfoValue}>
                    {document.mimeType ?? 'Tidak diketahui'}
                  </Text>
                </View>
                <View style={styles.docUriBox}>
                  <Text style={styles.docInfoLabel}>URI File</Text>
                  <Text style={styles.docUriText} numberOfLines={2}>
                    {document.uri}
                  </Text>
                </View>
                <TouchableOpacity
                  style={styles.removeDocButton}
                  onPress={() => setDocument(null)}
                >
                  <Text style={styles.removeDocText}>Hapus Lampiran</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>

        <View style={styles.buttonGroup}>
          <TouchableOpacity
            style={styles.payButton}
            activeOpacity={0.85}
            onPress={async () => {
              await triggerImpact(Haptics.ImpactFeedbackStyle.Medium);
              setShowQRModal(true);
            }}
          >
            <Text style={styles.payButtonText}>Bayar Sekarang via QRIS</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.backButton}
            activeOpacity={0.8}
            onPress={() => router.back()}
          >
            <Text style={styles.backButtonText}>← Batal & Pilih Menu Lain</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      <Modal visible={showQRModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.qrisBrand}>QRIS</Text>
            <Text style={styles.qrisSub}>Kedai Kopi Senja Gateway</Text>

            <View style={styles.qrWrapper}>
              <Image source={{ uri: qrCodeUrl }} style={styles.qrImage} />
            </View>

            <Text style={styles.nominalText}>Rp {total.toLocaleString('id-ID')}</Text>
            <Text style={styles.instruksi}>
              Scan QRIS via m-Banking / e-Wallet apa saja
            </Text>

            <TouchableOpacity
              style={styles.copyRefButton}
              activeOpacity={0.8}
              onPress={handleCopyReference}
            >
              <Text style={styles.copyRefText}>
                {copiedRef ? 'Kode Ref Tersalin!' : `Salin Ref: ${orderRef}`}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.simulatePayButton}
              onPress={handleSimulasiBayar}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.simulatePayButtonText}>
                  ⚡ Simulasi Berhasil Bayar
                </Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => setShowQRModal(false)}
              disabled={loading}
            >
              <Text style={styles.cancelButtonText}>Tutup</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Modal visible={showSuccessModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.successCard}>
            <View style={styles.successIconWrapper}>
              <Text style={styles.successCheck}>✓</Text>
            </View>

            <Text style={styles.successTitle}>Pembayaran Berhasil!</Text>
            <Text style={styles.successSub}>
              Transaksi Rp {total.toLocaleString('id-ID')} telah diverifikasi sistem.
            </Text>

            <View style={styles.statusBox}>
              <Text style={styles.statusBoxLabel}>STATUS PESANAN</Text>

              <View style={styles.statusDynamicRow}>
                {orderStatus !== 'done' && (
                  <ActivityIndicator
                    size="small"
                    color="#6B1D2F"
                    style={{ marginRight: 8 }}
                  />
                )}
                {orderStatus === 'done' && (
                  <Text style={{ marginRight: 8, fontSize: 16 }}>🎉</Text>
                )}
                <Text style={styles.statusDynamicText}>{statusText}</Text>
              </View>

              <View style={styles.stepContainer}>
                <View style={[styles.stepDot, styles.stepActive]} />
                <View
                  style={[
                    styles.stepLine,
                    orderStatus !== 'waiting' && styles.stepActive,
                  ]}
                />
                <View
                  style={[
                    styles.stepDot,
                    orderStatus !== 'waiting' && styles.stepActive,
                  ]}
                />
                <View
                  style={[styles.stepLine, orderStatus === 'done' && styles.stepActive]}
                />
                <View
                  style={[styles.stepDot, orderStatus === 'done' && styles.stepActive]}
                />
              </View>
              <View style={styles.stepLabels}>
                <Text style={styles.stepLabelText}>Menunggu</Text>
                <Text style={styles.stepLabelText}>Diracik</Text>
                <Text style={styles.stepLabelText}>Selesai</Text>
              </View>
            </View>

            <TouchableOpacity
              style={styles.homeButton}
              activeOpacity={0.85}
              onPress={() => {
                setShowSuccessModal(false);
                router.replace('/');
              }}
            >
              <Text style={styles.homeButtonText}>Kembali ke Beranda</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#F9F6F6' },
  header: {
    backgroundColor: '#6B1D2F',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 24,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  headerSubtitle: {
    fontSize: 11,
    letterSpacing: 2,
    color: '#E0B4B4',
    fontWeight: '700',
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginTop: 4,
  },
  container: {
    flexGrow: 1,
    padding: 20,
    justifyContent: 'space-between',
    gap: 16,
  },
  topCards: {
    gap: 14,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 18,
    elevation: 3,
    shadowColor: '#6B1D2F',
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
  },
  itemRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  itemImage: {
    width: 76,
    height: 76,
    borderRadius: 14,
    backgroundColor: '#EEE',
  },
  placeholderImage: { justifyContent: 'center', alignItems: 'center' },
  itemDetail: { flex: 1 },
  categoryText: {
    fontSize: 11,
    color: '#6B1D2F',
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  itemName: {
    fontSize: 17,
    fontWeight: '700',
    color: '#222222',
    marginTop: 2,
  },
  itemPrice: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666666',
    marginTop: 4,
  },
  divider: { height: 1, backgroundColor: '#F0ECEC', marginVertical: 14 },
  billRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  billLabel: { fontSize: 13, color: '#777777' },
  billValue: { fontSize: 13, color: '#333333', fontWeight: '500' },
  totalLabel: { fontSize: 15, fontWeight: '700', color: '#222222' },
  totalValue: { fontSize: 17, fontWeight: '800', color: '#6B1D2F' },
  docHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },
  docTitleGroup: {
    flex: 1,
  },
  docSectionLabel: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
    color: '#888888',
  },
  docSectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#222222',
    marginTop: 2,
  },
  pickDocButton: {
    backgroundColor: '#F5EBEB',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 12,
  },
  pickDocButtonText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#6B1D2F',
  },
  docResultBox: {
    marginTop: 12,
    backgroundColor: '#FAF7F7',
    borderRadius: 12,
    padding: 12,
    gap: 6,
  },
  docInfoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  docInfoLabel: {
    fontSize: 12,
    color: '#666666',
  },
  docInfoValue: {
    fontSize: 12,
    fontWeight: '700',
    color: '#222222',
    flexShrink: 1,
    textAlign: 'right',
  },
  docUriBox: {
    marginTop: 4,
    gap: 2,
  },
  docUriText: {
    fontSize: 11,
    color: '#666666',
  },
  removeDocButton: {
    marginTop: 6,
    alignSelf: 'flex-end',
  },
  removeDocText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#B02A37',
  },
  buttonGroup: { gap: 12, marginBottom: 10 },
  payButton: {
    backgroundColor: '#6B1D2F',
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#6B1D2F',
    shadowOpacity: 0.3,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  payButtonText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
  backButton: {
    paddingVertical: 14,
    borderRadius: 16,
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E6DFDF',
  },
  backButtonText: { color: '#666666', fontSize: 14, fontWeight: '600' },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
    width: '100%',
    maxWidth: 340,
  },
  qrisBrand: { fontSize: 24, fontWeight: '900', color: '#111' },
  qrisSub: { fontSize: 12, color: '#777', marginTop: 2, marginBottom: 16 },
  qrWrapper: {
    padding: 10,
    backgroundColor: '#FFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#EEE',
  },
  qrImage: { width: 200, height: 200 },
  nominalText: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#6B1D2F',
    marginTop: 14,
  },
  instruksi: {
    fontSize: 11,
    color: '#888',
    textAlign: 'center',
    marginTop: 6,
  },
  copyRefButton: {
    marginTop: 12,
    backgroundColor: '#F5EBEB',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 10,
  },
  copyRefText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#6B1D2F',
  },
  simulatePayButton: {
    backgroundColor: '#27ae60',
    paddingVertical: 13,
    borderRadius: 12,
    width: '100%',
    alignItems: 'center',
    marginTop: 14,
  },
  simulatePayButtonText: { color: '#FFF', fontWeight: 'bold', fontSize: 14 },
  cancelButton: { marginTop: 12, paddingVertical: 6 },
  cancelButtonText: { color: '#888', fontSize: 13 },
  successCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
    width: '100%',
    maxWidth: 340,
  },
  successIconWrapper: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#E8F8EE',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  successCheck: { fontSize: 32, color: '#27ae60', fontWeight: 'bold' },
  successTitle: { fontSize: 20, fontWeight: 'bold', color: '#222' },
  successSub: {
    fontSize: 13,
    color: '#666',
    textAlign: 'center',
    marginTop: 6,
    marginBottom: 18,
  },
  statusBox: {
    backgroundColor: '#FAF7F7',
    width: '100%',
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#F0ECEC',
    marginBottom: 20,
  },
  statusBoxLabel: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
    color: '#6B1D2F',
    marginBottom: 8,
  },
  statusDynamicRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  statusDynamicText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#333',
    flexShrink: 1,
  },
  stepContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
  },
  stepDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#DDD',
  },
  stepLine: { flex: 1, height: 3, backgroundColor: '#DDD' },
  stepActive: { backgroundColor: '#6B1D2F' },
  stepLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  stepLabelText: { fontSize: 10, color: '#888', fontWeight: '500' },
  homeButton: {
    backgroundColor: '#6B1D2F',
    paddingVertical: 14,
    borderRadius: 14,
    width: '100%',
    alignItems: 'center',
  },
  homeButtonText: { color: '#FFF', fontWeight: 'bold', fontSize: 14 },
});
