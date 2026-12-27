import { useState } from 'react';
import './Avatar.css';

export function Avatar({ name, src }: { name: string; src: string | null }) {
  const [failed, setFailed] = useState<string>();
  return (
    <div className="avatar">
      {src && failed !== src ? (
        <img src={src} referrerPolicy="no-referrer" alt="" onError={() => setFailed(src)} />
      ) : (
        Array.from(name)[0]
      )}
    </div>
  );
}
