import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as Haptics from 'expo-haptics';
import { triggerImpact } from '@/utils/coffee-helpers';

interface CoffeeItem {
  id: number;
  name: string;
  category: string;
  price: number;
  rating: number;
  image: string;
  description: string;
}

export default function MenuScreen() {
  const router = useRouter();
  const [menuList, setMenuList] = useState<CoffeeItem[]>([]);
  const [baristaStatus, setBaristaStatus] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // 2. Custom Async Function menggunakan new Promise, resolve, dan reject
  const cekKesiapanBarista = (): Promise<string> => {
    return new Promise((resolve, reject) => {
      const isReady = true;
      setTimeout(() => {
        if (isReady) {
          resolve("Barista siap meracik pesanan");
        } else {
          reject("Barista sedang restock biji kopi");
        }
      }, 1000);
    });
  };

  // 3. Pre-built Async Function untuk External API Call
  const fetchCoffeeMenu = async (): Promise<CoffeeItem[]> => {
    // Memanggil API test untuk validasi koneksi server
    const response = await fetch('https://dummyjson.com/test');
    if (!response.ok) {
      throw new Error('Koneksi ke server kedai terputus');
    }

    // Data menu kopi artisan dengan aset visual
    return [
      {
        id: 1,
        name: "Senja Signature Latte",
        category: "Espresso Based",
        price: 28000,
        rating: 4.9,
        image: "https://images.unsplash.com/photo-1541167760496-1628856ab772?w=400&q=80",
        description: "Espresso house blend, steamed milk, dan sentuhan sirup karamel bakar."
      },
      {
        id: 2,
        name: "Maroon Velvet Macchiato",
        category: "Specialty",
        price: 32000,
        rating: 4.8,
        image: "https://images.unsplash.com/photo-1572442388796-11668a67e53d?w=400&q=80",
        description: "Paduan red velvet pekat, double ristretto, dan busa susu lembut."
      },
      {
        id: 3,
        name: "Spanish Cold Brew",
        category: "Cold Brew",
        price: 26000,
        rating: 4.7,
        image: "https://images.unsplash.com/photo-1517701604599-bb29b565090c?w=400&q=80",
        description: "Konsentrat kopi seduh dingin 16 jam dipadu susu kental manis gurih."
      },
      {
        id: 4,
        name: "Caramel Affogato",
        category: "Dessert Coffee",
        price: 24000,
        rating: 4.9,
        image: "https://images.unsplash.com/photo-1594910074213-9a3b9340989f?w=400&q=80",
        description: "Satu scoop gelato vanila premium diguyur double shot espresso panas."
      },
      {
        id: 5,
        name: "Iced Americano Reserve",
        category: "Black Coffee",
        price: 22000,
        rating: 4.6,
        image: "https://images.unsplash.com/photo-1517256064527-09c73fc73e38?w=400&q=80",
        description: "Biji kopi single origin Arabika Gayo dengan aroma fruity segar."
      }
    ];
  };

  useEffect(() => {
    // 4. Implementasi Promise chaining menggunakan .then() dan .catch()
    cekKesiapanBarista()
      .then((status) => {
        setBaristaStatus(status);
        return fetchCoffeeMenu();
      })
      .then((dataKopi) => {
        setMenuList(dataKopi);
        setLoading(false);
      })
      .catch((err) => {
        setErrorMessage(typeof err === 'string' ? err : err.message);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <View style={styles.centerScreen}>
        <ActivityIndicator size="large" color="#6B1D2F" />
        <Text style={styles.loadingText}>Menyiapkan Daftar Menu...</Text>
      </View>
    );
  }

  if (errorMessage) {
    return (
      <View style={styles.centerScreen}>
        <Text style={styles.errorText}>Terjadi Kendala</Text>
        <Text style={styles.errorSub}>{errorMessage}</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="light" />
      
      {/* Header Maroon */}
      <View style={styles.header}>
        <View style={styles.headerTopRow}>
          <View>
            <Text style={styles.headerSubtitle}>KEDAI KOPI SENJA</Text>
            <Text style={styles.headerTitle}>Pilihan Kopi Terbaik</Text>
          </View>
          <TouchableOpacity
            style={styles.scanHeaderButton}
            activeOpacity={0.8}
            onPress={async () => {
              await triggerImpact(Haptics.ImpactFeedbackStyle.Light);
              router.push('/camera');
            }}
          >
            <Text style={styles.scanHeaderText}>📷 Scan</Text>
          </TouchableOpacity>
        </View>
        
        {/* Status Barista Chip */}
        <View style={styles.statusChip}>
          <View style={styles.statusDot} />
          <Text style={styles.statusText}>{baristaStatus}</Text>
        </View>
      </View>

      {/* List Card Menu */}
      <FlatList
        data={menuList}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Image source={{ uri: item.image }} style={styles.cardImage} />
            
            <View style={styles.cardContent}>
              <View style={styles.categoryRow}>
                <Text style={styles.categoryBadge}>{item.category}</Text>
                <Text style={styles.ratingText}>★ {item.rating}</Text>
              </View>

              <Text style={styles.itemName}>{item.name}</Text>
              <Text style={styles.itemDescription} numberOfLines={2}>
                {item.description}
              </Text>

              <View style={styles.bottomRow}>
                <Text style={styles.itemPrice}>
                  Rp {item.price.toLocaleString('id-ID')}
                </Text>
                <TouchableOpacity
                  style={styles.orderButton}
                  activeOpacity={0.8}
                  onPress={async () => {
                    await triggerImpact(Haptics.ImpactFeedbackStyle.Light);
                    router.push({
                      pathname: '/menu/[id]',
                      params: {
                        id: item.id,
                        name: item.name,
                        price: item.price,
                        image: item.image,
                        category: item.category,
                      },
                    });
                  }}
                >
                  <Text style={styles.orderButtonText}>+ Pesan</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F9F6F6',
  },
  centerScreen: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#6B1D2F',
    fontWeight: '600',
  },
  errorText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#6B1D2F',
  },
  errorSub: {
    fontSize: 14,
    color: '#666666',
    marginTop: 6,
  },
  header: {
    backgroundColor: '#6B1D2F', // Deep Maroon
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 24,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
  },
  headerSubtitle: {
    fontSize: 12,
    letterSpacing: 2,
    color: '#E0B4B4',
    fontWeight: '700',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginTop: 4,
  },
  headerTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  scanHeaderButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 16,
  },
  scanHeaderText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  statusChip: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    paddingVertical: 5,
    paddingHorizontal: 12,
    borderRadius: 20,
    marginTop: 12,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#4EFA94',
    marginRight: 8,
  },
  statusText: {
    fontSize: 12,
    color: '#FFFFFF',
    fontWeight: '500',
  },
  listContainer: {
    padding: 16,
    paddingBottom: 32,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    marginBottom: 16,
    flexDirection: 'row',
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#6B1D2F',
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },
  cardImage: {
    width: 110,
    height: '100%',
    backgroundColor: '#EEE',
  },
  cardContent: {
    flex: 1,
    padding: 14,
    justifyContent: 'space-between',
  },
  categoryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  categoryBadge: {
    fontSize: 11,
    color: '#6B1D2F',
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  ratingText: {
    fontSize: 12,
    color: '#D48B00',
    fontWeight: '700',
  },
  itemName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#222222',
    marginTop: 2,
  },
  itemDescription: {
    fontSize: 12,
    color: '#777777',
    marginTop: 4,
    lineHeight: 16,
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
  },
  itemPrice: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#6B1D2F',
  },
  orderButton: {
    backgroundColor: '#6B1D2F',
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 20,
  },
  orderButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
});