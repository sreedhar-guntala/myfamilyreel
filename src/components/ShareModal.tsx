import React, { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Copy, Check, AlertTriangle } from 'lucide-react'

interface ShareModalProps {
  isOpen: boolean
  onClose: () => void
  shareText: string
  title?: string
}

const ShareModal: React.FC<ShareModalProps> = ({ isOpen, onClose, shareText, title = "Share Memory" }) => {
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'error'>('idle');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (isOpen) {
      setCopyStatus('idle');
    }
  }, [isOpen]);

  const handleCopy = async () => {
    try {
      if (!navigator.clipboard) {
        throw new Error("Clipboard API not available.");
      }
      await navigator.clipboard.writeText(shareText);
      setCopyStatus('copied');
      setTimeout(() => {
        setCopyStatus('idle');
        onClose();
      }, 1500);
    } catch (err) {
      // Gracefully handle the expected permission error in secure environments
      if (err instanceof DOMException && err.name === 'NotAllowedError') {
        // This is an expected error, so we don't log it. We just trigger the fallback UI.
        setCopyStatus('error');
        textareaRef.current?.select();
      } else {
        // For any other unexpected errors, we still log them.
        console.error('Failed to copy text for an unexpected reason: ', err);
        setCopyStatus('error');
        textareaRef.current?.select();
      }
    }
  };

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
            className="bg-cinema-800/80 border border-cinema-700/50 rounded-2xl w-full max-w-md p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-white">{title}</h2>
              <button onClick={onClose} className="text-cinema-400 hover:text-white">
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <p className="text-cinema-300 mb-4">
              {copyStatus === 'error'
                ? 'Automatic copy failed. Please copy the text below manually.'
                : "Couldn't open the share menu. You can copy the text below."
              }
            </p>

            <div className="relative bg-cinema-900/50 border border-cinema-700/50 rounded-xl p-4 flex items-center justify-between space-x-4">
              <textarea
                ref={textareaRef}
                readOnly
                value={shareText}
                className="bg-transparent text-white text-sm break-all w-full h-20 resize-none focus:outline-none"
              />
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleCopy}
                className={`flex-shrink-0 px-4 py-2 rounded-lg font-semibold transition-colors ${
                  copyStatus === 'copied'
                    ? 'bg-green-500 text-white'
                    : copyStatus === 'error'
                    ? 'bg-yellow-500 text-black'
                    : 'bg-accent-500 hover:bg-accent-600 text-white'
                }`}
              >
                {copyStatus === 'copied' ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
              </motion.button>
            </div>
            
            {copyStatus === 'error' && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center space-x-2 text-yellow-400 text-sm mt-3"
              >
                <AlertTriangle className="w-4 h-4" />
                <span>Clipboard access was denied by the browser.</span>
              </motion.div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export default ShareModal;
