import React from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import Navbar from './Navbar'
import MobileNavbar from './MobileNavbar'
import { useAuth } from '../context/AuthContext'
import Login from '../pages/Login'

const Layout: React.FC = () => {
  const { authStatus } = useAuth()
  const location = useLocation()

  if (authStatus === 'initializing') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100 dark:bg-gradient-to-br from-cinema-950 via-cinema-900 to-slate-900">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="text-center"
        >
          <div className="w-16 h-16 border-4 border-accent-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-500 dark:text-cinema-300 text-lg">Loading FamilyReel...</p>
        </motion.div>
      </div>
    )
  }

  if (authStatus !== 'authenticated') {
    return <Login />
  }

  return (
    <div className="min-h-screen bg-white dark:bg-transparent">
      {/* Desktop Navbar */}
      <div className="hidden md:block">
        <Navbar />
      </div>
      
      {/* Main Content */}
      <motion.main
        key={location.pathname}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        transition={{ duration: 0.3 }}
        className="md:ml-64 min-h-screen pb-16 md:pb-0"
      >
        <Outlet />
      </motion.main>

      {/* Mobile Bottom Navbar */}
      <div className="md:hidden">
        <MobileNavbar />
      </div>
    </div>
  )
}

export default Layout
