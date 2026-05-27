const admin = require("firebase-admin");
const serviceAccount = require("./serviceAccountKey.json");

// ✅ Initialize ONLY ONCE
if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
    storageBucket: "aarohinii.appspot.com",
  });
}

const db = admin.firestore();

// ✅ Ignore undefined values (important)
db.settings({ ignoreUndefinedProperties: true });

const bucket = admin.storage().bucket();

module.exports = { admin, db, bucket };