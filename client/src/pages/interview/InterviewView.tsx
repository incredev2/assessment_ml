import { MeetTopBar } from '../../components/meet/MeetTopBar'
import { MeetingStage } from '../../components/meet/MeetingStage'
import { TranscriptPanel } from '../../components/meet/TranscriptPanel'
import { MeetingBottomBar } from '../../components/meet/MeetingBottomBar'
import type { Lifecycle, AgentState } from '../../api/client'
import { LIFECYCLE, AGENT_STATE } from '../../constants/status'

interface InterviewViewProps {
  lifecycle: Lifecycle
  onResume?: () => void
  onSimulateDrop: () => void
  agentState: AgentState
  cameraStream: MediaStream | null
  cameraActive: boolean
  onCameraOff: () => void
  onCameraOn: () => void
  cameraError: string | null
  liveCaption: string
  showReassurance: boolean
  interimText: string
  transcript: { speaker: string; text: string }[]
  transcriptOpen: boolean
  onTranscriptClose: () => void
  onTranscriptToggle: () => void
  listening: boolean
  onMicClick: () => void
  onCameraClick: () => void
  onLeave: () => void
  speechSupported: boolean
  onFallbackSpeak: () => void
  showMicPrompt: boolean
  onMicPromptClick: () => void
}

export function InterviewView({
  lifecycle,
  onResume,
  onSimulateDrop,
  agentState,
  cameraStream,
  cameraActive,
  onCameraOff,
  onCameraOn,
  cameraError,
  liveCaption,
  showReassurance,
  interimText,
  transcript,
  transcriptOpen,
  onTranscriptClose,
  onTranscriptToggle,
  listening,
  onMicClick,
  onCameraClick,
  onLeave,
  speechSupported,
  onFallbackSpeak,
  showMicPrompt,
  onMicPromptClick,
}: InterviewViewProps) {
  return (
    <div className="h-screen flex flex-col bg-slate-950 overflow-hidden">
      <MeetTopBar
        lifecycle={lifecycle}
        onResume={onResume}
        onSimulateDrop={onSimulateDrop}
      />
      {showMicPrompt && (
        <button
          type="button"
          onClick={onMicPromptClick}
          className="shrink-0 mx-4 mt-2 py-3 px-4 rounded-xl bg-amber-500/20 text-amber-300 border border-amber-500/40 text-sm font-medium hover:bg-amber-500/30 transition-colors"
        >
          Tap to turn on microphone
        </button>
      )}
      <div className="flex-1 min-h-0 flex relative">
        <MeetingStage
          agentState={agentState}
          cameraStream={cameraStream}
          cameraActive={cameraActive}
          onCameraOff={onCameraOff}
          onCameraOn={onCameraOn}
          cameraError={cameraError}
          liveCaption={liveCaption}
          showReassurance={showReassurance}
          interimText={interimText}
        />
        <TranscriptPanel entries={transcript} open={transcriptOpen} onClose={onTranscriptClose} />
      </div>
      <MeetingBottomBar
        micActive={listening}
        micDisabled={agentState === AGENT_STATE.SPEAKING || agentState === AGENT_STATE.THINKING || lifecycle === LIFECYCLE.INTERRUPTED}
        onMicClick={onMicClick}
        cameraActive={cameraActive}
        onCameraClick={onCameraClick}
        transcriptOpen={transcriptOpen}
        onTranscriptClick={onTranscriptToggle}
        onLeave={onLeave}
        speechSupported={speechSupported}
        onFallbackSpeak={onFallbackSpeak}
      />
    </div>
  )
}
