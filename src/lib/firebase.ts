import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  deleteUser,
  type User,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDoc,
  getDocFromServer,
  setDoc,
  updateDoc,
  addDoc,
  collection,
  getDocs,
  deleteDoc,
  query,
  where,
  limit,
  serverTimestamp,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

export const ADMIN_EMAIL = 'mestre77.2057@gmail.com';
export const ADMIN_EMAILS = [
  'mestre77.2057@gmail.com',
  'kawaicheirodevirus2026@gmail.com',
];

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
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Verifique a configuração do Firebase: cliente offline.');
    }
  }
}

void testConnection();

export function emailToDocId(email: string): string {
  return email
    .trim()
    .toLowerCase()
    .replace(/@/g, '_at_')
    .replace(/\./g, '_dot_')
    .replace(/\+/g, '_plus_');
}

export function isOwnerAdmin(user: User | null): boolean {
  if (!user || !user.emailVerified) return false;
  const email = (user.email || '').toLowerCase();
  return ADMIN_EMAILS.includes(email);
}

export function isUserAdmin(user: User | null): boolean {
  return isOwnerAdmin(user);
}

export async function checkIsAdminRemote(user: User | null): Promise<boolean> {
  if (!user || !user.emailVerified || !user.email) return false;
  if (isOwnerAdmin(user)) return true;
  try {
    const id = emailToDocId(user.email);
    if (!id || !/^[a-zA-Z0-9_-]+$/.test(id)) return false;
    const snap = await getDoc(doc(db, 'adminEmails', id));
    return snap.exists();
  } catch {
    return false;
  }
}

const inFlightProfileEnsures = new Map<string, Promise<void>>();

export function formatAuthError(error: unknown): string {
  const code =
    error && typeof error === 'object' && 'code' in error
      ? String((error as { code?: unknown }).code || '')
      : '';
  const msg = error instanceof Error ? error.message : String(error || '');

  if (
    code === 'auth/popup-closed-by-user' ||
    code === 'auth/cancelled-popup-request' ||
    msg.includes('popup-closed-by-user') ||
    msg.includes('cancelled-popup-request')
  ) {
    return 'Login cancelado antes de concluir. Clique novamente para escolher sua conta Google.';
  }
  if (code === 'auth/popup-blocked' || msg.includes('popup-blocked')) {
    return 'O navegador bloqueou a janela do Google. Permita pop-ups para este site e tente novamente.';
  }
  if (code === 'auth/unauthorized-domain' || msg.includes('unauthorized-domain')) {
    return 'Este endereço ainda não está liberado no Firebase Authentication. Adicione o domínio em Authentication → Settings → Authorized domains no Console do Firebase.';
  }
  if (
    code === 'auth/network-request-failed' ||
    msg.includes('network-request-failed')
  ) {
    return 'Sem conexão no momento para autenticar com o Google. Verifique sua internet e tente novamente.';
  }
  return 'Não foi possível concluir o login com o Google agora. Tente novamente.';
}

export async function signInWithGoogle(
  loginHint?: string,
  options?: { ensureProfileOnlyIfAdmin?: boolean },
): Promise<User> {
  const provider = new GoogleAuthProvider();
  const customParams: Record<string, string> = { prompt: 'select_account' };
  const normalizedHint = (loginHint || '').trim();
  if (normalizedHint) {
    customParams.login_hint = normalizedHint;
  }
  provider.setCustomParameters(customParams);
  const result = await signInWithPopup(auth, provider);
  await result.user.getIdToken();
  if (options?.ensureProfileOnlyIfAdmin) {
    const allowed = await checkIsAdminRemote(result.user);
    if (allowed) {
      await ensureUserProfile(result.user);
    }
  } else {
    await ensureUserProfile(result.user);
  }
  return result.user;
}

export async function signOutUser(): Promise<void> {
  await signOut(auth);
}

export async function ensureUserProfile(user: User): Promise<void> {
  if (!user.emailVerified) return;

  const existingPromise = inFlightProfileEnsures.get(user.uid);
  if (existingPromise) {
    return existingPromise;
  }

  const task = (async () => {
    const userPath = `users/${user.uid}`;
    const ref = doc(db, 'users', user.uid);
    try {
      await user.getIdToken();
      const existing = await getDoc(ref);
      if (!existing.exists()) {
        const safeName = (user.displayName || '').trim().slice(0, 120) || 'Cidadão';
        const safeEmail =
          (user.email || '').trim().slice(0, 200) || 'usuario@loritos.local';
        await setDoc(ref, {
          uid: user.uid,
          displayName: safeName,
          email: safeEmail,
          accountStatus: 'active',
          lgpdConsent: true,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    } catch (error) {
      // Se outra aba/evento acabou de criar o documento simultaneamente, confirma leitura antes de falhar
      try {
        const retrySnap = await getDoc(ref);
        if (retrySnap.exists()) {
          return;
        }
      } catch {
        // segue para o handler estruturado abaixo
      }
      handleFirestoreError(error, OperationType.WRITE, userPath);
    } finally {
      inFlightProfileEnsures.delete(user.uid);
    }
  })();

  inFlightProfileEnsures.set(user.uid, task);
  return task;
}

export function makeSafeId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `${prefix}_${Date.now()}_${rand}`.replace(/[^a-zA-Z0-9_-]/g, '');
}

export async function trackAnalyticsEvent(
  eventType:
    | 'verificador_concluido'
    | 'assistente_mensagem'
    | 'beneficio_visualizado'
    | 'checklist_atualizado'
    | 'negativa_analisada',
  targetSlug: string,
): Promise<void> {
  try {
    const id = makeSafeId('evt');
    await setDoc(doc(db, 'analyticsEvents', id), {
      eventType,
      targetSlug: (targetSlug || 'geral').slice(0, 80),
      createdAt: serverTimestamp(),
    });
  } catch {
    // Eventos anônimos não devem interromper a jornada do cidadão
  }
}

export async function deleteAllUserDataAndAccount(user: User): Promise<void> {
  const uid = user.uid;
  const subcollections = [
    'consultations',
    'checklists',
    'milestones',
    'chatSessions',
    'denialAnalyses',
  ];

  for (const sub of subcollections) {
    const path = `users/${uid}/${sub}`;
    try {
      const q = query(
        collection(db, 'users', uid, sub),
        where('userId', '==', uid),
        limit(100),
      );
      const snap = await getDocs(q);
      for (const item of snap.docs) {
        await deleteDoc(item.ref);
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  }

  try {
    await deleteDoc(doc(db, 'users', uid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `users/${uid}`);
  }

  try {
    await deleteUser(user);
  } catch {
    await signOut(auth);
  }
}

export { addDoc, collection, deleteDoc, doc, getDoc, getDocs, limit, query, serverTimestamp, setDoc, updateDoc, where };
