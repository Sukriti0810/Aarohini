const admin = require("firebase-admin");
const serviceAccount = require("./serviceAccountKey.json");

// ✅ Prevent duplicate initialization
if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
    storageBucket: "aarohinii.appspot.com",
  });
}

const db = admin.firestore();
db.settings({ ignoreUndefinedProperties: true });

const bucket = admin.storage().bucket();

module.exports = { db, bucket };