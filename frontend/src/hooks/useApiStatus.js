import { useState, useEffect, useCallback } from 'react';
import { checkBackendHealth } from '../services/api';

/**
 * Hook to check backend API connectivity.
 * Returns { status: 'checking' | 'connected' | 'disconnected', error, recheck }.
 */
export function useApiStatus() {
  const [status, setStatus] = useState('checking');
  const [error, setError] = useState(null);

  const recheck = useCallback(async () => {
    setStatus('checking');
    setError(null);
    const result = await checkBackendHealth();
    if (result.ok) {
      setStatus('connected');
    } else {
      setStatus('disconnected');
      setError(result.error);
    }
  }, []);

  useEffect(() => {
    let mounted = true;

    checkBackendHealth().then((result) => {
      if (!mounted) return;
      if (result.ok) {
        setStatus('connected');
      } else {
        setStatus('disconnected');
        setError(result.error);
      }
    });

    return () => {
      mounted = false;
    };
  }, []);

  return { status, error, recheck };
}
