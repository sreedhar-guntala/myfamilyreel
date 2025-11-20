import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, X, CheckCheck } from 'lucide-react';
import { useNotifications, Notification } from '../context/NotificationsContext';
import { Link } from 'react-router-dom';

const timeAgo = (date: Date): string => {
    const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);
    let interval = seconds / 31536000;
    if (interval > 1) return Math.floor(interval) + "y ago";
    interval = seconds / 2592000;
    if (interval > 1) return Math.floor(interval) + "mo ago";
    interval = seconds / 86400;
    if (interval > 1) return Math.floor(interval) + "d ago";
    interval = seconds / 3600;
    if (interval > 1) return Math.floor(interval) + "h ago";
    interval = seconds / 60;
    if (interval > 1) return Math.floor(interval) + "m ago";
    return Math.floor(seconds) + "s ago";
};

const NotificationItem: React.FC<{ notification: Notification; onClick: () => void }> = ({ notification, onClick }) => (
  <Link to={notification.link || '#'} onClick={onClick} className="block p-4 hover:bg-slate-200/50 dark:hover:bg-cinema-800/60 transition-colors">
    <div className="flex items-start space-x-3">
      {!notification.read && <div className="w-2 h-2 rounded-full bg-accent-500 mt-1.5 flex-shrink-0"></div>}
      <div className={`flex-1 ${notification.read ? 'pl-5' : ''}`}>
        <p className="text-sm text-slate-800 dark:text-white line-clamp-2">{notification.text}</p>
        <p className="text-xs text-slate-500 dark:text-cinema-400 mt-1">{timeAgo(notification.createdAt)}</p>
      </div>
    </div>
  </Link>
);

interface NotificationBellProps {
    isMobile?: boolean;
}

const NotificationBell: React.FC<NotificationBellProps> = ({ isMobile = false }) => {
  const [isOpen, setIsOpen] = useState(false);
  const { notifications, unreadCount, markAllAsRead, clearAll } = useNotifications();
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const togglePanel = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsOpen(!isOpen);
  };

  return (
    <div className="relative" ref={panelRef}>
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={togglePanel}
        className={`relative text-slate-500 hover:text-slate-800 dark:text-cinema-300 dark:hover:text-white transition-colors ${isMobile ? 'flex items-center justify-center w-full h-full' : ''}`}
      >
        <Bell className={isMobile ? "w-6 h-6" : "w-5 h-5"} />
        {unreadCount > 0 && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center"
          >
            {unreadCount}
          </motion.div>
        )}
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className={`absolute top-full mt-2 ${isMobile ? 'right-0 bottom-full' : 'left-0'} w-96 bg-white dark:bg-cinema-900/95 backdrop-blur-md border border-slate-200 dark:border-cinema-700/50 rounded-2xl shadow-lg z-50 overflow-hidden`}
          >
            <div className="p-4 border-b border-slate-200 dark:border-cinema-700/50 flex items-center justify-between">
              <h3 className="font-bold text-slate-900 dark:text-white">Notifications</h3>
              <div className="flex items-center space-x-2">
                <button title="Mark all as read" onClick={markAllAsRead} className="text-slate-500 dark:text-cinema-400 hover:text-slate-900 dark:hover:text-white transition-colors"><CheckCheck className="w-5 h-5" /></button>
                <button title="Clear all notifications" onClick={clearAll} className="text-slate-500 dark:text-cinema-400 hover:text-red-500 dark:hover:text-red-400 transition-colors"><X className="w-5 h-5" /></button>
              </div>
            </div>
            <div className="max-h-96 overflow-y-auto divide-y divide-slate-200 dark:divide-cinema-800">
              {notifications.length > 0 ? (
                notifications.map(n => (
                  <NotificationItem key={n.id} notification={n} onClick={() => setIsOpen(false)} />
                ))
              ) : (
                <div className="p-8 text-center">
                  <Bell className="w-12 h-12 mx-auto text-slate-300 dark:text-cinema-600 mb-4" />
                  <p className="text-sm text-slate-600 dark:text-cinema-400">You're all caught up!</p>
                  <p className="text-xs text-slate-400 dark:text-cinema-500 mt-1">New notifications will appear here.</p>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default NotificationBell;
