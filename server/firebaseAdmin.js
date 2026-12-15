import dotenv from "dotenv";

import {
    initializeApp,
    getApps,
    getApp,
    cert
} from "firebase-admin/app";

import { getFirestore } from "firebase-admin/firestore";

// Carregar as variáveis locais sem sobrescrever
// as variáveis fornecidas pela Vercel.
dotenv.config({
    path: ".env.local",
    override: false
});

const projectId = process.env.FIREBASE_PROJECT_ID;
const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
const privateKey = process.env.FIREBASE_PRIVATE_KEY
    ?.replace(/\\n/g, "\n");

console.log("Firebase configuration:", {
    projectId: Boolean(projectId),
    clientEmail: Boolean(clientEmail),
    privateKey: Boolean(privateKey)
});

const app = getApps().length === 0
    ? initializeApp({
        credential: cert({
            projectId,
            clientEmail,
            privateKey
        })
    })
    : getApp();

export const db = getFirestore(app);