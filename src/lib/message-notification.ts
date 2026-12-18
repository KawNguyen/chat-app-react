let messageAudio: HTMLAudioElement | undefined

export function playMessageNotification() {
  messageAudio ??= new Audio("/message-notification.wav")
  messageAudio.currentTime = 0

  void messageAudio.play().catch((error: unknown) => {
    console.warn("[audio] incoming message notification failed", error)
  })
}
