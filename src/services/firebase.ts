import { initializeApp } from 'firebase/app';
import {
  GoogleAuthProvider,
  User,
  getAuth,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDocFromServer,
  getFirestore,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import { AppPreferences, BirthProfile } from '../types/vedic';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null,
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((p) => ({
          providerId: p.providerId,
          email: p.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

export async function signInWithGoogle(): Promise<User> {
  const res = await signInWithPopup(auth, googleProvider);
  return res.user;
}

export async function signOutUser(): Promise<void> {
  await signOut(auth);
}

function sanitizeId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 120);
  return cleaned || `kundali-${Date.now()}`;
}

function isoFromTimestamp(val: unknown): string {
  if (val instanceof Timestamp) return val.toDate().toISOString();
  if (typeof val === 'string') return val;
  return new Date().toISOString();
}

export function subscribeUserKundalis(
  userId: string,
  onData: (profiles: BirthProfile[]) => void,
  onError?: (err: unknown) => void,
): () => void {
  const colPath = `users/${userId}/kundalis`;
  const q = query(
    collection(db, colPath),
    where('ownerId', '==', userId),
    limit(100),
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const list: BirthProfile[] = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: String(data.id || d.id),
          name: String(data.name || 'Saved Kundali'),
          birthDate: String(data.birthDate || '2000-01-01'),
          birthTime: String(data.birthTime || '12:00'),
          isTimeUnknown: Boolean(data.isTimeUnknown),
          placeName: String(data.placeName || ''),
          latitude: Number(data.latitude) || 0,
          longitude: Number(data.longitude) || 0,
          timezoneId: String(data.timezoneId || 'UTC'),
          utcOffsetMinutes: Number(data.utcOffsetMinutes) || 0,
          nodeMode: data.nodeMode === 'true' ? 'true' : 'mean',
          notes: typeof data.notes === 'string' && data.notes ? data.notes : undefined,
          createdAt: isoFromTimestamp(data.createdAt),
          updatedAt: isoFromTimestamp(data.updatedAt),
        };
      });
      list.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
      onData(list);
    },
    (error) => {
      if (onError) onError(error);
      try {
        handleFirestoreError(error, OperationType.LIST, colPath);
      } catch {
        // Error already logged in structured JSON format
      }
    },
  );
}

export async function upsertCloudKundali(
  userId: string,
  profile: BirthProfile,
  isNew: boolean,
): Promise<void> {
  const safeId = sanitizeId(profile.id);
  const path = `users/${userId}/kundalis/${safeId}`;
  const ref = doc(db, `users/${userId}/kundalis`, safeId);

  const clampedName = profile.name.trim().slice(0, 120) || 'Untitled Kundali';
  const clampedPlace = profile.placeName.trim().slice(0, 160);
  const clampedTz = profile.timezoneId.trim().slice(0, 64) || 'UTC';
  const clampedLat = Math.max(-90, Math.min(90, Number(profile.latitude) || 0));
  const clampedLon = Math.max(-180, Math.min(180, Number(profile.longitude) || 0));
  const clampedOffset = Math.max(-840, Math.min(840, Number(profile.utcOffsetMinutes) || 0));
  const safeDate = /^\d{4}-\d{2}-\d{2}$/.test(profile.birthDate) ? profile.birthDate : '2000-01-01';
  const safeTime = /^\d{2}:\d{2}$/.test(profile.birthTime) ? profile.birthTime : '12:00';

  const baseFields: Record<string, unknown> = {
    name: clampedName,
    birthDate: safeDate,
    birthTime: safeTime,
    isTimeUnknown: Boolean(profile.isTimeUnknown),
    placeName: clampedPlace,
    latitude: clampedLat,
    longitude: clampedLon,
    timezoneId: clampedTz,
    utcOffsetMinutes: clampedOffset,
    nodeMode: profile.nodeMode === 'true' ? 'true' : 'mean',
    updatedAt: serverTimestamp(),
  };
  if (profile.notes && profile.notes.trim()) {
    baseFields.notes = profile.notes.trim().slice(0, 500);
  }

  try {
    if (isNew) {
      await setDoc(ref, {
        id: safeId,
        ownerId: userId,
        ...baseFields,
        createdAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, baseFields);
    }
  } catch (error) {
    // If update failed because doc doesn't exist in cloud yet, create it cleanly
    if (!isNew && error instanceof Error && /no document to update|not-found/i.test(error.message)) {
      try {
        await setDoc(ref, {
          id: safeId,
          ownerId: userId,
          ...baseFields,
          createdAt: serverTimestamp(),
        });
        return;
      } catch (createErr) {
        handleFirestoreError(createErr, OperationType.CREATE, path);
      }
    }
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function deleteCloudKundali(userId: string, kundaliId: string): Promise<void> {
  const safeId = sanitizeId(kundaliId);
  const path = `users/${userId}/kundalis/${safeId}`;
  try {
    await deleteDoc(doc(db, `users/${userId}/kundalis`, safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveCloudPreferences(
  userId: string,
  prefs: AppPreferences,
): Promise<void> {
  const path = `users/${userId}`;
  const ref = doc(db, 'users', userId);
  const payload = {
    ownerId: userId,
    theme: prefs.theme === 'light' ? 'light' : 'dark',
    chartStyle: prefs.chartStyle === 'south' ? 'south' : 'north',
    defaultNodeMode: prefs.defaultNodeMode === 'true' ? 'true' : 'mean',
    show3DLabels: Boolean(prefs.show3DLabels),
    showOrbitRings: Boolean(prefs.showOrbitRings),
    autoRotate: Boolean(prefs.autoRotate),
    updatedAt: serverTimestamp(),
  };
  try {
    await setDoc(ref, payload, { merge: false });
  } catch (error) {
    // Fallback to updateDoc if doc exists with immutable rules
    try {
      await updateDoc(ref, {
        theme: payload.theme,
        chartStyle: payload.chartStyle,
        defaultNodeMode: payload.defaultNodeMode,
        show3DLabels: payload.show3DLabels,
        showOrbitRings: payload.showOrbitRings,
        autoRotate: payload.autoRotate,
        updatedAt: serverTimestamp(),
      });
    } catch (innerErr) {
      handleFirestoreError(innerErr, OperationType.WRITE, path);
    }
  }
}
