
import { betterAuth } from "better-auth"
import { hashPassword } from "better-auth/crypto"
import { mongodbAdapter } from "@better-auth/mongo-adapter"
import { MongoClient } from "mongodb"

const env = process.env
if (!env.ADMIN_PASSWORD || !env.STUDENT_PASSWORD) throw new Error("Set ADMIN_PASSWORD and STUDENT_PASSWORD (10+ characters) in .env")
const client = new MongoClient(env.MONGODB_URI)
await client.connect()
const db = client.db()
const auth = betterAuth({
  database: mongodbAdapter(db, { client }),
  secret: env.BETTER_AUTH_SECRET,
  baseURL: env.BETTER_AUTH_URL || "http://localhost:3000",
  emailAndPassword: { enabled: true, minPasswordLength: 10 },
})

const accounts = [
  ["Devansh Admin", env.ADMIN_EMAIL || "devanshgarg112@gmail.com", env.ADMIN_PASSWORD],
  ["Devansh Garg", env.STUDENT_EMAIL || "devanshgarg@gmail.com", env.STUDENT_PASSWORD],
]

for (const [name, email, password] of accounts) {
  const user = await db.collection("user").findOne({ email: email.toLowerCase() })
  if (!user) {
    await auth.api.signUpEmail({ body: { name, email, password } })
    console.log("Created", email)
  } else if (!process.argv.includes("--reset")) {
    console.log("Already exists, password unchanged:", email)
  } else {
    const result = await db.collection("account").updateOne(
      { userId: { $in: [user._id, String(user._id)] }, providerId: "credential" },
      { $set: { password: await hashPassword(password), updatedAt: new Date() } },
    )
    console.log(result.matchedCount ? "Password reset for" : "No password login found for", email)
  }
}
await client.close()
