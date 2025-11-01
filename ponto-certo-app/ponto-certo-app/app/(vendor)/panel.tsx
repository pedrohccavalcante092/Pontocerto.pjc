import { View, Text, StyleSheet, TouchableOpacity, Switch, Alert } from "react-native"
import { useEffect, useState } from "react"
import { useRouter } from "expo-router"
import { supabase } from "../../lib/supabase"
import type { User } from "../../lib/types"
import { updateVendedorLocation, requestLocationPermission } from "../../lib/location-service"

export default function VendedorPanelScreen() {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [isActive, setIsActive] = useState(false)
  const [productCount, setProductCount] = useState(0)
    
  // Removido componente duplicado e exportação padrão duplicada
  const [locationInterval, setLocationInterval] = useState<NodeJS.Timeout | null>(null)

  useEffect(() => {
    loadUserData()
  }, [])

  async function loadUserData() {
    const {
      data: { user: authUser },
    } = await supabase.auth.getUser()
    if (!authUser) return

    const { data: userData } = await supabase.from("users").select("*").eq("id", authUser.id).single()

    if (userData) {
      setUser(userData)
      setIsActive(userData.is_active)
    }

    const { count } = await supabase
      .from("products")
      .select("*", { count: "exact", head: true })
      .eq("vendedor_id", authUser.id)

    setProductCount(count || 0)
  }

  async function toggleSellingMode(value: boolean) {
    if (!user) return

    if (value) {
      const hasPermission = await requestLocationPermission()
      if (!hasPermission) {
        Alert.alert("Permissão negada", "Precisamos da sua localização")
        return
      }

      try {
        await updateVendedorLocation(user.id)

        const interval = setInterval(async () => {
          await updateVendedorLocation(user.id)
        }, 30000) // Atualizar a cada 30 segundos

        setLocationInterval(interval)
      } catch (error) {
        Alert.alert("Erro", "Não foi possível obter sua localização")
        return
      }
    } else {
      if (locationInterval) {
        clearInterval(locationInterval)
        setLocationInterval(null)
      }

      await supabase.from("locations").delete().eq("vendedor_id", user.id)
    }

    await supabase.from("users").update({ is_active: value }).eq("id", user.id)

    setIsActive(value)
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Painel do Vendedor</Text>
        <TouchableOpacity onPress={() => router.push("/profile")}>
          <Text style={styles.profileButton}>👤</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Modo de Venda</Text>
        <View style={styles.switchContainer}>
          <Text style={styles.switchLabel}>{isActive ? "🟢 Vendendo agora" : "🔴 Inativo"}</Text>
          <Switch
            value={isActive}
            onValueChange={toggleSellingMode}
            trackColor={{ false: "#ddd", true: "#4CAF50" }}
            thumbColor={isActive ? "#fff" : "#f4f3f4"}
          />
        </View>
        {isActive && <Text style={styles.activeText}>Sua localização está sendo compartilhada com os clientes</Text>}
      </View>

      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{productCount}</Text>
          <Text style={styles.statLabel}>Produtos</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{user?.category || "-"}</Text>
          <Text style={styles.statLabel}>Categoria</Text>
        </View>
      </View>

      <TouchableOpacity style={styles.button} onPress={() => router.push("/(vendedor)/products")}>
        <Text style={styles.buttonText}>📦 Gerenciar Cardápio</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.buttonSecondary} onPress={() => router.push("/profile")}>
        <Text style={styles.buttonSecondaryText}>⚙️ Editar Perfil</Text>
      </TouchableOpacity>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    padding: 24,
    paddingTop: 60,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 32,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
  },
  profileButton: {
    fontSize: 24,
  },
  card: {
    backgroundColor: "#f9f9f9",
    padding: 20,
    borderRadius: 12,
    marginBottom: 24,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 16,
  },
  switchContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  switchLabel: {
    fontSize: 16,
    fontWeight: "600",
  },
  activeText: {
    marginTop: 12,
    fontSize: 14,
    color: "#4CAF50",
  },
  statsContainer: {
    flexDirection: "row",
    gap: 16,
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    backgroundColor: "#FF9800",
    padding: 20,
    borderRadius: 12,
    alignItems: "center",
  },
  statNumber: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#fff",
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 14,
    color: "#fff",
  },
  button: {
    backgroundColor: "#FF9800",
    padding: 16,
    borderRadius: 8,
    alignItems: "center",
    marginBottom: 12,
  },
  buttonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "600",
  },
  buttonSecondary: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 8,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#ddd",
  },
  buttonSecondaryText: {
    color: "#666",
    fontSize: 18,
    fontWeight: "600",
  },
})
