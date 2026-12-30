// Configuración web pública. Los permisos se verifican en Firestore.
import { initializeApp } from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js';
import { getAuth, signInAnonymously, signInWithPopup, GoogleAuthProvider, signOut } from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js';
import { getFirestore, collection, doc, getDocs, query, orderBy, limit, writeBatch, serverTimestamp, deleteDoc, setDoc, runTransaction } from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore-lite.js';

const app = initializeApp({
  projectId: 'blog-leli-comentarios',
  authDomain: 'blog-leli-comentarios.firebaseapp.com',
  apiKey: 'AIzaSyCBvhzJDNg2vpWL86TZbokWZsJ0qN2YzZ4',
  appId: '1:698563594147:web:a0ec248fa583525756fc16'
}, 'foro');
const db = getFirestore(app);
const auth = getAuth(app);
const messages = slug => collection(db, 'articles', slug, 'comments');
const waiting = collection(db, 'pending');
export const logout = () => signOut(auth);
export function login() {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  return signInWithPopup(auth, provider);
}

export async function isAuthor() {
  await auth.authStateReady();
  if (!auth.currentUser || auth.currentUser.isAnonymous) return false;
  // Solo la cuenta autorizada por las reglas puede abrir la bandeja.
  try {
    await getDocs(query(waiting, limit(1)));
    return true;
  } catch (error) {
    if (error.code !== 'permission-denied') throw error;
    await logout();
    return false;
  }
}

export async function list(slug) {
  const source = slug ? messages(slug) : waiting;
  const result = await getDocs(query(source, orderBy('created', slug ? 'asc' : 'desc')));
  return result.docs.map(item => ({ ...item.data(), id: item.id }));
}

export async function send(data, author) {
  const message = { ...data, created: serverTimestamp() };
  if (author) {
    return setDoc(doc(messages(data.slug)), { ...message, author: true, name: 'Leli Liliana Díaz Izquierdo' });
  }
  const user = auth.currentUser || (await signInAnonymously(auth)).user;
  const ref = doc(waiting);
  const batch = writeBatch(db);
  batch.set(doc(db, 'limits', user.uid), { time: serverTimestamp(), id: ref.id });
  batch.set(ref, message);
  await batch.commit();
}

export async function approve(item) {
  const ref = doc(waiting, item.id);
  await runTransaction(db, async transaction => {
    const fresh = await transaction.get(ref);
    if (!fresh.exists()) throw new Error('Revisa la bandeja');
    const data = fresh.data();
    transaction.set(doc(messages(data.slug), item.id), { ...data, author: false });
    transaction.delete(ref);
  });
}

export function remove(item, published) {
  return deleteDoc(doc(published ? messages(item.slug) : waiting, item.id));
}
export const onLogout = callback => auth.onAuthStateChanged(user => { if (!user) callback(); });
