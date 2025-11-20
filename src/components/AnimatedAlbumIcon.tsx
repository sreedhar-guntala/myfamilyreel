import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Folder } from 'lucide-react';

interface AnimatedAlbumIconProps {
  imageUrls: string[];
}

const AnimatedAlbumIcon: React.FC<AnimatedAlbumIconProps> = ({ imageUrls }) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (imageUrls.length < 2) return;
    const interval = setInterval(() => {
      setCurrentIndex((prevIndex) => (prevIndex + 1) % imageUrls.length);
    }, 3000); // Change image every 3 seconds
    return () => clearInterval(interval);
  }, [imageUrls.length]);

  if (imageUrls.length === 0) {
    return (
      <div className="relative w-14 h-14 flex items-center justify-center scale-75 md:scale-100">
        <div className="w-12 h-12 bg-yellow-400/20 rounded-lg flex items-center justify-center border-2 border-yellow-500/30">
            <Folder className="w-6 h-6 text-yellow-500" />
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-14 h-14 scale-75 md:scale-100">
      {/* Static background cards to give a stacked effect */}
      <div className="absolute w-full h-full bg-cinema-700/30 rounded-lg transform -rotate-6 border-2 border-cinema-700/60 shadow-lg"></div>
      <div className="absolute w-full h-full bg-cinema-700/50 rounded-lg transform -rotate-3 border-2 border-cinema-700/80 shadow-lg"></div>
      <AnimatePresence>
        <motion.img
          key={currentIndex}
          src={imageUrls[currentIndex]}
          alt="Album preview"
          initial={{ opacity: 0, y: 10, scale: 0.95, rotate: 5 }}
          animate={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
          exit={{ opacity: 0, y: -10, scale: 0.9, rotate: -5 }}
          transition={{ duration: 0.7, ease: 'easeInOut' }}
          className="absolute w-full h-full object-cover rounded-lg shadow-2xl border-2 border-cinema-600"
          style={{ transformOrigin: 'bottom center' }}
        />
      </AnimatePresence>
    </div>
  );
};

export default AnimatedAlbumIcon;
