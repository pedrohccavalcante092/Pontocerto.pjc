import { Stack } from "expo-router"
import { useEffect, useState } from "react"
import { supabase } from "../lib/supabase"
import type { Session } from "@supabase/supabase-js"

export default function RootLayout() {
  const [session, setSession] = useState<Session | null>(null)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
    })

    return () => subscription.unsubscribe()
  }, [])

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="auth/register" />
      <Stack.Screen name="auth/login" />
      <Stack.Screen name="(client)/map" />
      <Stack.Screen name="(vendor)/panel" />
      <Stack.Screen name="(vendor)/products" />
      <Stack.Screen name="profile" />
    </Stack>
  )
}
