import { createContext, useCallback, useContext, useState } from 'react';

const NotificationContext = createContext(undefined);

const typeStyles = {
  success: 'bg-green-600',
  error: 'bg-red-600',
  info: 'bg-primary-600',
};

const typeIcons = {
  success: '✓',
  error: '✕',
  info: 'ℹ',
};

/**
 * Proveedor global de notificaciones tipo "toast". Cualquier
 * componente puede llamar a useNotification().notify(message, type)
 * para mostrar un mensaje temporal en la esquina de la pantalla.
 */
export function NotificationProvider({ children }) {
  const [notifications, setNotifications] = useState([]);

  const notify = useCallback((message, type = 'success') => {
    const id = Date.now() + Math.random();
    setNotifications((prev) => [...prev, { id, message, type }]);

    setTimeout(() => {
      setNotifications((prev) => prev.filter((n) => n.id !== id));
    }, 3000);
  }, []);

  return (
    <NotificationContext.Provider value={{ notify }}>
      {children}
      <div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2 items-end">
        {notifications.map((n) => (
          <div
            key={n.id}
            role="status"
            className={`flex items-center gap-2 px-4 py-3 rounded-xl text-white shadow-lg animate-slide-up ${
              typeStyles[n.type] || typeStyles.info
            }`}
          >
            <span aria-hidden="true">{typeIcons[n.type] || typeIcons.info}</span>
            <span className="text-sm font-medium">{n.message}</span>
          </div>
        ))}
      </div>
    </NotificationContext.Provider>
  );
}

export function useNotification() {
  const context = useContext(NotificationContext);
  if (context === undefined) {
    throw new Error('useNotification debe usarse dentro de un NotificationProvider');
  }
  return context;
}
