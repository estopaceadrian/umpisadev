import { useEffect, useState } from 'react';

export function useAuthGate() {
  const [ready, setReady] = useState(false);
  const [authed, setAuthed] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('token');
    setAuthed(!!token);
    setReady(true);
  }, []);

  return { ready, authed };
}
