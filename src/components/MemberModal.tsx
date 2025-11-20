import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, User, Mail, Shield, Save } from 'lucide-react'
import { UserProfile } from '../context/AuthContext'

interface MemberModalProps {
  isOpen: boolean
  onClose: () => void
  onSave: (member: Omit<UserProfile, 'id' | 'avatar_url'>) => void
  memberToEdit?: UserProfile | null
}

const MemberModal: React.FC<MemberModalProps> = ({ isOpen, onClose, onSave, memberToEdit }) => {
  const [formData, setFormData] = useState({
    id: '',
    full_name: '',
    email: '',
    role: 'guest' as 'admin' | 'member' | 'guest',
  })

  useEffect(() => {
    if (memberToEdit) {
      setFormData({
        id: memberToEdit.id,
        full_name: memberToEdit.full_name,
        email: memberToEdit.email,
        role: memberToEdit.role,
      })
    } else {
      setFormData({ id: '', full_name: '', email: '', role: 'guest' })
    }
  }, [memberToEdit, isOpen])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSave(formData)
  }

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
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="bg-cinema-800/80 border border-cinema-700/50 rounded-2xl w-full max-w-md p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-white">
                {memberToEdit ? 'Edit Family Member' : 'Invite New Member'}
              </h2>
              <button onClick={onClose} className="text-cinema-400 hover:text-white">
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-cinema-300 text-sm font-medium mb-2">Full Name</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-cinema-400 w-5 h-5" />
                  <input
                    name="full_name"
                    type="text"
                    value={formData.full_name}
                    onChange={handleChange}
                    required
                    placeholder="Enter full name"
                    className="w-full pl-10 pr-4 py-3 bg-cinema-900/50 border border-cinema-700/50 rounded-xl text-white placeholder-cinema-400 focus:outline-none focus:ring-2 focus:ring-accent-500/50 transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-cinema-300 text-sm font-medium mb-2">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-cinema-400 w-5 h-5" />
                  <input
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    placeholder="Enter email address"
                    className="w-full pl-10 pr-4 py-3 bg-cinema-900/50 border border-cinema-700/50 rounded-xl text-white placeholder-cinema-400 focus:outline-none focus:ring-2 focus:ring-accent-500/50 transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-cinema-300 text-sm font-medium mb-2">Role</label>
                <div className="relative">
                  <Shield className="absolute left-3 top-1/2 transform -translate-y-1/2 text-cinema-400 w-5 h-5" />
                  <select
                    name="role"
                    value={formData.role}
                    onChange={handleChange}
                    className="w-full pl-10 pr-4 py-3 bg-cinema-900/50 border border-cinema-700/50 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-accent-500/50 transition-all appearance-none"
                  >
                    <option value="guest">Guest (View Only)</option>
                    <option value="member">Member (Upload & View)</option>
                    <option value="admin">Admin (Full Control)</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end pt-4">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  className="flex items-center space-x-2 bg-gradient-to-r from-accent-500 to-accent-600 text-white font-semibold px-6 py-3 rounded-xl hover:from-accent-600 hover:to-accent-700 focus:outline-none focus:ring-2 focus:ring-accent-500/50 transition-all"
                >
                  <Save className="w-5 h-5" />
                  <span>Save Member</span>
                </motion.button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export default MemberModal
