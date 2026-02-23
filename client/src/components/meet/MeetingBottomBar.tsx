import { MicIcon, CameraIcon, TranscriptIcon, LeaveIcon } from '../icons/Icons'

interface MeetingBottomBarProps {
  micActive: boolean
  micDisabled?: boolean
  onMicClick: () => void
  cameraActive: boolean
  onCameraClick: () => void
  transcriptOpen: boolean
  onTranscriptClick: () => void
  onLeave: () => void
  speechSupported: boolean
  onFallbackSpeak?: () => void
}

export function MeetingBottomBar({
  micActive,
  micDisabled = false,
  onMicClick,
  cameraActive,
  onCameraClick,
  transcriptOpen,
  onTranscriptClick,
  onLeave,
  speechSupported,
  onFallbackSpeak,
}: MeetingBottomBarProps) {
  return (
    <footer className="flex justify-center items-center w-full min-w-0 py-5 px-4 md:py-6 md:px-6 min-h-[88px] md:min-h-[96px] bg-slate-900 border-t border-slate-700 shrink-0 safe-area-bottom shadow-[0_-4px_12px_rgba(0,0,0,0.25)]">
      <div className="flex items-center justify-center gap-3 md:gap-5 w-full max-w-full min-w-0">
        {speechSupported ? (
          <button
            type="button"
            onClick={onMicClick}
            disabled={micDisabled}
            className={`flex items-center justify-center w-12 h-12 md:w-14 md:h-14 rounded-full transition-colors ${
              micDisabled
                ? 'bg-slate-700 text-slate-500 cursor-not-allowed'
                : micActive
                  ? 'bg-emerald-600 hover:bg-emerald-500'
                  : 'bg-slate-600 hover:bg-slate-500'
            }`}
            aria-label={micActive ? 'Mute microphone' : 'Unmute microphone'}
            aria-disabled={micDisabled}
          >
            <MicIcon muted={!micActive} />
          </button>
        ) : (
          <button
            type="button"
            onClick={onFallbackSpeak}
            disabled={micDisabled}
            className={`flex items-center justify-center w-12 h-12 md:w-14 md:h-14 rounded-full transition-colors ${
              micDisabled ? 'bg-slate-700 text-slate-500 cursor-not-allowed' : 'bg-slate-600 hover:bg-slate-500'
            }`}
            aria-label="I'm speaking"
            aria-disabled={micDisabled}
          >
            <MicIcon muted />
          </button>
        )}

        <button
          type="button"
          onClick={onCameraClick}
          className={`flex items-center justify-center w-12 h-12 md:w-14 md:h-14 rounded-full transition-colors ${
            cameraActive ? 'bg-slate-600 hover:bg-slate-500' : 'bg-slate-700 hover:bg-slate-600'
          }`}
          aria-label={cameraActive ? 'Turn off camera' : 'Turn on camera'}
        >
          <CameraIcon on={cameraActive} />
        </button>

        <button
          type="button"
          onClick={onTranscriptClick}
          className={`flex items-center justify-center w-12 h-12 md:w-14 md:h-14 rounded-full transition-colors ${
            transcriptOpen ? 'bg-sky-600 hover:bg-sky-500' : 'bg-slate-600 hover:bg-slate-500'
          }`}
          aria-label={transcriptOpen ? 'Close transcript' : 'Open transcript'}
        >
          <TranscriptIcon />
        </button>

        <button
          type="button"
          onClick={onLeave}
          className="flex items-center justify-center w-12 h-12 md:w-14 md:h-14 rounded-full bg-red-600 hover:bg-red-500 transition-colors md:ml-2"
          aria-label="Leave call"
        >
          <LeaveIcon />
        </button>
      </div>
    </footer>
  )
}
