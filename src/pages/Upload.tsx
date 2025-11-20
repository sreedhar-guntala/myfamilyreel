import React, { useState, useCallback, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Upload as UploadIcon, CheckCircle, FileText, Tag, FolderOpen, Image as ImageIcon, X } from 'lucide-react'
import { useDropzone } from 'react-dropzone'
import { useMedia, MediaItem } from '../context/MediaContext'
import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import { useNotifications } from '../context/NotificationsContext'
import { processImageToBlob } from '../utils/imageProcessor'

interface UploadFile {
  file: File
  preview: string
  type: 'video' | 'photo'
}

const Upload: React.FC = () => {
  const { categories, uploadMedia, isDuplicate } = useMedia()
  const { user } = useAuth()
  const { addNotification } = useNotifications()
  const navigate = useNavigate()
  const [uploadFiles, setUploadFiles] = useState<UploadFile[]>([])
  const [uploading, setUploading] = useState(false)
  const [uploadSuccess, setUploadSuccess] = useState(false)
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    albumId: '',
    tags: ''
  })

  useEffect(() => {
    if (categories.length > 0 && !formData.albumId) {
      const defaultAlbum = categories.find(c => c.parent_id === null);
      if (defaultAlbum) {
        setFormData(prev => ({ ...prev, albumId: defaultAlbum.id }));
      }
    }
  }, [categories, formData.albumId]);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const newFiles = acceptedFiles.map(file => ({
      file,
      preview: URL.createObjectURL(file),
      type: file.type.startsWith('video/') ? 'video' as const : 'photo' as const
    }))
    setUploadFiles(prev => [...prev, ...newFiles])
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.png', '.jpg', '.jpeg', '.gif', '.webp'],
      'video/*': ['.mp4', '.mov', '.avi', '.mkv']
    },
    multiple: true
  })

  const removeFile = (index: number) => {
    setUploadFiles(prev => {
      URL.revokeObjectURL(prev[index].preview)
      return prev.filter((_, i) => i !== index)
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (uploadFiles.length === 0 || !formData.albumId || !user) {
        addNotification("Please select files and an album.", "/upload");
        return;
    }

    setUploading(true);
    let uploadedCount = 0;
    
    try {
      for (const uploadFile of uploadFiles) {
        const { file, type } = uploadFile;
        const fingerprint = `${file.name}-${file.size}-${file.lastModified}`;
        
        if (await isDuplicate(fingerprint, formData.albumId)) {
          addNotification(`Skipped duplicate file: "${file.name}"`, '/upload');
          continue;
        }

        const fileToUpload = type === 'photo' 
          ? await processImageToBlob(file, 1920, 1080, 0.85)
          : file;

        const mediaData: Omit<MediaItem, 'id' | 'created_at' | 'likes' | 'comments' | 'liked_by' | 'owner_id' | 'url' | 'thumbnail'> = {
          title: formData.title || file.name,
          description: formData.description,
          type: type,
          category_id: formData.albumId,
          tags: formData.tags.split(',').map(tag => tag.trim()).filter(Boolean),
          size: fileToUpload.size,
          fingerprint,
        };

        const { data: newMedia, error } = await uploadMedia(mediaData, fileToUpload);
        
        if (error) {
          addNotification(`Failed to upload ${file.name}: ${error.message}`, '/upload');
        } else if (newMedia) {
          addNotification(`${user.full_name} uploaded a new ${type}: "${mediaData.title}"`, `/media/${newMedia.id}`);
          uploadedCount++;
        }
      }

      if (uploadedCount > 0) {
        setUploadSuccess(true);
        setTimeout(() => navigate('/'), 2000);
      } else if (uploadFiles.length > 0) {
        addNotification('All selected files were already present in this album.', '/upload');
      }
    } catch (error) {
      console.error("Upload failed:", error);
      addNotification('A critical error occurred during upload. Please try again.', '/upload');
    } finally {
      setUploading(false);
    }
  };

  const renderAlbumOptions = (parentId: string | null, level: number): JSX.Element[] => {
    return categories
      .filter(c => c.parent_id === parentId)
      .flatMap(category => [
        <option key={category.id} value={category.id}>
          {'--'.repeat(level)} {category.name}
        </option>,
        ...renderAlbumOptions(category.id, level + 1)
      ]);
  };

  if (uploadSuccess) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-center">
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.2, type: "spring", stiffness: 200 }} className="w-24 h-24 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-6"><CheckCircle className="w-12 h-12 text-white" /></motion.div>
          <h2 className="text-3xl font-bold text-slate-800 dark:text-white mb-2">Upload Successful! 🎉</h2>
          <p className="text-slate-600 dark:text-cinema-300 mb-4">Your memories have been added to the family collection.</p>
          <p className="text-slate-500 dark:text-cinema-400 text-sm">Redirecting to home...</p>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="min-h-screen p-4 md:p-8 flex flex-col">
      {uploadFiles.length === 0 ? (
        <div className="flex-grow flex flex-col items-center justify-center text-center">
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mb-8"
          >
            <div className="w-16 h-16 bg-yellow-100 dark:bg-yellow-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <UploadIcon className="w-8 h-8 text-yellow-500" />
            </div>
            <h1 className="text-3xl font-bold text-slate-800 dark:text-white">Upload Your Memories</h1>
            <p className="text-slate-500 dark:text-cinema-300 mt-2 max-w-md mx-auto">
              Share your precious moments with family. Drag and drop photos or choose your upload method.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            {...getRootProps()} 
            className={`w-full max-w-2xl cursor-pointer p-8 outline-none border-2 border-dashed rounded-2xl transition-colors duration-300 ${isDragActive ? 'bg-yellow-500/10 border-yellow-500' : 'bg-slate-50 dark:bg-cinema-800/30 border-slate-300 dark:border-cinema-700'}`}
          >
            <input {...getInputProps()} />
            <div className="w-20 h-20 bg-yellow-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
              <ImageIcon className="w-10 h-10 text-yellow-500" />
            </div>
            <h2 className="text-2xl font-semibold text-slate-800 dark:text-white mb-2">
              Drag photos here to upload
            </h2>
            <p className="text-slate-500 dark:text-cinema-400 mb-6">
              or click to browse your computer
            </p>
            <button type="button" className="bg-yellow-500 text-white font-semibold px-8 py-3 rounded-lg hover:bg-yellow-600 transition-colors">
              Choose Photos
            </button>
            <p className="text-xs text-slate-400 dark:text-cinema-500 mt-6">
              Supports JPG, PNG, GIF up to 10MB each
            </p>
          </motion.div>
        </div>
      ) : (
        <div className="max-w-4xl mx-auto w-full">
          <form onSubmit={handleSubmit} className="space-y-8">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }} className="space-y-4">
              <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-slate-800 dark:text-white">Selected Files ({uploadFiles.length})</h3>
                  <div {...getRootProps()} className="text-sm text-accent-500 dark:text-accent-400 font-semibold cursor-pointer hover:underline">
                      <input {...getInputProps()} />
                      Add more files
                  </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {uploadFiles.map((uploadFile, index) => (
                  <motion.div key={index} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: index * 0.1 }} className="relative bg-white dark:bg-cinema-800/30 rounded-xl overflow-hidden border border-slate-200 dark:border-cinema-700/50">
                    <div className="aspect-video bg-slate-200 dark:bg-cinema-700 relative">{uploadFile.type === 'photo' ? <img src={uploadFile.preview} alt="Preview" className="w-full h-full object-cover" /> : <video src={uploadFile.preview} className="w-full h-full object-cover" controls={false} />}<div className="absolute top-2 left-2 bg-black/70 px-2 py-1 rounded-lg"><span className="text-white text-xs capitalize">{uploadFile.type}</span></div><button type="button" onClick={() => removeFile(index)} className="absolute top-2 right-2 w-6 h-6 bg-red-500 hover:bg-red-600 rounded-full flex items-center justify-center transition-colors"><X className="w-4 h-4 text-white" /></button></div>
                    <div className="p-3"><p className="text-slate-800 dark:text-white text-sm font-medium truncate">{uploadFile.file.name}</p><p className="text-slate-500 dark:text-cinema-400 text-xs">{(uploadFile.file.size / (1024 * 1024)).toFixed(1)} MB</p></div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: 0.1 }} className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-white dark:bg-cinema-800/30 border border-slate-200 dark:border-cinema-700/50 p-6 rounded-2xl">
              <div><label className="block text-slate-600 dark:text-cinema-300 text-sm font-medium mb-2"><FileText className="w-4 h-4 inline mr-2" />Title</label><input type="text" value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} placeholder="Give your memory a title" className="w-full px-4 py-3 bg-slate-100 dark:bg-cinema-800/50 border border-slate-200 dark:border-cinema-700/50 rounded-xl text-slate-800 dark:text-white placeholder-slate-400 dark:placeholder-cinema-400 focus:outline-none focus:ring-2 focus:ring-accent-500/50 transition-all duration-200" /></div>
              <div>
                <label className="block text-slate-600 dark:text-cinema-300 text-sm font-medium mb-2"><FolderOpen className="w-4 h-4 inline mr-2" />Album</label>
                <select value={formData.albumId} onChange={(e) => setFormData({ ...formData, albumId: e.target.value })} className="w-full px-4 py-3 bg-slate-100 dark:bg-cinema-800/50 border border-slate-200 dark:border-cinema-700/50 rounded-xl text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-accent-500/50 transition-all duration-200">
                  <option value="" disabled>-- Select an Album --</option>
                  {renderAlbumOptions(null, 0)}
                </select>
              </div>
              <div className="md:col-span-2"><label className="block text-slate-600 dark:text-cinema-300 text-sm font-medium mb-2">Description</label><textarea value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} placeholder="Tell the story behind this memory..." rows={3} className="w-full px-4 py-3 bg-slate-100 dark:bg-cinema-800/50 border border-slate-200 dark:border-cinema-700/50 rounded-xl text-slate-800 dark:text-white placeholder-slate-400 dark:placeholder-cinema-400 focus:outline-none focus:ring-2 focus:ring-accent-500/50 transition-all duration-200 resize-none" /></div>
              <div className="md:col-span-2"><label className="block text-slate-600 dark:text-cinema-300 text-sm font-medium mb-2"><Tag className="w-4 h-4 inline mr-2" />Tags (comma separated)</label><input type="text" value={formData.tags} onChange={(e) => setFormData({ ...formData, tags: e.target.value })} placeholder="family, celebration, fun, memories" className="w-full px-4 py-3 bg-slate-100 dark:bg-cinema-800/50 border border-slate-200 dark:border-cinema-700/50 rounded-xl text-slate-800 dark:text-white placeholder-slate-400 dark:placeholder-cinema-400 focus:outline-none focus:ring-2 focus:ring-accent-500/50 transition-all duration-200" /></div>
            </motion.div>
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: 0.2 }} className="flex justify-end">
              <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} type="submit" disabled={uploading} className="flex items-center space-x-2 bg-gradient-to-r from-accent-500 to-accent-600 text-white font-semibold px-8 py-3 rounded-xl hover:from-accent-600 hover:to-accent-700 focus:outline-none focus:ring-2 focus:ring-accent-500/50 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed">
                {uploading ? (<><div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /><span>Uploading...</span></>
                ) : (<><UploadIcon className="w-5 h-5" /><span>Upload {uploadFiles.length} file{uploadFiles.length > 1 ? 's' : ''}</span></>)}
              </motion.button>
            </motion.div>
          </form>
        </div>
      )}
    </div>
  )
}

export default Upload
