
import { MongoClient, ObjectId } from "mongodb"
const client = new MongoClient(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 15000 })
const names = "Aarav Sharma,Ananya Verma,Rohit Kumar,Priya Singh,Kunal Gupta,Sneha Agarwal,Aditya Mishra,Ishita Jain,Vikas Yadav,Neha Chauhan,Arjun Malhotra,Pooja Rani,Mohit Tyagi,Riya Kapoor,Saurabh Pandey,Kavya Nair,Harshit Bansal,Simran Kaur,Ayush Tiwari,Tanya Saxena,Nikhil Rawat,Shruti Iyer,Abhishek Rana,Muskan Ali,Yash Goel,Divya Joshi,Faizan Khan,Meghna Das,Sahil Arora,Anjali Dubey,Rahul Nagar,Swati Bhatt,Karan Sethi,Nandini Rao,Imran Siddiqui,Palak Mehta".split(",")
const posts = [
  ["question", 0, "Introduction to Web Development", "When should I use flexbox and when grid?"],
  ["question", 3, "Data Science with Python", "How do you handle missing values in pandas?"],
  ["review", 6, "Introduction to Web Development", "Short lessons and easy to follow.", 5],
  ["review", 9, "Data Science with Python", "Good examples. I wanted more practice tasks.", 4],
]
const DAY = 86400000
const emailOf = (name) => `${name.toLowerCase().replace(" ", ".")}@sample.learnspace.test`
const upsert = (filter, value) => ({ updateOne: { filter, update: { $setOnInsert: value }, upsert: true } })

try {
  console.log("Connecting to the database...")
  await client.connect()
  const db = client.db()

  console.log("Adding sample students...")
  await db.collection("user").bulkWrite(names.map((name) => upsert({ email: emailOf(name) },
    { _id: new ObjectId(), name, emailVerified: false, createdAt: new Date(), updatedAt: new Date() })))
  const users = await db.collection("user").find({ email: { $in: names.map(emailOf) } }).toArray()
  const ids = new Map(users.map((user) => [user.email, String(user._id)]))

  const spaces = []
  const attendance = []
  names.forEach((name, i) => {
    const id = ids.get(emailOf(name))
    const enrolled = [...new Set([1 + (i % 12), 1 + ((i * 5 + 2) % 12), 1 + ((i * 7) % 3)])]
    const completedLessons = Object.fromEntries(enrolled.map((c, k) => [c, [...Array((i + k * 2) % 5).keys()]]))
    const studySessions = [...Array(2 + (i % 6))].map((_, k) => ({
      id: `s${i}-${k}`, courseId: enrolled[0], seconds: 900 + ((i * 13 + k * 7) % 10) * 300,
      completedAt: new Date(Date.now() - k * DAY).toISOString(),
    }))
    spaces.push(upsert({ _id: id }, { enrolled, completedLessons, studySessions, sample: true }))
    for (let d = 0; d < 14; d++) {
      const date = new Date(Date.now() - d * DAY).toISOString().slice(0, 10)
      attendance.push(upsert({ _id: `${date}:${id}` }, { date, userId: id, present: (i * 3 + d * 5) % 11 > 1, markedBy: "sample" }))
    }
  })

  console.log("Adding progress, attendance and community posts...")
  await db.collection("learnspace_workspaces").bulkWrite(spaces)
  await db.collection("learnspace_attendance").bulkWrite(attendance)
  await db.collection("learnspace_posts").bulkWrite(posts.map(([kind, i, course, text, rating], n) => upsert({ _id: `sample-${n}` },
    { kind, course, text, rating: rating || null, author: names[i], userId: "sample", likes: [], replies: [], createdAt: new Date(Date.now() - n * 3600000) })))
  console.log(`Done. ${names.length} sample students are ready.`)
} catch (error) {
  console.error("Seeding failed:", error.message)
  process.exitCode = 1
} finally {
  await client.close()
}
