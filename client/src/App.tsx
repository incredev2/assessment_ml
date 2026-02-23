import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { InterviewPage } from './pages/InterviewPage'
import { TimelinePage } from './pages/TimelinePage'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<InterviewPage />} />
        <Route path="/timeline" element={<TimelinePage />} />
      </Routes>
    </BrowserRouter>
  )
}
