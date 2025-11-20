import React from 'react'
import { motion } from 'framer-motion'
import { Camera, ArrowRight } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const Home: React.FC = () => {
  const navigate = useNavigate()
  const { user } = useAuth()

  const firstName = user?.full_name?.split(' ')[0]

  return (
    <div className="relative min-h-screen flex items-center justify-center p-4 text-center overflow-hidden">
      {/* Background Image with Overlay */}
      <div className="absolute inset-0 z-0">
        <img
          src="https://images.pexels.com/photos/1766838/pexels-photo-1766838.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2"
          alt="Family silhouette on a beach at sunset"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-cinema-950 via-cinema-950/80 to-transparent"></div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
        className="relative z-10 max-w-3xl"
      >
        {firstName && (
          <p className="text-lg text-cinema-200 mb-4">
            Welcome, {firstName}!
          </p>
        )}
        <div className="w-20 h-20 bg-yellow-400/20 rounded-2xl flex items-center justify-center mx-auto mb-6">
          <Camera className="w-10 h-10 text-yellow-400" />
        </div>

        <h1 className="text-4xl md:text-6xl font-extrabold text-white leading-tight">
          Your Private <br />
          <span className="text-yellow-400">Family Album</span>
        </h1>

        <p className="mt-6 text-lg md:text-xl text-cinema-300 max-w-xl mx-auto">
          Share your most precious memories securely with the people who matter most. Beautiful, private, and designed for families.
        </p>

        <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate('/albums')}
            className="flex items-center justify-center gap-2 w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-yellow-500 to-orange-500 text-white font-semibold rounded-full shadow-lg hover:shadow-xl transition-all duration-300"
          >
            <span>Create Your Family Space</span>
            <ArrowRight className="w-5 h-5" />
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate('/upload')}
            className="w-full sm:w-auto px-8 py-4 bg-white/10 backdrop-blur-sm border border-white/20 text-white font-semibold rounded-full hover:bg-white/20 transition-colors duration-300"
          >
            Start Uploading
          </motion.button>
        </div>
      </motion.div>
    </div>
  )
}

export default Home
