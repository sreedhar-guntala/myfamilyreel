import React, { useState, useRef, ChangeEvent } from 'react'
import { motion } from 'framer-motion'
import { User, Camera, Mail, Calendar, Shield, Upload, Play, Image, Edit, Save, X } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useMedia } from '../context/MediaContext'
import { useNavigate } from 'react-router-dom'
import { processImageToBlob } from '../utils/imageProcessor'

const Profile: React.FC = () => {
  const { user, updateUserAvatar } = useAuth()
  const { media, getCategoryById } = useMedia()
  const navigate = useNavigate()
  const [isEditing, setIsEditing] = useState(false)
  const [editForm, setEditForm] = useState({ name: user?.full_name || '', email: user?.email || '' })
  const fileInputRef = useRef<HTMLInputElement>(null)

  const userMedia = media.filter(item => item.owner_id === user?.id)
  const userVideos = userMedia.filter(item => item.type === 'video')
  const userPhotos = userMedia.filter(item => item.type === 'photo')

  const handleSave = () => { setIsEditing(false) }
  const handleCancel = () => { setEditForm({ name: user?.full_name || '', email: user?.email || '' }); setIsEditing(false) }
  
  const handleAvatarChange = async (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      try {
        const avatarFile = await processImageToBlob(file, 256, 256, 0.9);
        await updateUserAvatar(avatarFile);
      } catch (error: any) {
        console.error("Failed to process avatar image:", error);
        alert(`Sorry, there was an error uploading your new avatar: ${error.message}`);
      }
    }
  };

  const stats = [
    { label: 'Total Uploads', value: userMedia.length, icon: Upload, color: 'from-accent-500/20 to-accent-600/10 border-accent-500/30 text-accent-300' },
    { label: 'Videos', value: userVideos.length, icon: Play, color: 'from-blue-500/20 to-blue-600/10 border-blue-500/30 text-blue-300' },
    { label: 'Photos', value: userPhotos.length, icon: Image, color: 'from-green-500/20 to-green-600/10 border-green-500/30 text-green-300' },
  ]

  const recentUploads = userMedia.slice(0, 6)

  return (
    <div className="min-h-screen p-4 md:p-8">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="mb-8">
        <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">Profile 👤</h1>
        <p className="text-cinema-300 text-lg">Manage your account and view your contributions</p>
      </motion.div>
      <div className="max-w-6xl mx-auto space-y-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.1 }} className="bg-cinema-800/30 backdrop-blur-sm border border-cinema-700/50 rounded-2xl p-6 md:p-8">
          <div className="flex flex-col md:flex-row items-center md:items-start space-y-4 md:space-y-0 md:space-x-6">
            <div className="relative"><input type="file" ref={fileInputRef} onChange={handleAvatarChange} accept="image/*" className="hidden" /><img src={user?.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.email}`} alt={user?.full_name || ''} className="w-24 h-24 rounded-2xl bg-cinema-700 object-cover" /><button onClick={() => fileInputRef.current?.click()} className="absolute -bottom-2 -right-2 w-8 h-8 bg-accent-500 hover:bg-accent-600 rounded-full flex items-center justify-center transition-colors cursor-pointer"><Camera className="w-4 h-4 text-white" /></button></div>
            <div className="flex-1 text-center md:text-left">
              {isEditing ? (<div className="space-y-4"><input type="text" value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} className="text-2xl font-bold bg-cinema-900/50 border border-cinema-700/50 rounded-xl px-4 py-2 text-white w-full md:w-auto" /><input type="email" value={editForm.email} onChange={(e) => setEditForm({ ...editForm, email: e.target.value })} className="bg-cinema-900/50 border border-cinema-700/50 rounded-xl px-4 py-2 text-cinema-300 w-full md:w-auto block" /></div>) : (<div><h2 className="text-2xl md:text-3xl font-bold text-white mb-2">{user?.full_name}</h2><div className="flex flex-col md:flex-row items-center md:items-start space-y-2 md:space-y-0 md:space-x-4 text-cinema-300"><div className="flex items-center space-x-2"><Mail className="w-4 h-4" /><span>{user?.email}</span></div><div className="flex items-center space-x-2"><Shield className="w-4 h-4" /><span className="capitalize">{user?.role}</span></div><div className="flex items-center space-x-2"><Calendar className="w-4 h-4" /><span>Member since Dec 2024</span></div></div></div>)}
            </div>
            <div className="flex space-x-2">
              {isEditing ? (<><motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={handleSave} className="flex items-center space-x-2 bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-xl transition-colors"><Save className="w-4 h-4" /><span>Save</span></motion.button><motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={handleCancel} className="flex items-center space-x-2 bg-cinema-700 hover:bg-cinema-600 text-white px-4 py-2 rounded-xl transition-colors"><X className="w-4 h-4" /><span>Cancel</span></motion.button></>) : (<motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => setIsEditing(true)} className="flex items-center space-x-2 bg-accent-500 hover:bg-accent-600 text-white px-4 py-2 rounded-xl transition-colors"><Edit className="w-4 h-4" /><span>Edit</span></motion.button>)}
            </div>
          </div>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.2 }} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {stats.map((stat) => (<motion.div key={stat.label} whileHover={{ scale: 1.02, y: -5 }} className={`bg-gradient-to-br ${stat.color} border rounded-2xl p-6`}><div className="flex items-center justify-between"><div><p className="text-sm font-medium mb-1">{stat.label}</p><p className="text-3xl font-bold text-white">{stat.value}</p></div><div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center"><stat.icon className="w-6 h-6" /></div></div></motion.div>))}
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.3 }}>
          <div className="flex items-center justify-between mb-6"><h3 className="text-2xl font-bold text-white">Your Recent Uploads</h3><button className="text-accent-400 hover:text-accent-300 transition-colors">View All</button></div>
          {recentUploads.length > 0 ? (<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">{recentUploads.map((item) => (<motion.div key={item.id} whileHover={{ scale: 1.02, y: -5 }} className="group cursor-pointer bg-cinema-800/30 rounded-2xl overflow-hidden border border-cinema-700/50 hover:border-accent-500/50 transition-all duration-300"><div className="relative aspect-video bg-cinema-700"><img src={item.thumbnail || `https://img-wrapper.vercel.app/image?url=https://placehold.co/600x400/0f172a/94a3b8?text=${encodeURIComponent(item.title)}`} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" /><div className="absolute top-3 right-3 bg-black/50 backdrop-blur-sm rounded-lg px-2 py-1"><span className="text-xs text-white capitalize">{item.type}</span></div></div><div className="p-4"><h4 className="font-semibold text-white mb-2 line-clamp-2 group-hover:text-accent-300 transition-colors">{item.title}</h4><div className="flex items-center justify-between text-cinema-400 text-sm"><span>{getCategoryById(item.category_id)?.name || 'Uncategorized'}</span><span>{new Date(item.created_at).toLocaleDateString()}</span></div></div></motion.div>))}</div>) : (<div className="text-center py-12 bg-cinema-800/30 rounded-2xl border border-cinema-700/50"><div className="w-16 h-16 bg-cinema-700/50 rounded-full flex items-center justify-center mx-auto mb-4"><Upload className="w-8 h-8 text-cinema-500" /></div><h3 className="text-xl font-semibold text-white mb-2">No uploads yet</h3><p className="text-cinema-400 mb-4">Start sharing your memories with the family!</p><button onClick={() => navigate('/upload')} className="bg-accent-500 hover:bg-accent-600 text-white px-6 py-2 rounded-xl transition-colors">Upload Your First Memory</button></div>)}
        </motion.div>
      </div>
    </div>
  )
}

export default Profile
