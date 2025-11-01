import React from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Alert } from "react-native"
import { useState } from "react"
import { useRouter } from "expo-router"
import { supabase } from "../../lib/supabase"
import type { UserType } from "../../lib/types"

const RegisterScreen = () => {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [userType, setUserType] = useState<UserType>("cliente")
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    businessName: "",
    category: "",
  })

  async function handleRegister() {
    if (!formData.name || !formData.email || !formData.password || !formData.phone) {
      Alert.alert("Erro", "Preencha todos os campos obrigatórios")
      return
    }

    if (userType === "vendedor" && (!formData.businessName || !formData.category)) {
      Alert.alert("Erro", "Vendedores devem preencher nome do negócio e categoria")
      return
    }

    setLoading(true)

    try {
      // Criar usuário no Auth
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
      })

      if (authError) throw authError

      // Criar perfil na tabela users
      const { error: profileError } = await supabase.from("users").insert({
        id: authData.user!.id,
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
      user_type: userType,
        business_name: userType === "vendedor" ? formData.businessName : null,
        category: userType === "vendedor" ? formData.category : null,
        is_active: false,
      })

      if (profileError) throw profileError

      Alert.alert("Sucesso!", "Conta criada com sucesso. Faça login para continuar.", [
        { text: "OK", onPress: () => router.replace("/auth/login") },
      ])
    } catch (error: any) {
      Alert.alert("Erro", error.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Criar Conta</Text>
        <Text style={styles.subtitle}>Preencha seus dados para começar</Text>

        {/* Tipo de usuário */}
        <View style={styles.toggleContainer}>
          <TouchableOpacity
            style={[styles.toggleButton, userType === "cliente" && styles.toggleActive]}
            onPress={() => setUserType("cliente")}
          >
            <Text style={[styles.toggleText, userType === "cliente" && styles.toggleTextActive]}>Cliente</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.toggleButton, userType === "vendedor" && styles.toggleActive]}
            onPress={() => setUserType("vendedor")}
          >
            <Text style={[styles.toggleText, userType === "vendedor" && styles.toggleTextActive]}>Vendedor</Text>
          </TouchableOpacity>
        </View>

        {/* Campos comuns */}
        <TextInput
          style={styles.input}
          placeholder="Nome completo"
          value={formData.name}
          onChangeText={(text) => setFormData({ ...formData, name: text })}
        />

        <TextInput
          style={styles.input}
          placeholder="E-mail"
          keyboardType="email-address"
          autoCapitalize="none"
          value={formData.email}
          onChangeText={(text) => setFormData({ ...formData, email: text })}
        />

        <TextInput
          style={styles.input}
          placeholder="Senha"
          secureTextEntry
          value={formData.password}
          onChangeText={(text) => setFormData({ ...formData, password: text })}
        />

        <TextInput
          style={styles.input}
          placeholder="Telefone (com DDD)"
          keyboardType="phone-pad"
          value={formData.phone}
          onChangeText={(text) => setFormData({ ...formData, phone: text })}
        />

        {/* Campos específicos para vendedor */}
        {userType === "vendedor" && (
          <>
            <TextInput
              style={styles.input}
              placeholder="Nome do negócio"
              value={formData.businessName}
              onChangeText={(text) => setFormData({ ...formData, businessName: text })}
            />

            <TextInput
              style={styles.input}
              placeholder="Categoria (ex: Doces, Salgados, Bebidas)"
              value={formData.category}
              onChangeText={(text) => setFormData({ ...formData, category: text })}
            />
          </>
        )}

        <TouchableOpacity
          style={[styles.button, loading && styles.buttonDisabled]}
          onPress={handleRegister}
          disabled={loading}
        >
          <Text style={styles.buttonText}>{loading ? "Criando conta..." : "Criar Conta"}</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.link}>Já tem uma conta? Entrar</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  )
}

export default RegisterScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  content: {
    padding: 24,
    paddingTop: 60,
  },
  title: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: "#666",
    marginBottom: 32,
  },
  toggleContainer: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 24,
  },
  toggleButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: "#ddd",
    alignItems: "center",
  },
  toggleActive: {
    borderColor: "#FF9800",
    backgroundColor: "#FF9800",
  },
  toggleText: {
    fontSize: 16,
    color: "#666",
    fontWeight: "600",
  },
  toggleTextActive: {
    color: "#fff",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 16,
    fontSize: 16,
    marginBottom: 16,
  },
  button: {
    backgroundColor: "#FF9800",
    padding: 16,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 8,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "600",
  },
  link: {
    color: "#FF9800",
    textAlign: "center",
    marginTop: 16,
    fontSize: 16,
  },
})
