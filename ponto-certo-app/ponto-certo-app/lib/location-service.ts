import * as Location from "expo-location"
import { supabase } from "./supabase"

export async function requestLocationPermission() {
  const { status } = await Location.requestForegroundPermissionsAsync()
  return status === "granted"
}

export async function getCurrentLocation() {
  const location = await Location.getCurrentPositionAsync({
    accuracy: Location.Accuracy.High,
  })
  return {
    latitude: location.coords.latitude,
    longitude: location.coords.longitude,
  }
}

export async function updateVendedorLocation(vendedorId: string) {
  try {
    const location = await getCurrentLocation()

    const { error } = await supabase.from("locations").upsert({
      vendedor_id: vendedorId,
      latitude: location.latitude,
      longitude: location.longitude,
      updated_at: new Date().toISOString(),
    })

    if (error) throw error
    return location
  } catch (error) {
    console.error("Error updating location:", error)
    throw error
  }
}

export function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371 // Raio da Terra em km
  const dLat = (lat2 - lat1) * (Math.PI / 180)
  const dLon = (lon2 - lon1) * (Math.PI / 180)
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) * Math.sin(dLon / 2) * Math.sin(dLon / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c
}
