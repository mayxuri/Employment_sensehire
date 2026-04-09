import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Home from './pages/Home'
import config from '../features.config.js'

import F09 from './features/f09/f09.jsx'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />

        {/* Day2 */}
        {config.day2Enabled && (
          <Route path="/day2" element={<div>Day 2 unlocked!</div>} />
        )}

        <Route path="/f09" element={<F09 />} />
        <Route path="*" element={<div style={{ color: 'white' }}>Page Not Found</div>} />
      </Routes>
    </BrowserRouter>
  )
}