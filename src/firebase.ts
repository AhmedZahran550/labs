import admin from 'firebase-admin';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore, Timestamp } from 'firebase-admin/firestore';
import { getRemoteConfig } from 'firebase-admin/remote-config';

const isProduction = process.env.NODE_ENV === 'production';
const isStaging = process.env.NODE_ENV === 'staging';
const isE2e = process.env.NODE_ENV === 'e2e';
const isTesting = process.env.NODE_ENV === 'testing';
const isDevelop = process.env.NODE_ENV === 'develop';
let app;
if (isProduction || isStaging || isE2e || isTesting || isDevelop) {
  console.log('loading production config');
  const firstbaseConfig = JSON.parse(process.env.FIREBASE_CONFIG);
  const private_key = firstbaseConfig.private_key.replace(/\\n/g, '\n');
  app = admin.initializeApp({
    credential: admin.credential.cert({ ...firstbaseConfig, private_key }),
  });
} else {
  console.log('loading firebase testing ');
  app = admin.initializeApp({
    projectId: process.env.FIREBASE_PROJECT_ID,
  });
}

const auth = getAuth(app);
const firestore = getFirestore(app);
const remoteConfig = getRemoteConfig(app);

export default admin;
export { auth, firestore, Timestamp, getAuth, remoteConfig };
