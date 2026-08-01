import { initializeApp } from 'firebase/app';
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth';
import { getFirestore, doc, setDoc } from 'firebase/firestore';
import firebaseConfig from './firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

async function createAdmin() {
  const email = 'kevsadeora@gmail.com';
  const password = 'Karmveer@02';
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    await setDoc(doc(db, 'users', userCredential.user.uid), {
      name: 'Admin',
      email: email,
      role: 'administration',
      createdAt: Date.now()
    });
    console.log('Admin user created successfully.');
  } catch (err: any) {
    if (err.code === 'auth/email-already-in-use') {
       const userCredential = await signInWithEmailAndPassword(auth, email, password);
       await setDoc(doc(db, 'users', userCredential.user.uid), {
         name: 'Admin',
         email: email,
         role: 'administration',
         createdAt: Date.now()
       }, { merge: true });
       console.log('Admin user updated successfully.');
    } else {
       console.error('Error creating admin user:', err);
    }
  }
  process.exit(0);
}

createAdmin();
