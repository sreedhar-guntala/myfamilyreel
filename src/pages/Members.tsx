import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { Users, Edit, Trash2, UserPlus } from 'lucide-react'
import { useAuth, UserProfile } from '../context/AuthContext'
import MemberModal from '../components/MemberModal'
import ConfirmationModal from '../components/ConfirmationModal'

const Members: React.FC = () => {
  const { user, members, addMember, updateMember, deleteMember } = useAuth()

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [memberToEdit, setMemberToEdit] = useState<UserProfile | null>(null)
  const [isConfirmOpen, setIsConfirmOpen] = useState(false)
  const [memberToDelete, setMemberToDelete] = useState<UserProfile | null>(null)

  const openAddModal = () => {
    setMemberToEdit(null)
    setIsModalOpen(true)
  }

  const openEditModal = (member: UserProfile) => {
    setMemberToEdit(member)
    setIsModalOpen(true)
  }

  const handleDeleteRequest = (member: UserProfile) => {
    if (user?.id === member.id) {
      alert("You cannot delete your own profile.")
      return
    }
    setMemberToDelete(member)
    setIsConfirmOpen(true)
  }

  const confirmDeleteMember = () => {
    if (memberToDelete) {
      deleteMember(memberToDelete.id)
    }
  }

  const handleSaveMember = (memberData: Omit<UserProfile, 'avatar_url'>) => {
    if (memberData.id) {
      updateMember(memberData as UserProfile)
    } else {
      addMember(memberData)
    }
    setIsModalOpen(false)
  }

  return (
    <div className="min-h-screen p-4 md:p-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="flex items-center justify-between mb-8"
      >
        <div className="flex items-center space-x-3">
          <Users className="w-8 h-8 text-accent-400" />
          <h1 className="text-3xl md:text-4xl font-bold text-white">Family Members</h1>
        </div>
        {user?.role === 'admin' && (
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={openAddModal}
            className="flex items-center space-x-2 bg-accent-500 hover:bg-accent-600 text-white font-semibold px-5 py-2.5 rounded-xl transition-colors"
          >
            <UserPlus className="w-5 h-5" />
            <span>Invite Member</span>
          </motion.button>
        )}
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="bg-cinema-800/30 backdrop-blur-sm border border-cinema-700/50 rounded-2xl p-4 md:p-6"
      >
        <div className="divide-y divide-cinema-700/50">
          {members.map((member) => (
            <div key={member.id} className="p-4 flex flex-col md:flex-row items-center justify-between space-y-4 md:space-y-0 hover:bg-cinema-800/20 rounded-lg transition-colors">
              <div className="flex items-center space-x-4">
                <img
                  src={member.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${member.email}`}
                  alt={member.full_name || ''}
                  className="w-12 h-12 rounded-full bg-cinema-700 object-cover"
                />
                <div>
                  <p className="font-semibold text-white">{member.full_name}</p>
                  <p className="text-sm text-cinema-400">{member.email}</p>
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <span
                  className={`text-xs font-medium px-3 py-1 rounded-full capitalize ${
                    member.role === 'admin' ? 'bg-red-500/20 text-red-300'
                    : member.role === 'member' ? 'bg-blue-500/20 text-blue-300'
                    : 'bg-gray-500/20 text-gray-300'
                  }`}
                >
                  {member.role}
                </span>
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => openEditModal(member)}
                  className="text-cinema-400 hover:text-accent-400"
                >
                  <Edit className="w-5 h-5" />
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => handleDeleteRequest(member)}
                  className="text-cinema-400 hover:text-red-400"
                  disabled={user?.id === member.id}
                >
                  <Trash2 className="w-5 h-5" />
                </motion.button>
              </div>
            </div>
          ))}
        </div>
      </motion.div>

      <MemberModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onSave={handleSaveMember} memberToEdit={memberToEdit} />
      <ConfirmationModal
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={confirmDeleteMember}
        title="Delete Member"
        message={`Are you sure you want to delete ${memberToDelete?.full_name}? This will permanently remove their profile.`}
      />
    </div>
  )
}

export default Members
