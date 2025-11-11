import { useEffect, useState } from 'react';

import { apiFetch } from '../api/client';

type PingResponse = {
  status: string;
};

export function PingStatus() {
  const [data, setData] = useState<PingResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    let isMounted = true;

    apiFetch<PingResponse>('/ping')
      .then((response) => {
        if (!isMounted) return;
        setData(response);
        setError(null);
      })
      .catch((err) => {
        if (!isMounted) return;
        setError(err.message ?? 'Unable to reach backend');
      })
      .finally(() => {
        if (!isMounted) return;
        setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  if (isLoading) {
    return <p className="ping-status">Checking backend status…</p>;
  }

  if (error) {
    return (
      <p className="ping-status ping-status--error">
        Backend connection failed: <span>{error}</span>
      </p>
    );
  }

  return (
    <p className="ping-status ping-status--success">
      Backend is reachable! Status: <span>{data?.status}</span>
    </p>
  );
}
