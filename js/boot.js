import {initializeApp} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import {getAuth,signInWithEmailAndPassword as si,createUserWithEmailAndPassword as su,sendPasswordResetEmail as fp,onAuthStateChanged,signOut} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import {initializeFirestore,persistentLocalCache,persistentMultipleTabManager,doc,setDoc as fsSetDoc,getDoc as fsGetDoc,getDocs as fsGetDocs,getDocFromCache,getDocsFromCache,deleteDoc,collection,query,orderBy,where,limit} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

window.__FB = {
  initializeApp, getAuth, si, su, fp, onAuthStateChanged, signOut,
  initializeFirestore, persistentLocalCache, persistentMultipleTabManager,
  doc, fsSetDoc, fsGetDoc, fsGetDocs, getDocFromCache, getDocsFromCache,
  deleteDoc, collection, query, orderBy, where, limit
};

const APP_V = '179';
const MODULES = [
  'js/core.js',
  'js/files-notes.js',
  'js/ai-engine.js',
  'js/math-studio.js',
  'js/tutor-study.js',
  'js/sci-calc.js',
  'js/quiz-practice.js',
  'js/moeys-fx.js',
  'js/study-music.js'
];

// Dynamically inserted <script> elements with async=false download in parallel
// and execute in strict insertion order across all browsers.
let loaded = 0;
let failed = false;

function showBootError() {
  if (failed) return;
  failed = true;
  const el = document.getElementById('amsg');
  if (el) {
    el.textContent = '⚠ មិនអាចផ្ទុកឯកសារកម្មវិធីបានទេ — សូមផ្ទុកទំព័រឡើងវិញ (Reload)។';
    el.classList.remove('hide');
  }
}

for (const src of MODULES) {
  const s = document.createElement('script');
  s.src = `${src}?v=${APP_V}`;
  s.async = false;
  s.onload = () => {
    loaded++;
    if (loaded === MODULES.length && typeof window.__startNGSApp === 'function') {
      window.__startNGSApp();
    }
  };
  s.onerror = showBootError;
  document.body.appendChild(s);
}
