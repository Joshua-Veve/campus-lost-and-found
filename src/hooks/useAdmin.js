import { doc, getDoc } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { db } from '../firebase';
import { useAuth } from './useAuth';

export function useAdmin() {
  const { user, isVerified } = useAuth();
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminLoading, setAdminLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function checkAdmin() {
      if (!user?.uid || !isVerified) {
        if (active) {
          setIsAdmin(false);
          setAdminLoading(false);
        }
        return;
      }

      setAdminLoading(true);
      try {
        // Users may only read their own admins/{uid} document per firestore.rules
        const snap = await getDoc(doc(db, 'admins', user.uid));
        if (active) {
          setIsAdmin(snap.exists());
          setAdminLoading(false);
        }
      } catch {
        if (active) {
          setIsAdmin(false);
          setAdminLoading(false);
        }
      }
    }

    checkAdmin();
    return () => {
      active = false;
    };
  }, [user?.uid, isVerified]);

  return { isAdmin, adminLoading };
}
