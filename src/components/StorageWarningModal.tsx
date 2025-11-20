import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { HardDrive } from 'lucide-react'

interface StorageWarningModalProps {
  isOpen: boolean
  onClose: () => void
}

const StorageWarningModal: React.FC<StorageWarningModalProps> = ({ isOpen, onClose }) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: -20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            className="bg-cinema-800/80 border border-yellow-500/50 rounded-2xl w-full max-w-md p-6 text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto w-16 h-16 bg-yellow-500/20 rounded-full flex items-center justify-center mb-4">
              <HardDrive className="w-8 h-8 text-yellow-400" />
            </div>
            
            <h2 className="text-xl font-bold text-white mb-2">Local Storage Full</h2>
            <p className="text-cinema-300 mb-8">
              Your browser's local storage is full. New uploads may not be saved permanently. 
              Please remove some old media or connect to a cloud storage provider to continue.
            </p>

            <div className="flex justify-center">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={onClose}
                className="px-8 py-3 bg-accent-500 hover:bg-accent-600 text-white font-semibold rounded-xl transition-colors"
              >
                I Understand
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export default StorageWarningModal
