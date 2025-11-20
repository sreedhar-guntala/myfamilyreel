import React, { useState, useEffect, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FolderOpen, Calendar, Heart, Image as ImageIcon, Edit, Trash2, Plus, ChevronRight, Home } from 'lucide-react'
import { useMedia, Category } from '../context/MediaContext'
import { useAuth } from '../context/AuthContext'
import { useNavigate, useSearchParams, Link } from 'react-router-dom'
import AlbumModal from '../components/AlbumModal'
import ConfirmationModal from '../components/ConfirmationModal'
import { useNotifications } from '../context/NotificationsContext'
import AnimatedAlbumIcon from '../components/AnimatedAlbumIcon'

const Albums: React.FC = () => {
  const { user } = useAuth()
  const { categories, media, getMediaByCategoryId, deleteCategory, toggleLike } = useMedia()
  const { addNotification } = useNotifications();
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  
  const [currentAlbumId, setCurrentAlbumId] = useState<string | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [albumToEdit, setAlbumToEdit] = useState<Category | null>(null)
  const [isConfirmOpen, setIsConfirmOpen] = useState(false)
  const [albumToDelete, setAlbumToDelete] = useState<Category | null>(null)

  useEffect(() => {
    const albumIdFromUrl = searchParams.get('id');
    setCurrentAlbumId(albumIdFromUrl);
  }, [searchParams]);

  const { subAlbums, currentMedia, breadcrumbs, currentAlbum } = useMemo(() => {
    const album = categories.find(c => c.id === currentAlbumId);
    const subs = categories.filter(c => c.parent_id === currentAlbumId);
    const mediaItems = currentAlbumId ? getMediaByCategoryId(currentAlbumId) : [];
    
    const crumbs: Category[] = [];
    let parentId = currentAlbumId;
    while(parentId) {
        const parent = categories.find(c => c.id === parentId);
        if(parent) {
            crumbs.unshift(parent);
            parentId = parent.parent_id;
        } else {
            parentId = null;
        }
    }
    return { subAlbums: subs, currentMedia: mediaItems, breadcrumbs: crumbs, currentAlbum: album };
  }, [currentAlbumId, categories, getMediaByCategoryId]);

  const iconImageUrls = useMemo(() => {
    const sourceMedia = currentAlbumId ? currentMedia : media;
    return sourceMedia
      .filter(item => item.type === 'photo' && item.thumbnail)
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      .slice(0, 10)
      .map(item => item.thumbnail!);
  }, [media, currentMedia, currentAlbumId]);

  const handleOpenModal = (album: Category | null) => {
    setAlbumToEdit(album)
    setIsModalOpen(true)
  }

  const handleDeleteRequest = (e: React.MouseEvent, album: Category) => {
    e.stopPropagation()
    setAlbumToDelete(album);
    setIsConfirmOpen(true);
  }
  
  const confirmDeleteAlbum = async () => {
    if (albumToDelete) {
      const result = await deleteCategory(albumToDelete.id)
      if (!result.success && result.message) {
        addNotification(result.message, '/albums');
      }
    }
  }

  const handleLike = (e: React.MouseEvent, mediaId: string) => {
    e.stopPropagation();
    if (user) toggleLike(mediaId, user.id);
  };

  const handleSelectAlbum = (albumId: string) => {
    setSearchParams({ id: albumId });
  };

  const topLevelAlbums = categories.filter(c => c.parent_id === null);

  const renderAlbumCard = (album: Category) => {
    const albumMedia = getMediaByCategoryId(album.id);
    const latestMedia = albumMedia.length > 0
      ? [...albumMedia].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())[0]
      : null;

    const coverImage = latestMedia?.thumbnail || `https://img-wrapper.vercel.app/image?url=https://placehold.co/600x400/0f172a/94a3b8?text=${encodeURIComponent(album.name)}`;
    const latestDate = latestMedia ? new Date(latestMedia.created_at).toLocaleDateString('en-GB') : null;

    return (
      <motion.div
        key={album.id}
        layout
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        whileHover={{ y: -5, boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)' }}
        className="relative bg-white dark:bg-cinema-800 rounded-xl shadow-md overflow-hidden cursor-pointer group"
        onClick={() => handleSelectAlbum(album.id)}
      >
        <div className="aspect-video overflow-hidden">
          <img src={coverImage} alt={album.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
        </div>
        <div className="p-6 relative">
          {user?.role === 'admin' && (
            <div className="absolute top-4 right-4 flex space-x-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
              <button onClick={(e) => { e.stopPropagation(); handleOpenModal(album); }} className="p-2 bg-slate-200/50 dark:bg-black/30 rounded-full hover:bg-slate-300/70 dark:hover:bg-black/50 text-slate-700 dark:text-white"><Edit className="w-4 h-4" /></button>
              <button onClick={(e) => handleDeleteRequest(e, album)} className="p-2 bg-slate-200/50 dark:bg-black/30 rounded-full hover:bg-slate-300/70 dark:hover:bg-black/50 text-slate-700 dark:text-white"><Trash2 className="w-4 h-4" /></button>
            </div>
          )}
          <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">{album.name}</h3>
          
          {album.description && (
            <p className="text-slate-600 dark:text-cinema-300 mt-2 text-sm line-clamp-2 h-10">{album.description}</p>
          )}

          <div className="mt-4 pt-4 border-t border-slate-200 dark:border-cinema-700 flex items-center justify-between text-slate-500 dark:text-cinema-400 text-sm">
            <div className="flex items-center space-x-2">
              <ImageIcon className="w-4 h-4" />
              <span>{albumMedia.length} {albumMedia.length === 1 ? 'item' : 'items'}</span>
            </div>
            {latestDate && (
              <div className="flex items-center space-x-2">
                <Calendar className="w-4 h-4" />
                <span>{latestDate}</span>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    );
  };

  return (
    <div className="min-h-screen p-4 md:p-8">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2 md:space-x-4">
          <AnimatedAlbumIcon imageUrls={iconImageUrls} />
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">{currentAlbum ? currentAlbum.name : 'Albums'}</h1>
            <p className="text-cinema-300 text-lg">{currentAlbum ? currentAlbum.description || 'Memories inside this album' : 'Organize your memories into albums'}</p>
          </div>
        </div>
        {user?.role === 'admin' && (
          <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => handleOpenModal(null)} className="flex items-center space-x-2 bg-accent-500 hover:bg-accent-600 text-white px-4 py-2 rounded-xl transition-colors">
            <Plus className="w-5 h-5" />
            <span className="hidden md:inline">{currentAlbumId ? 'New Sub-Album' : 'New Album'}</span>
          </motion.button>
        )}
      </motion.div>

      <div className="flex items-center space-x-2 text-cinema-300 mb-8 overflow-x-auto whitespace-nowrap py-2">
        <Link to="/albums" onClick={() => setSearchParams({})} className="flex items-center space-x-1 hover:text-white transition-colors">
          <Home className="w-4 h-4" />
          <span>Home</span>
        </Link>
        {breadcrumbs.map(crumb => (
          <React.Fragment key={crumb.id}>
            <ChevronRight className="w-4 h-4 flex-shrink-0" />
            <Link to={`/albums?id=${crumb.id}`} className="hover:text-white transition-colors truncate">{crumb.name}</Link>
          </React.Fragment>
        ))}
      </div>

      <AnimatePresence>
        <div className="space-y-8">
          {(currentAlbumId ? subAlbums : topLevelAlbums).length > 0 && (
            <div>
              <h2 className="text-2xl font-bold text-white mb-6">{currentAlbumId ? 'Sub-Albums' : 'Top-Level Albums'}</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {(currentAlbumId ? subAlbums : topLevelAlbums).map(renderAlbumCard)}
              </div>
            </div>
          )}

          {currentMedia.length > 0 && (
            <div>
              <h2 className="text-2xl font-bold text-white my-6">Media in this Album</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {currentMedia.map((item, index) => {
                  const isLiked = user && item.liked_by?.includes(user.id);
                  return (
                    <motion.div key={item.id} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.3, delay: index * 0.05 }} whileHover={{ scale: 1.02, y: -5 }} className="group cursor-pointer bg-cinema-800/30 rounded-2xl overflow-hidden border border-cinema-700/50 hover:border-accent-500/50 transition-all duration-300">
                      <div className="relative aspect-video bg-cinema-700" onClick={() => navigate(`/media/${item.id}`)}>
                        <img src={item.thumbnail || `https://img-wrapper.vercel.app/image?url=https://placehold.co/600x400/0f172a/94a3b8?text=${encodeURIComponent(item.title)}`} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                        <div className="absolute top-3 right-3 bg-black/50 backdrop-blur-sm rounded-lg px-2 py-1"><span className="text-xs text-white capitalize">{item.type}</span></div>
                      </div>
                      <div className="p-4">
                        <h3 className="font-semibold text-white mb-2 line-clamp-2 group-hover:text-accent-300 transition-colors cursor-pointer" onClick={() => navigate(`/media/${item.id}`)}>{item.title}</h3>
                        <div className="flex items-center justify-between">
                          <p className="text-cinema-400 text-sm">{new Date(item.created_at).toLocaleDateString()}</p>
                          <div className="flex items-center space-x-2">
                            <motion.button whileTap={{ scale: 0.9 }} onClick={(e) => handleLike(e, item.id)} className="text-cinema-400 hover:text-red-400 transition-colors"><Heart className={`w-4 h-4 transition-colors ${isLiked ? 'fill-red-500 text-red-500' : ''}`} /></motion.button>
                            <span className="text-cinema-300 text-sm">{item.likes}</span>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      </AnimatePresence>

      {(currentAlbumId ? subAlbums : topLevelAlbums).length === 0 && currentMedia.length === 0 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-12">
          <div className="w-24 h-24 bg-cinema-800/50 rounded-full flex items-center justify-center mx-auto mb-4"><FolderOpen className="w-12 h-12 text-cinema-500" /></div>
          <h3 className="text-xl font-semibold text-white mb-2">{currentAlbumId ? 'This album is empty' : 'No albums found'}</h3>
          <p className="text-cinema-400">{currentAlbumId ? 'Upload some memories or create a sub-album!' : 'Start by creating your first album.'}</p>
        </motion.div>
      )}

      <AlbumModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} albumToEdit={albumToEdit} parentId={currentAlbumId} parentName={currentAlbum?.name} />
      <ConfirmationModal isOpen={isConfirmOpen} onClose={() => setIsConfirmOpen(false)} onConfirm={confirmDeleteAlbum} title="Delete Album" message={`Are you sure you want to delete the "${albumToDelete?.name}" album? This action cannot be undone.`} />
    </div>
  )
}

export default Albums
