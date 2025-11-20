import React, { useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import { Settings as SettingsIcon, Database, Camera, FolderKanban, HardDrive, Users, Edit, Trash2, UserPlus, Sun, Shield } from 'lucide-react'
import { useAuth, UserProfile } from '../context/AuthContext'
import { useMedia } from '../context/MediaContext'
import { useTheme } from '../context/ThemeContext'
import MemberModal from '../components/MemberModal'
import ConfirmationModal from '../components/ConfirmationModal'
import ToggleSwitch from '../components/ToggleSwitch'

const formatBytes = (bytes: number, decimals = 2) => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}

const Settings: React.FC = () => {
  const { media, categories } = useMedia()
  const { isDarkMode, toggleTheme } = useTheme()
  
  // Settings state
  const [removeExif, setRemoveExif] = useState(true);
  const [allowDownloads, setAllowDownloads] = useState(true);
  const [publicInvites, setPublicInvites] = useState(false);

  const stats = useMemo(() => {
    const photoCount = media.filter(m => m.type === 'photo').length;
    const albumCount = categories.length;
    const usedStorage = media.reduce((acc, item) => acc + (item.size || 0), 0);
    const totalStorage = 10 * 1024 * 1024 * 1024; // 10 GB
    const usedPercentage = totalStorage > 0 ? (usedStorage / totalStorage) * 100 : 0;

    return { photoCount, albumCount, usedStorage, totalStorage, usedPercentage }
  }, [media, categories]);

  const statCards = [
    { label: 'Photos', value: stats.photoCount, icon: Camera, color: 'text-blue-400 bg-blue-500/20' },
    { label: 'Albums', value: stats.albumCount, icon: FolderKanban, color: 'text-green-400 bg-green-500/20' },
    { label: 'Used', value: formatBytes(stats.usedStorage), icon: Database, color: 'text-purple-400 bg-purple-500/20' },
    { label: 'Total', value: formatBytes(stats.totalStorage), icon: HardDrive, color: 'text-yellow-400 bg-yellow-500/20' },
  ]

  const SettingRow: React.FC<{ title: string, description: string, checked: boolean, onChange: (checked: boolean) => void, id: string }> = ({ title, description, checked, onChange, id }) => (
    <div className="flex items-center justify-between py-4">
      <div>
        <p className="font-semibold text-slate-800 dark:text-white">{title}</p>
        <p className="text-sm text-slate-500 dark:text-cinema-400">{description}</p>
      </div>
      <ToggleSwitch checked={checked} onChange={onChange} id={id} />
    </div>
  );

  return (
    <div className="min-h-screen p-4 md:p-8">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="text-center mb-12">
        <div className="w-20 h-20 bg-yellow-400/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <SettingsIcon className="w-10 h-10 text-yellow-400" />
        </div>
        <h1 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white mb-2">Settings</h1>
        <p className="text-slate-600 dark:text-cinema-300 text-lg">Manage your family hub preferences and privacy settings</p>
      </motion.div>

      <div className="max-w-4xl mx-auto space-y-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.1 }} className="bg-white dark:bg-cinema-800/30 backdrop-blur-sm border border-slate-200 dark:border-cinema-700/50 rounded-2xl p-6 md:p-8">
          <div className="flex items-center space-x-3 mb-6">
            <Database className="w-6 h-6 text-accent-500 dark:text-accent-400" />
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Storage Overview</h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 mb-8">
            {statCards.map(card => (
              <div key={card.label} className="bg-slate-100 dark:bg-cinema-900/30 p-4 rounded-xl text-center">
                <div className={`w-12 h-12 ${card.color} rounded-lg flex items-center justify-center mx-auto mb-3`}>
                  <card.icon className="w-6 h-6" />
                </div>
                <p className="text-2xl font-bold text-slate-900 dark:text-white">{card.value}</p>
                <p className="text-sm text-slate-500 dark:text-cinema-400">{card.label}</p>
              </div>
            ))}
          </div>
          <div className="space-y-3">
            <div className="flex justify-between items-center text-sm text-slate-600 dark:text-cinema-300">
              <span>Storage Used</span>
              <span>{formatBytes(stats.usedStorage)} of {formatBytes(stats.totalStorage)}</span>
            </div>
            <div className="w-full bg-slate-200 dark:bg-cinema-700/50 rounded-full h-2.5">
              <motion.div className="bg-blue-500 h-2.5 rounded-full" style={{ width: `${stats.usedPercentage}%` }} initial={{ width: 0 }} animate={{ width: `${stats.usedPercentage}%` }} transition={{ duration: 1, ease: "easeInOut" }} />
            </div>
          </div>
          <div className="mt-8 flex justify-center">
            <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="bg-gradient-to-r from-yellow-500 to-orange-500 text-white font-semibold px-8 py-3 rounded-xl hover:from-yellow-600 hover:to-orange-600 transition-all">Upgrade Storage</motion.button>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.2 }} className="bg-white dark:bg-cinema-800/30 backdrop-blur-sm border border-slate-200 dark:border-cinema-700/50 rounded-2xl p-6 md:p-8">
          <div className="flex items-center space-x-3 mb-4">
            <Sun className="w-6 h-6 text-accent-500 dark:text-accent-400" />
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Appearance</h2>
          </div>
          <div className="divide-y divide-slate-200 dark:divide-cinema-700/50">
            <SettingRow title="Dark Mode" description="Switch between light and dark theme" checked={isDarkMode} onChange={toggleTheme} id="dark-mode-toggle" />
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.3 }} className="bg-white dark:bg-cinema-800/30 backdrop-blur-sm border border-slate-200 dark:border-cinema-700/50 rounded-2xl p-6 md:p-8">
          <div className="flex items-center space-x-3 mb-4">
            <Shield className="w-6 h-6 text-accent-500 dark:text-accent-400" />
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Privacy & Security</h2>
          </div>
          <div className="divide-y divide-slate-200 dark:divide-cinema-700/50">
            <SettingRow title="Remove EXIF Data" description="Automatically remove location and camera data from uploaded photos" checked={removeExif} onChange={setRemoveExif} id="exif-toggle" />
            <SettingRow title="Allow Downloads" description="Let family members download photos from your albums" checked={allowDownloads} onChange={setAllowDownloads} id="downloads-toggle" />
            <SettingRow title="Public Invite Links" description="Allow sharing invite links that anyone can use to join" checked={publicInvites} onChange={setPublicInvites} id="invites-toggle" />
          </div>
        </motion.div>
      </div>
    </div>
  )
}

export default Settings;
