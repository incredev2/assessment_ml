import { useEffect, useRef } from 'react'

interface CameraViewProps {
  stream: MediaStream | null
  muted?: boolean
  className?: string
  mirror?: boolean
}

export function CameraView({ stream, muted = true, className = '', mirror = true }: CameraViewProps) {
  const videoRef = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const video = videoRef.current
    if (!video || !stream) return
    video.srcObject = stream
    return () => {
      video.srcObject = null
    }
  }, [stream])

  if (!stream) return null

  return (
    <video
      ref={videoRef}
      autoPlay
      playsInline
      muted={muted}
      className={`object-cover rounded-2xl border border-slate-600 bg-slate-800 ${mirror ? 'scale-x-[-1]' : ''} ${className}`}
      style={{ aspectRatio: '16/9' }}
    />
  )
}
