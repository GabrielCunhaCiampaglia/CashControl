import { useState, useEffect } from 'react';
import {
  signInAnonymously,
  onAuthStateChanged,
  signInWithCustomToken,
} from 'firebase/auth';
import { auth } from '../services/firebase';

export function useAuth() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [userKey, setUserKey] = useState(
    localStorage.getItem('fluxoreal_key') || ''
  );
  const [isAuthorized, setIsAuthorized] = useState(false);

  useEffect(() => {
    const initAuth = async () => {
      try {
        if (
          typeof __initial_auth_token !== 'undefined' &&
          __initial_auth_token
        ) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (e) {
        console.error('Auth error:', e);
      }
    };
    initAuth();

    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
      if (u && userKey) setIsAuthorized(true);
    });

    return () => unsubscribe();
  }, [userKey]);

  const setKey = (key) => {
    localStorage.setItem('fluxoreal_key', key);
    setUserKey(key);
  };

  const logout = () => {
    localStorage.removeItem('fluxoreal_key');
    setIsAuthorized(false);
    setUserKey('');
  };

  return { user, loading, userKey, isAuthorized, setKey, logout };
}
