import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { faker } from '@faker-js/faker';

export interface Notification {
  id: string;
  text: string;
  createdAt: Date;
  read: boolean;
  link?: string;
}

interface NotificationsContextType {
  notifications: Notification[];
  unreadCount: number;
  addNotification: (text: string, link?: string) => void;
  markAsRead: (notificationId: string) => void;
  markAllAsRead: () => void;
  clearAll: () => void;
}

const NotificationsContext = createContext<NotificationsContextType | undefined>(undefined);

export const useNotifications = () => {
  const context = useContext(NotificationsContext);
  if (!context) {
    throw new Error('useNotifications must be used within a NotificationsProvider');
  }
  return context;
};

export const NotificationsProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);

  useEffect(() => {
    try {
      const storedNotifications = localStorage.getItem('familyreel_notifications');
      if (storedNotifications) {
        const parsed = JSON.parse(storedNotifications).map((n: any) => ({
          ...n,
          createdAt: new Date(n.createdAt),
        }));
        setNotifications(parsed);
      }
    } catch (error) {
      console.error('Failed to load notifications from localStorage', error);
      localStorage.removeItem('familyreel_notifications');
    }
  }, []);

  const updateAndStore = (newNotifications: Notification[]) => {
    setNotifications(newNotifications);
    localStorage.setItem('familyreel_notifications', JSON.stringify(newNotifications));
  };

  const addNotification = (text: string, link?: string) => {
    const newNotification: Notification = {
      id: faker.string.uuid(),
      text,
      link,
      createdAt: new Date(),
      read: false,
    };
    updateAndStore([newNotification, ...notifications]);
  };

  const markAsRead = (notificationId: string) => {
    const newNotifications = notifications.map(n =>
      n.id === notificationId ? { ...n, read: true } : n
    );
    updateAndStore(newNotifications);
  };

  const markAllAsRead = () => {
    const newNotifications = notifications.map(n => ({ ...n, read: true }));
    updateAndStore(newNotifications);
  };
  
  const clearAll = () => {
    updateAndStore([]);
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <NotificationsContext.Provider
      value={{ notifications, unreadCount, addNotification, markAsRead, markAllAsRead, clearAll }}
    >
      {children}
    </NotificationsContext.Provider>
  );
};
