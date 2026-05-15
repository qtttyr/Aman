import { useEffect } from "react"
import { createBrowserRouter, RouterProvider } from "react-router-dom"

import { RedModeLayout } from "@/components/layout/RedModeLayout"
import { Academy } from "@/pages/Academy"
import { Dashboard } from "@/pages/Dashboard"
import { GuideDetail } from "@/pages/GuideDetail"
import { Map } from "@/pages/Map"
import { PrepareTrip } from "@/pages/PrepareTrip"
import { SOS } from "@/pages/SOS"
import { useAppStore } from "@/store/useAppStore"
import { useSyncStore } from "@/store/useSyncStore"
import { useUserStore } from "@/store/useUserStore"
import "./App.css"

const router = createBrowserRouter([
  {
    element: <RedModeLayout />,
    children: [
      { path: "/", element: <Dashboard /> },
      { path: "/map", element: <Map /> },
      { path: "/academy", element: <Academy /> },
      { path: "/academy/:id", element: <GuideDetail /> },
      { path: "/sos", element: <SOS /> },
      { path: "/prepare", element: <PrepareTrip /> },
    ],
  },
])

function updateSignal() {
  const conn = (navigator as any).connection
  if (conn) {
    const signal = conn.downlink
      ? Math.min(100, Math.round((conn.downlink / 10) * 100))
      : navigator.onLine ? 50 : 0
    useUserStore.getState().setSignal(signal)
  } else {
    useUserStore.getState().setSignal(navigator.onLine ? 60 : 0)
  }
}

function App() {
  const setConnection = useAppStore((state) => state.setConnection)
  const markSynced = useAppStore((state) => state.markSynced)
  const hydrateQueue = useSyncStore((state) => state.hydrateQueue)
  const setCoordinates = useUserStore((state) => state.setCoordinates)

  useEffect(() => {
    hydrateQueue()
    updateSignal()

    let watchId: number | null = null

    if ("geolocation" in navigator) {
      watchId = navigator.geolocation.watchPosition(
        (position) => {
          setCoordinates({
            lat: position.coords.latitude,
            lon: position.coords.longitude,
            accuracy: position.coords.accuracy,
            altitude: position.coords.altitude,
            updatedAt: new Date().toISOString(),
          })
        },
        () => undefined,
        { enableHighAccuracy: true, maximumAge: 30000, timeout: 8000 },
      )
    }

    async function monitorBattery() {
      try {
        if ("getBattery" in navigator) {
          const batteryManager = await (navigator as any).getBattery()
          useUserStore.getState().setBattery(Math.round(batteryManager.level * 100))
          batteryManager.addEventListener("levelchange", () => {
            useUserStore.getState().setBattery(Math.round(batteryManager.level * 100))
          })
        }
      } catch {
      }
    }

    monitorBattery()

    function online() {
      setConnection("online")
      markSynced()
      updateSignal()
    }

    function offline() {
      setConnection("offline")
      updateSignal()
    }

    window.addEventListener("online", online)
    window.addEventListener("offline", offline)

    return () => {
      window.removeEventListener("online", online)
      window.removeEventListener("offline", offline)
      if (watchId !== null) navigator.geolocation.clearWatch(watchId)
    }
  }, [hydrateQueue, markSynced, setCoordinates])

  return <RouterProvider router={router} />
}

export default App
