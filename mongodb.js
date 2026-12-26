import { MongoClient } from "mongodb"

const uri = process.env.MONGODB_URI

if (!uri) {
  throw new Error("MongoDB Atlas is not configured. Set the MONGODB_URI environment variable.")
}

const globalForMongo = globalThis

export const mongoClient = globalForMongo.mongoClient || new MongoClient(uri, {
  serverSelectionTimeoutMS: 10000,
})

globalForMongo.mongoClient = mongoClient

const clientPromise = globalForMongo.mongoClientPromise || mongoClient.connect()
globalForMongo.mongoClientPromise = clientPromise

// Indexes for the queries that run on most page loads. Creating an existing index does nothing.
if (!globalForMongo.indexesRequested) {
  globalForMongo.indexesRequested = true
  clientPromise.then((client) => Promise.all([
    client.db().collection("learnspace_attendance").createIndex({ userId: 1, date: 1 }),
    client.db().collection("learnspace_attendance").createIndex({ date: 1 }),
    client.db().collection("learnspace_announcements").createIndex({ createdAt: -1 }),
    client.db().collection("learnspace_posts").createIndex({ createdAt: -1 }),
  ])).catch((error) => console.error("Index setup failed:", error.message))
}

export default clientPromise
