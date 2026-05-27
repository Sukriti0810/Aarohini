const admin = require("firebase-admin");
const { db } = require("./firebase");

async function backfill() {
  const snap = await db.collection("users").get();
  const now = new Date();

  for (const doc of snap.docs) {
    const u = doc.data();

    await doc.ref.set({
      createdAt: u.createdAt || now,
      email: u.email || doc.id,
      emailVerified: u.emailVerified ?? false,
      provider: u.provider || "google",
      objectType: u.objectType || "user",
      status: u.status || "active",
      isActive: u.isActive ?? true,
      username: u.username || (u.firstName || doc.id.split("@")[0]),
      lastLogin: u.lastLogin || now,
      updatedAt: now
    }, { merge: true });
  }

  console.log("All users normalized");
}

backfill();