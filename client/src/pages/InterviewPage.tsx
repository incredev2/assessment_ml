import { useInterviewSession } from '../hooks/useInterviewSession'
import { useSessionRestore } from '../hooks/useSessionRestore'
import { SCREEN, LIFECYCLE } from '../constants/status'
import { EntryScreen } from './interview/screens/EntryScreen'
import { WaitScreen } from './interview/screens/WaitScreen'
import { CompletedScreen } from './interview/screens/CompletedScreen'
import { InterviewView } from './interview/InterviewView'

export function InterviewPage() {
  const interview = useInterviewSession()
  const { restoring } = useSessionRestore({
    setSession: interview.setSession,
    setScreen: interview.setScreen,
    setTranscript: interview.setTranscript,
    setError: interview.setError,
    session: interview.session,
    screen: interview.screen,
    transcript: interview.transcript,
  })

  if (interview.screen === SCREEN.ENTRY) {
    return (
      <EntryScreen
        restoring={restoring}
        error={interview.error}
        onStart={interview.handleStart}
      />
    )
  }

  if (interview.screen === SCREEN.WAIT) {
    return <WaitScreen queuePosition={interview.queuePosition} />
  }

  if (interview.screen === SCREEN.COMPLETED) {
    return <CompletedScreen />
  }

  if (!interview.session) return null

  return (
    <InterviewView
      lifecycle={interview.lifecycle}
      onResume={interview.lifecycle === LIFECYCLE.INTERRUPTED ? interview.handleResume : undefined}
      onSimulateDrop={interview.handleInterrupt}
      agentState={interview.agentState}
      cameraStream={interview.cameraStream}
      cameraActive={interview.cameraActive}
      onCameraOff={interview.stopCamera}
      onCameraOn={interview.startCamera}
      cameraError={interview.cameraError}
      liveCaption={interview.liveCaption}
      showReassurance={interview.showReassurance}
      interimText={interview.interim}
      transcript={interview.transcript}
      transcriptOpen={interview.transcriptOpen}
      onTranscriptClose={() => interview.setTranscriptOpen(false)}
      onTranscriptToggle={() => interview.setTranscriptOpen((o) => !o)}
      listening={interview.listening}
      onMicClick={interview.listening ? interview.stopListening : interview.startListening}
      onCameraClick={interview.cameraActive ? interview.stopCamera : interview.startCamera}
      onLeave={interview.handleComplete}
      speechSupported={interview.speechSupported}
      onFallbackSpeak={interview.handlePatientSubmit}
      showMicPrompt={interview.showMicPrompt}
      onMicPromptClick={() => {
        interview.stopListening()
        interview.startListening()
      }}
    />
  )
}
