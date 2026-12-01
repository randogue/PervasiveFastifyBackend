import {getDatabase} from 'firebase-admin/database'; //use getDatabase to get the db, set to write data, get to read once, onValue to gain live data read
import {
  initializeApp,
  applicationDefault
} from 'firebase-admin/app';
import {getAuth} from 'firebase-admin/auth';





//connect to firebase
const firebaseConfig = {
    credential: applicationDefault(),
    apiKey: "AIzaSyDzoDxsF6vqrlffcxczmPoN0BtLsDSAf1I",
    authDomain: "sentry-d-entry.firebaseapp.com",
    databaseURL: "https://sentry-d-entry-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "sentry-d-entry",
    storageBucket: "sentry-d-entry.firebasestorage.app",
    messagingSenderId: "133025887986",
    appId: "1:133025887986:web:385385accf980f7d24426b",
    measurementId: "G-LEW4KDEM2W"
};
initializeApp(
  firebaseConfig
);

//create firebase realtime db object
export const db = getDatabase();

//create adminAuth object
export const adminAuth = getAuth();

export const conf = firebaseConfig;



















































