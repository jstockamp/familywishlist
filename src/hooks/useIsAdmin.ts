import { useEffect, useState } from 'react';
import { fetchAuthSession } from 'aws-amplify/auth';
import { useAuthenticator } from '@aws-amplify/ui-react';

export const ADMIN_GROUP = 'ADMINS';

/** True when the signed-in user is in the Cognito ADMINS group. */
export function useIsAdmin(): boolean {
  const { authStatus } = useAuthenticator((ctx) => [ctx.authStatus]);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    if (authStatus !== 'authenticated') {
      setIsAdmin(false);
      return;
    }
    let cancelled = false;
    fetchAuthSession()
      .then((session) => {
        const groups = session.tokens?.accessToken.payload['cognito:groups'];
        if (!cancelled) setIsAdmin(Array.isArray(groups) && groups.includes(ADMIN_GROUP));
      })
      .catch(() => { if (!cancelled) setIsAdmin(false); });
    return () => { cancelled = true; };
  }, [authStatus]);

  return isAdmin;
}
