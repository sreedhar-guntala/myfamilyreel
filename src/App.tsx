import React from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { motion } from 'framer-motion'
import Layout from './components/Layout'
import Home from './pages/Home'
import Albums from './pages/Albums'
import Upload from './pages/Upload'
import Profile from './pages/Profile'
import Login from './pages/Login'
import MediaViewer from './pages/MediaViewer'
import Settings from './pages/Settings'
import Members from './pages/Members'
import UpdatePassword from './pages/UpdatePassword'
import { AuthProvider } from './context/AuthContext'
import { MediaProvider } from './context/MediaContext'
import { NotificationsProvider } from './context/NotificationsContext'
import { ThemeProvider } from './context/ThemeContext'

function App() {
  return (
    <Router>
      <ThemeProvider>
        <AuthProvider>
          <MediaProvider>
            <NotificationsProvider>
              <div className="min-h-screen bg-white dark:bg-gradient-to-br from-cinema-950 via-cinema-900 to-slate-900 text-slate-800 dark:text-white font-cinematic">
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.5 }}
                >
                  <Routes>
                    <Route path="/login" element={<Login />} />
                    <Route path="/update-password" element={<UpdatePassword />} />
                    <Route path="/" element={<Layout />}>
                      <Route index element={<Home />} />
                      <Route path="albums" element={<Albums />} />
                      <Route path="upload" element={<Upload />} />
                      <Route path="profile" element={<Profile />} />
                      <Route path="settings" element={<Settings />} />
                      <Route path="members" element={<Members />} />
                      <Route path="media/:id" element={<MediaViewer />} />
                    </Route>
                  </Routes>
                </motion.div>
              </div>
            </NotificationsProvider>
          </MediaProvider>
        </AuthProvider>
      </ThemeProvider>
    </Router>
  )
}

export default App
