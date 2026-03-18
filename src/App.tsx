import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { EditorProvider } from './contexts/EditorContext'
import Sidebar from './components/Sidebar'
import TemplateLibrary from './pages/TemplateLibrary'
import EditorPage from './pages/EditorPage'

export default function App() {
  return (
    <BrowserRouter>
      <EditorProvider>
        <div className="flex h-screen overflow-hidden bg-[#111]">
          <Sidebar />
          <div className="flex-1 overflow-hidden">
            <Routes>
              <Route path="/" element={<Navigate to="/templates" replace />} />
              <Route path="/templates" element={<TemplateLibrary />} />
              <Route path="/editor/:templateId" element={<EditorPage />} />
              <Route path="/projects" element={<ComingSoon label="My Projects" />} />
              <Route path="/uploads" element={<ComingSoon label="Uploads" />} />
              <Route path="/favorites" element={<ComingSoon label="Favorites" />} />
              <Route path="/account" element={<ComingSoon label="Account" />} />
            </Routes>
          </div>
        </div>
      </EditorProvider>
    </BrowserRouter>
  )
}

function ComingSoon({ label }: { label: string }) {
  return (
    <div className="flex items-center justify-center h-full text-gray-400">
      <div className="text-center">
        <div className="text-4xl mb-3">🚧</div>
        <div className="text-xl font-medium text-white">{label}</div>
        <div className="text-sm mt-1">Coming soon</div>
      </div>
    </div>
  )
}
