import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Save, FolderOpen, Palette, Tag, AlertTriangle, Calendar, PartyPopper, Heart, Plane, Home as HomeIcon, Camera, Video, Gift, FileText, CornerDownRight } from 'lucide-react'
import { Category, useMedia } from '../context/MediaContext'

interface AlbumModalProps {
  isOpen: boolean
  onClose: () => void
  albumToEdit?: Category | null
  parentId?: string | null
  parentName?: string | null
}

const iconComponents: { [key: string]: React.ElementType } = {
  Calendar, PartyPopper, Heart, Plane, HomeIcon, FolderOpen, Camera, Video, Gift
};
const availableIcons = Object.keys(iconComponents);

const AlbumModal: React.FC<AlbumModalProps> = ({ isOpen, onClose, albumToEdit, parentId = null, parentName = null }) => {
  const { addCategory, updateCategory } = useMedia();
  const [formData, setFormData] = useState<Partial<Omit<Category, 'id' | 'owner_id'>>>({ name: '', description: '', icon: 'FolderOpen', color: '#a855f7', parent_id: parentId })
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setError(null);
    if (albumToEdit) {
      const { id, owner_id, ...editableData } = albumToEdit;
      setFormData(editableData);
    } else {
      setFormData({ name: '', description: '', icon: 'FolderOpen', color: '#a855f7', parent_id: parentId })
    }
  }, [albumToEdit, isOpen, parentId])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setError(null);
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.name?.trim()) {
      setError('Album name cannot be empty.');
      return;
    }

    const result = await (albumToEdit 
      ? updateCategory({ ...formData, id: albumToEdit.id, owner_id: albumToEdit.owner_id } as Category) 
      : addCategory(formData as Omit<Category, 'id' | 'owner_id'>));

    if (result.success) {
      onClose();
    } else {
      setError(result.message || 'An unknown error occurred.');
    }
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={onClose}>
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} transition={{ duration: 0.3 }} className="bg-cinema-800/80 border border-cinema-700/50 rounded-2xl w-full max-w-md p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-xl font-bold text-white">{albumToEdit ? 'Edit Album' : parentId ? 'New Sub-Album' : 'New Album'}</h2>
              <button onClick={onClose} className="text-cinema-400 hover:text-white"><X className="w-6 h-6" /></button>
            </div>
            
            {parentId && parentName && (
              <div className="flex items-center space-x-2 text-sm text-cinema-400 mb-6">
                <CornerDownRight className="w-4 h-4" />
                <span>Inside: <b>{parentName}</b></span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-cinema-300 text-sm font-medium mb-2">Album Name</label>
                <div className="relative">
                  <Tag className="absolute left-3 top-1/2 transform -translate-y-1/2 text-cinema-400 w-5 h-5" />
                  <input name="name" type="text" value={formData.name} onChange={handleChange} required placeholder="e.g., Summer Vacation" className="w-full pl-10 pr-4 py-3 bg-cinema-900/50 border border-cinema-700/50 rounded-xl text-white placeholder-cinema-400 focus:outline-none focus:ring-2 focus:ring-accent-500/50 transition-all" />
                </div>
              </div>

              <div>
                <label className="block text-cinema-300 text-sm font-medium mb-2">Description (Optional)</label>
                <div className="relative">
                  <FileText className="absolute left-3 top-3 text-cinema-400 w-5 h-5" />
                  <textarea name="description" value={formData.description || ''} onChange={handleChange} placeholder="A short description for this album" rows={3} className="w-full pl-10 pr-4 py-3 bg-cinema-900/50 border border-cinema-700/50 rounded-xl text-white placeholder-cinema-400 focus:outline-none focus:ring-2 focus:ring-accent-500/50 transition-all resize-none" />
                </div>
              </div>

              <div>
                <label className="block text-cinema-300 text-sm font-medium mb-2">Icon</label>
                <div className="relative">
                  <FolderOpen className="absolute left-3 top-1/2 transform -translate-y-1/2 text-cinema-400 w-5 h-5" />
                  <select name="icon" value={formData.icon} onChange={handleChange} className="w-full pl-10 pr-4 py-3 bg-cinema-900/50 border border-cinema-700/50 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-accent-500/50 transition-all appearance-none">
                    {availableIcons.map(icon => <option key={icon} value={icon}>{icon}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-cinema-300 text-sm font-medium mb-2">Color Theme</label>
                <div className="flex items-center space-x-3">
                  <div className="relative">
                    <Palette className="absolute left-3 top-1/2 transform -translate-y-1/2 text-cinema-400 w-5 h-5 pointer-events-none" />
                    <input name="color" type="color" value={formData.color} onChange={handleChange} className="w-16 h-[46px] bg-transparent border border-cinema-700/50 rounded-xl cursor-pointer" style={{ paddingLeft: '2.5rem' }} />
                  </div>
                  <input type="text" name="color" value={formData.color} onChange={handleChange} className="w-full px-4 py-3 bg-cinema-900/50 border border-cinema-700/50 rounded-xl text-white placeholder-cinema-400 focus:outline-none focus:ring-2 focus:ring-accent-500/50 transition-all" />
                </div>
              </div>

              {error && (
                <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="bg-red-500/20 border border-red-500/30 text-red-300 px-4 py-3 rounded-xl text-sm flex items-center space-x-2">
                  <AlertTriangle className="w-5 h-5" />
                  <span>{error}</span>
                </motion.div>
              )}

              <div className="flex justify-end pt-4">
                <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} type="submit" className="flex items-center space-x-2 bg-gradient-to-r from-accent-500 to-accent-600 text-white font-semibold px-6 py-3 rounded-xl hover:from-accent-600 hover:to-accent-700 focus:outline-none focus:ring-2 focus:ring-accent-500/50 transition-all">
                  <Save className="w-5 h-5" />
                  <span>Save Album</span>
                </motion.button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export default AlbumModal
