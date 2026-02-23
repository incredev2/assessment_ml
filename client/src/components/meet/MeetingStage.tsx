import { InterviewFace } from '../InterviewFace'
import { CameraView } from '../CameraView'
import type { AgentState } from '../../api/client'

interface MeetingStageProps {
  agentState: AgentState
  cameraStream: MediaStream | null
  cameraActive: boolean
  onCameraOff: () => void
  onCameraOn: () => void
  cameraError: string | null
  liveCaption: string
  showReassurance: boolean
  interimText: string
}

export function MeetingStage({
  agentState,
  cameraStream,
  cameraActive,
  onCameraOff,
  onCameraOn,
  cameraError,
  liveCaption,
  showReassurance,
  interimText,
}: MeetingStageProps) {
  return (
    <section className="relative flex-1 min-h-0 flex flex-col items-center justify-center bg-slate-950 p-2 md:p-4">
      <div className="relative w-full max-w-4xl aspect-video max-h-[50vh] md:max-h-[60vh] rounded-xl overflow-hidden bg-slate-900 flex items-center justify-center">
        <InterviewFace state={agentState} className="w-full h-full max-w-md max-h-full" />
      </div>

      <div className="absolute bottom-3 right-3 md:bottom-4 md:right-4 w-44 aspect-video md:w-64 rounded-lg overflow-hidden border-2 border-slate-600 bg-slate-800 shadow-xl z-10">
        {cameraActive && cameraStream ? (
          <>
            <CameraView stream={cameraStream} className="w-full h-full" />
            <button
              type="button"
              onClick={onCameraOff}
              className="absolute bottom-1 right-1 rounded bg-black/60 px-2 py-1 text-[10px] md:text-xs text-white hover:bg-black/80"
            >
              Stop
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={onCameraOn}
            className="w-full h-full flex flex-col items-center justify-center gap-1 text-slate-500 text-xs hover:bg-slate-800/80 transition-colors"
          >
            {cameraError ? (
              <>
                <span className="text-[10px] md:text-xs">Camera off</span>
                <span className="text-emerald-400 text-[10px]">Tap to turn on</span>
              </>
            ) : (
              <>
                <span className="text-slate-400">You</span>
                <span className="text-emerald-400">Turn on camera</span>
              </>
            )}
          </button>
        )}
      </div>

      <div className="absolute bottom-3 left-3 right-24 md:right-40 max-w-2xl mx-auto z-10 pointer-events-none">
        {showReassurance && (
          <div className="text-center py-2">
            <p className="text-sm text-slate-400">I'm here. Taking a moment to reflect on what you shared.</p>
            <p className="text-xs text-slate-500 mt-1">You're not alone.</p>
          </div>
        )}
        {liveCaption && (
          <p className="text-center text-sm md:text-base text-white bg-black/50 rounded-lg px-3 py-2 backdrop-blur-sm">
            {liveCaption}
          </p>
        )}
        {interimText && (
          <p className="text-center text-sm text-slate-500 italic mt-1">Hearing: {interimText}</p>
        )}
      </div>
    </section>
  )
}
