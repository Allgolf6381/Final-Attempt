import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function NotificationSidebar({ notifications }) {
  const [transientNotifs, setTransientNotifs] = useState([]);

  useEffect(() => {
    if (!notifications || notifications.length === 0) return;
    const latest = notifications[notifications.length - 1];

    // Skip buckets-full — handled as in-world speech bubble
    if (latest.message && latest.message.includes('Buckets full')) return;

    setTransientNotifs(prev => [...prev, latest]);
    setTimeout(() => {
      setTransientNotifs(prev => prev.filter(n => n.id !== latest.id));
    }, 4000);
  }, [notifications]);

  return (
    <div
      className="fixed top-0 right-0 bottom-0 z-50 pointer-events-none flex flex-col gap-1.5 p-3"
      style={{ width: 'calc((100vw - 900px) / 2)', minWidth: 0, justifyContent: 'flex-start', paddingTop: 8 }}
    >
      <AnimatePresence>
        {transientNotifs.map(msg => (
          <motion.div
            key={msg.id}
            initial={{ opacity: 0, x: 60 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 30 }}
            transition={{ duration: 0.25 }}
            className={`rounded-lg px-3 py-1.5 text-xs font-nunito font-bold shadow-lg ${
              msg.type === 'money'   ? 'bg-yellow-500/90 text-black' :
              msg.type === 'warning' ? 'bg-orange-500/90 text-white' :
              msg.type === 'success' ? 'bg-green-500/90 text-white' :
                                       'bg-blue-500/90 text-white'
            }`}
          >
            {msg.message}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}