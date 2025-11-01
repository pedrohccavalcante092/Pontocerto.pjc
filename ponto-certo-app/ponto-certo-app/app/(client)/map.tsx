import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Linking, Alert } from "react-native"
import { useEffect, useState } from "react"
import MapView, { Marker, PROVIDER_GOOGLE } from "react-native-maps"
import { supabase } from "../../lib/supabase"
import type { VendedorWithLocation, Product } from "../../lib/types"
import { getCurrentLocation, requestLocationPermission, calculateDistance } from "../../lib/location-service"
import { useRouter } from "expo-router"

import React from "react";

export default function ClientMapScreen() {
  const router = useRouter()
  const [vendedores, setVendedores] = useState<VendedorWithLocation[]>([])
  const [selectedVendedor, setSelectedVendedor] = useState<VendedorWithLocation | null>(null)
  const [products, setProducts] = useState<Product[]>([])
  const [userLocation, setUserLocation] = useState<{
    latitude: number
    longitude: number
  } | null>(null)

  useEffect(() => {
    initializeMap()
    subscribeToVendedores()
  }, [])

  async function initializeMap() {
    const hasPermission = await requestLocationPermission()
    if (!hasPermission) {
      Alert.alert("Permissão negada", "Precisamos da sua localização para funcionar")
      return
    }

    const location = await getCurrentLocation()
    setUserLocation(location)
    loadVendedores(location)
  }

  async function loadVendedores(userLoc: { latitude: number; longitude: number }) {
    const { data: vendedoresData } = await supabase
      .from("users")
      .select("*")
      .eq("user_type", "vendedor")
      .eq("is_active", true)

    if (!vendedoresData) return

    const { data: locationsData } = await supabase
      .from("locations")
      .select("*")
      .in(
        "vendedor_id",
        vendedoresData.map((v) => v.id),
      )

    const vendedorsWithLocation = vendedoresData
      .map((vendedor) => {
        const location = locationsData?.find((l) => l.vendedor_id === vendedor.id)
        if (!location) return null

        const distance = calculateDistance(userLoc.latitude, userLoc.longitude, location.latitude, location.longitude)

        return {
          ...vendedor,
          location,
          distance,
        }
      })
      .filter((v): v is VendedorWithLocation => v !== null)
      .sort((a, b) => (a.distance || 0) - (b.distance || 0))

    setVendedores(vendedorsWithLocation)
  }

  function subscribeToVendedores() {
    const channel = supabase
      .channel("locations-changes")
      .on("postgres_changes", { event: "*", schema: "public", table: "locations" }, () => {
        if (userLocation) {
          loadVendedores(userLocation)
        }
      })
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }

  async function handleVendedorPress(vendedor: VendedorWithLocation) {
    setSelectedVendedor(vendedor)

    const { data } = await supabase.from("products").select("*").eq("vendedor_id", vendedor.id).eq("is_available", true)

    setProducts(data || [])
  }

  function openWhatsApp(phone: string) {
    const url = `https://wa.me/55${phone.replace(/\D/g, "")}`
    Linking.openURL(url)
  }

  if (!userLocation) {
    return (
      <View style={styles.loading}>
        <Text>Carregando mapa...</Text>
      </View>
    )
  }

  return (
    <View style={styles.container}>
      <MapView
        provider={PROVIDER_GOOGLE}
        style={styles.map}
        initialRegion={{
          latitude: userLocation.latitude,
          longitude: userLocation.longitude,
          latitudeDelta: 0.02,
          longitudeDelta: 0.02,
        }}
        showsUserLocation
      >
        {vendedores.map((vendedor) => (
          <Marker
            key={vendedor.id}
            coordinate={{
              latitude: vendedor.location!.latitude,
              longitude: vendedor.location!.longitude,
            }}
            title={vendedor.business_name || vendedor.name}
            description={vendedor.category}
            onPress={() => handleVendedorPress(vendedor)}
          />
        ))}
      </MapView>

      <View style={styles.header}>
        <Text style={styles.headerTitle}>Vendedores Próximos</Text>
        <TouchableOpacity onPress={() => router.push("/profile")}>
          <Text style={styles.profileButton}>👤</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.vendedorList}>
        {vendedores.map((vendedor) => (
          <TouchableOpacity key={vendedor.id} style={styles.vendedorCard} onPress={() => handleVendedorPress(vendedor)}>
            <View style={styles.vendedorInfo}>
              <Text style={styles.vendedorName}>{vendedor.business_name || vendedor.name}</Text>
              <Text style={styles.vendedorCategory}>{vendedor.category}</Text>
              <Text style={styles.vendedorDistance}>📍 {vendedor.distance?.toFixed(1)} km</Text>
            </View>
            <TouchableOpacity style={styles.whatsappButton} onPress={() => openWhatsApp(vendedor.phone)}>
              <Text style={styles.whatsappText}>💬</Text>
            </TouchableOpacity>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {selectedVendedor && (
        <View style={styles.modal}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>{selectedVendedor.business_name || selectedVendedor.name}</Text>
            <Text style={styles.modalCategory}>{selectedVendedor.category}</Text>

            <Text style={styles.menuTitle}>Cardápio:</Text>
            <ScrollView style={styles.productList}>
              {products.map((product) => (
                <View key={product.id} style={styles.productCard}>
                  <Text style={styles.productName}>{product.name}</Text>
                  <Text style={styles.productPrice}>R$ {product.price.toFixed(2)}</Text>
                </View>
              ))}
            </ScrollView>

            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.modalButton} onPress={() => openWhatsApp(selectedVendedor.phone)}>
                <Text style={styles.modalButtonText}>Chamar no WhatsApp</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalButtonSecondary} onPress={() => setSelectedVendedor(null)}>
                <Text style={styles.modalButtonSecondaryText}>Fechar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}
    </View>
  )
}

// Removido componente duplicado e exportação padrão duplicada

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    flex: 1,
  },
  loading: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  header: {
    position: "absolute",
    top: 60,
    left: 16,
    right: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "bold",
  },
  profileButton: {
    fontSize: 24,
  },
  vendedorList: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    maxHeight: 200,
    backgroundColor: "#fff",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 16,
  },
  vendedorCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    backgroundColor: "#f9f9f9",
    borderRadius: 12,
    marginBottom: 12,
  },
  vendedorInfo: {
    flex: 1,
  },
  vendedorName: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 4,
  },
  vendedorCategory: {
    fontSize: 14,
    color: "#666",
    marginBottom: 4,
  },
  vendedorDistance: {
    fontSize: 12,
    color: "#FF9800",
  },
  whatsappButton: {
    padding: 8,
  },
  whatsappText: {
    fontSize: 24,
  },
  modal: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 24,
    width: "90%",
    maxHeight: "80%",
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 8,
  },
  modalCategory: {
    fontSize: 16,
    color: "#666",
    marginBottom: 16,
  },
  menuTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 12,
  },
  productList: {
    maxHeight: 200,
    marginBottom: 16,
  },
  productCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 12,
    backgroundColor: "#f9f9f9",
    borderRadius: 8,
    marginBottom: 8,
  },
  productName: {
    fontSize: 16,
  },
  productPrice: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#4CAF50",
  },
  modalButtons: {
    gap: 12,
  },
  modalButton: {
    backgroundColor: "#4CAF50",
    padding: 16,
    borderRadius: 8,
    alignItems: "center",
  },
  modalButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  modalButtonSecondary: {
    padding: 16,
    borderRadius: 8,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#ddd",
  },
  modalButtonSecondaryText: {
    color: "#666",
    fontSize: 16,
  },
})
