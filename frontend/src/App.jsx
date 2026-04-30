import React from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { StudyProvider } from './contexts/StudyContext'
import Home from './pages/Home'
import Consent from './pages/Consent'
import Demographics from './pages/Demographics'
import Scales from './pages/Scales'
import IGT from './pages/IGT'
import Completion from './pages/Completion'
import AdminDashboard from './pages/AdminDashboard'

function App() {
  return (
    <StudyProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/consent" element={<Consent />} />
          <Route path="/demographics" element={<Demographics />} />
          <Route path="/scales" element={<Scales />} />
          <Route path="/igt" element={<IGT />} />
          <Route path="/completion" element={<Completion />} />
          <Route path="/admin" element={<AdminDashboard />} />
        </Routes>
      </BrowserRouter>
    </StudyProvider>
  )
}

export default App
