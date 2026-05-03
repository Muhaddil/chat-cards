'use client';

import { useEffect, useRef } from 'react';
import type { GameNotification } from '@/lib/chatclash-game';

interface Props {
  notifications: GameNotification[];
  onRemove: (id: number) => void;
}

export default function Notifications({ notifications, onRemove }: Props) {
  const scheduledRef = useRef<Set<number>>(new Set());

  useEffect(() => {
    for (const n of notifications) {
      if (!scheduledRef.current.has(n.id)) {
        scheduledRef.current.add(n.id);
        setTimeout(() => {
          onRemove(n.id);
        }, n.duration);
      }
    }
  }, [notifications, onRemove]);

  return (
    <div className="cc-notifs">
      {notifications.map(n => (
        <div key={n.id} className={`cc-notif cc-notif-${n.type}`}>
          <span className="cc-notif-icon">{n.icon}</span>
          <span>{n.text}</span>
        </div>
      ))}
    </div>
  );
}
