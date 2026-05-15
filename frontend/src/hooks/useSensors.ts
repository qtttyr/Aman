import { useCallback, useEffect, useMemo, useRef, useState } from "react"

export function useSensors() {
  const [lightBeacon, setLightBeacon] = useState(false)
  const [audioBeacon, setAudioBeacon] = useState(false)
  const audioContext = useRef<AudioContext | null>(null)
  const oscillator = useRef<OscillatorNode | null>(null)

  useEffect(() => {
    return () => {
      oscillator.current?.stop()
      audioContext.current?.close()
    }
  }, [])

  const toggleLightBeacon = useCallback(() => {
    setLightBeacon((active) => !active)
  }, [])

  const toggleAudioBeacon = useCallback(async () => {
    if (audioBeacon) {
      oscillator.current?.stop()
      oscillator.current = null
      await audioContext.current?.close()
      audioContext.current = null
      setAudioBeacon(false)
      return
    }

    const context = new AudioContext()
    const tone = context.createOscillator()
    const gain = context.createGain()
    tone.type = "sine"
    tone.frequency.value = 15600
    gain.gain.value = 0.04
    tone.connect(gain)
    gain.connect(context.destination)
    tone.start()
    audioContext.current = context
    oscillator.current = tone
    setAudioBeacon(true)
  }, [audioBeacon])

  return useMemo(
    () => ({
      lightBeacon,
      audioBeacon,
      toggleLightBeacon,
      toggleAudioBeacon,
    }),
    [audioBeacon, lightBeacon, toggleAudioBeacon, toggleLightBeacon],
  )
}
