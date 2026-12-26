import { videoSourcesByCategory } from "./course-content"

export const seedCourses = [
  { id: 1, title: "Introduction to Web Development", instructor: "Prof. Aisha Khan", category: "Development", level: "Beginner", lessons: ["How the web works", "HTML: page structure", "CSS: visual foundations", "Your first responsive page", "JavaScript essentials"], progress: 60, duration: "5h 20m", color: "art-blue", tag: "Popular", description: "Build a strong foundation in the technologies behind every modern website. Practice with short lessons and a guided mini project.", ...videoSourcesByCategory.Development },
  { id: 2, title: "Data Science with Python", instructor: "Dr. Rohan Mehta", category: "Data science", level: "Intermediate", lessons: ["Working with datasets", "Pandas in practice", "Visualizing patterns", "Intro to machine learning"], progress: 25, duration: "7h 10m", color: "art-teal", tag: "New", description: "Explore practical data analysis workflows, learn to find patterns, and communicate useful insights with Python.", ...videoSourcesByCategory["Data science"] },
  { id: 3, title: "UI/UX Design Fundamentals", instructor: "Maya Chen", category: "Design", level: "Beginner", lessons: ["Design thinking", "Research and personas", "Wireframing", "Prototyping and testing"], progress: 0, duration: "4h 45m", color: "art-lilac", tag: "Recommended", description: "Learn user-centered design from discovery through interactive prototype, with practical studio exercises.", ...videoSourcesByCategory.Design },
  { id: 4, title: "Database Systems", instructor: "Prof. Arjun Rao", category: "Development", level: "Intermediate", lessons: ["Relational model", "SQL queries", "Normalization", "Transactions and indexes"], progress: 0, duration: "6h 00m", color: "art-gold", tag: "Core", description: "Understand relational databases, write useful SQL, and learn the principles that keep application data reliable.", videoId: "HXV3zeQKqGY", videoTitle: "SQL Tutorial — Full Database Course for Beginners", videoChannel: "freeCodeCamp.org" },
  { id: 5, title: "Cloud Computing Essentials", instructor: "Nina Patel", category: "Technology", level: "Beginner", lessons: ["Cloud concepts", "Compute and storage", "Networking basics", "Security foundations"], progress: 0, duration: "3h 30m", color: "art-rose", tag: "New", description: "Get oriented in cloud infrastructure and the building blocks used to deploy modern applications.", ...videoSourcesByCategory.Technology },
  { id: 6, title: "Project Management Basics", instructor: "Daniel Brooks", category: "Business", level: "Beginner", lessons: ["Planning a project", "Breaking down work", "Communication", "Retrospectives"], progress: 0, duration: "2h 50m", color: "art-blue", tag: "Practical", price: 0, description: "Turn a project idea into manageable work, communicate progress, and learn from each milestone.", ...videoSourcesByCategory.Business },
  { id: 7, title: "Accessible Web Interfaces", instructor: "Jordan Ellis", category: "Development", level: "Intermediate", lessons: ["Semantic HTML", "Keyboard navigation", "Color and contrast", "Accessible forms", "Testing with assistive technology"], progress: 0, duration: "4h 10m", color: "art-teal", tag: "Inclusive", price: 0, description: "Build inclusive interfaces with practical accessibility patterns, keyboard testing, and semantic structure.", ...videoSourcesByCategory.Development },
  { id: 8, title: "Practical Data Analytics", instructor: "Dr. Rohan Mehta", category: "Data science", level: "Intermediate", lessons: ["Ask better questions", "Clean a dataset", "Explore with pandas", "Tell a data story"], progress: 0, duration: "5h 40m", color: "art-gold", tag: "Career skill", price: 499, description: "Turn messy datasets into clear findings through a guided analysis and data storytelling project.", ...videoSourcesByCategory["Data science"] },
  { id: 9, title: "Product Design Studio", instructor: "Maya Chen", category: "Design", level: "Intermediate", lessons: ["Define the opportunity", "Map user journeys", "Prototype a solution", "Run a usability test"], progress: 0, duration: "6h 15m", color: "art-lilac", tag: "Studio", price: 399, description: "Practice the end-to-end product design process in a focused, project-based studio.", ...videoSourcesByCategory.Design },
  { id: 10, title: "Cybersecurity Foundations", instructor: "Nina Patel", category: "Technology", level: "Beginner", lessons: ["Threats and risk", "Identity and access", "Secure networks", "Incident response"], progress: 0, duration: "4h 30m", color: "art-rose", tag: "Popular", price: 0, description: "Learn practical security fundamentals, safer account habits, and the basics of incident response.", ...videoSourcesByCategory.Technology },
  { id: 11, title: "Productivity with Python", instructor: "Prof. Aisha Khan", category: "Development", level: "Beginner", lessons: ["Python setup", "Work with files", "Automate a task", "Build a useful script"], progress: 0, duration: "3h 45m", color: "art-blue", tag: "Hands-on", price: 299, description: "Write small Python scripts that automate repetitive tasks and make everyday work more efficient.", ...videoSourcesByCategory.Development },
  { id: 12, title: "Entrepreneurship Essentials", instructor: "Daniel Brooks", category: "Business", level: "Beginner", lessons: ["Validate a problem", "Understand customers", "Shape a business model", "Pitch your idea"], progress: 0, duration: "3h 20m", color: "art-gold", tag: "New", price: 0, description: "Explore customer discovery, business models, and a clear first pitch for a new idea.", ...videoSourcesByCategory.Business },
]

export const catalogPricesInr = { 8: 499, 9: 399, 11: 299 }

export const initialTasks = [
  { id: 1, title: "Finish HTML & CSS lesson", course: "Introduction to Web Development", due: "Today", done: false },
  { id: 2, title: "Review Python notebook", course: "Data Science with Python", due: "Tomorrow", done: false },
  { id: 3, title: "Submit design reflection", course: "UI/UX Design Fundamentals", due: "Friday", done: false },
]

export const defaultWorkspace = {
  courses: seedCourses,
  enrolled: [1, 2],
  savedCourses: [],
  completedLessons: {},
  notes: {},
  tasks: initialTasks,
  attendance: [],
  studySessions: [],
  flashcards: [],
}
