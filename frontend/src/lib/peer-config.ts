export const peerConfig = {
  host: "0.peerjs.com",
  port: 443,
  secure: true,
  debug: 1,
}

export const multiLinkChannels = [
  {
    id: "delayed-sync",
    label: "Delayed Sync",
    status: "ready",
    description: "Compresses SOS packets and waits for a short signal window.",
  },
  {
    id: "light",
    label: "Light Beacon",
    status: "ready",
    description: "Broadcasts international SOS with a screen or torch pattern.",
  },
  {
    id: "audio",
    label: "Audio Beacon",
    status: "ready",
    description: "Uses Web Audio API to emit a high-frequency rescue tone.",
  },
  {
    id: "mesh",
    label: "Mesh P2P",
    status: "standby",
    description: "Fallback channel for crowded disaster areas.",
  },
] as const
