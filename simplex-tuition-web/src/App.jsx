import { Routes, Route, Navigate } from 'react-router-dom'
import Home from './pages/Home'
import ThankYou from './pages/ThankYou'
import LocationsHub from './pages/LocationsHub'
import LocationPage from './pages/LocationPage'
import SkillsMapLanding from './pages/SkillsMapLanding'
import SkillsChain from './pages/SkillsChain'
import Groundwork from './pages/Groundwork'
import WhatHappensNext from './pages/WhatHappensNext'
import Privacy from './pages/Privacy'
import NextYear from './pages/NextYear'
import HowWeTeach from './pages/HowWeTeach'
import FreeDiagnostic from './pages/FreeDiagnostic'
import NotFound from './pages/NotFound'
import { CHAIN_PATH, MAP_PATH } from './data/skillsChainCopy'
import { GROUNDWORK_PATH } from './data/groundworkCopy'
import { WHAT_HAPPENS_NEXT_PATH } from './data/whatHappensNextCopy'
import { PRIVACY_PATH } from './data/privacyCopy'
import { NEXT_YEAR_PATH } from './data/nextYearCopy'
import { HOW_WE_TEACH_PATH } from './data/howWeTeachCopy'
import { FREE_DIAGNOSTIC_PATH } from './data/freeDiagnosticCopy'
import RouteTracker from './components/RouteTracker'

// Router-agnostic so the browser (BrowserRouter, main.jsx) and the prerender
// (StaticRouter, entry-server.jsx) render exactly the same tree.
export default function App() {
  return (
    <>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/tutoring" element={<LocationsHub />} />
        <Route path="/tutoring/:suburb" element={<LocationPage />} />
        <Route path={MAP_PATH} element={<SkillsMapLanding />} />
        <Route path={CHAIN_PATH} element={<SkillsChain />} />
        <Route path={GROUNDWORK_PATH} element={<Groundwork />} />
        <Route path={WHAT_HAPPENS_NEXT_PATH} element={<WhatHappensNext />} />
        <Route path={PRIVACY_PATH} element={<Privacy />} />
        <Route path={NEXT_YEAR_PATH} element={<NextYear />} />
        <Route path={HOW_WE_TEACH_PATH} element={<HowWeTeach />} />
        <Route path={FREE_DIAGNOSTIC_PATH} element={<FreeDiagnostic />} />
        <Route path="/thank-you" element={<ThankYou />} />
        {/* Retired page. vercel.json 308s it in production; this covers dev. */}
        <Route path="/diagnostic" element={<Navigate to="/" replace />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      <RouteTracker />
    </>
  )
}
