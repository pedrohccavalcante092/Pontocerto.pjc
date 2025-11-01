
import { View, Text, StyleSheet, TouchableOpacity } from "react-native"
import { useRouter } from "expo-router"
import { useEffect } from "react"
import { supabase } from "../lib/supabase"

export default function WelcomeScreen() {
  const router = useRouter()

  useEffect(() => {
    // Verificar se já está logado
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        // Buscar tipo de usuário e redirecionar
        supabase
          .from("users")
          .select("user_type")
          .eq("id", session.user.id)
          .single()
          .then(({ data }) => {
            if (data?.user_type === "vendor") {
              router.replace("/(vendor)/panel")
            } else {
              router.replace("/(client)/map")
            }
          })
      }
    })
  }, [])

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.logo}>🎯 Ponto Certo</Text>
        <Text style={styles.tagline}>Ache vendedores ambulantes perto de você!</Text>
      </View>

      <View style={styles.illustration}>
        <Text style={styles.emoji}>🗺️</Text>
      </View>

      <View style={styles.buttons}>
        <TouchableOpacity style={styles.primaryButton} onPress={() => router.push("/auth/login")}> 
          <Text style={styles.primaryButtonText}>Entrar</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.secondaryButton} onPress={() => router.push("/auth/register")}> 
          <Text style={styles.secondaryButtonText}>Criar Conta</Text>
        </TouchableOpacity>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    padding: 24,
    justifyContent: "space-between",
  },
  header: {
    marginTop: 80,
    alignItems: "center",
  },
  logo: {
    fontSize: 36,
    fontWeight: "bold",
    color: "#FF9800",
    marginBottom: 8,
  },
  tagline: {
    fontSize: 18,
    color: "#666",
    textAlign: "center",
  },
  illustration: {
    alignItems: "center",
    justifyContent: "center",
  },
  emoji: {
    fontSize: 120,
  },
  buttons: {
    gap: 16,
    marginBottom: 40,
  },
  primaryButton: {
    backgroundColor: "#FF9800",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
  },
  primaryButtonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "600",
  },
  secondaryButton: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#FF9800",
  },
  secondaryButtonText: {
    color: "#FF9800",
    fontSize: 18,
    fontWeight: "600",
  },
})
