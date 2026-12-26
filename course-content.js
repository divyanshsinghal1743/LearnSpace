export const videoSourcesByCategory = {
  Development: {
    videoId: "zJSY8tbf_ys",
    videoTitle: "Frontend Web Development Bootcamp Course (JavaScript, HTML, CSS)",
    videoChannel: "freeCodeCamp.org",
  },
  "Data science": {
    videoId: "ZyhVh-qRZPA",
    videoTitle: "Python Pandas Tutorial: Getting Started with Data Analysis",
    videoChannel: "Corey Schafer",
  },
  Design: {
    videoId: "FTFaQWZBqQ8",
    videoTitle: "Figma UI Design Tutorial: Get Started in Just 24 Minutes!",
    videoChannel: "AJ&Smart",
  },
  Technology: {
    videoId: "2LaAJq1lB1Q",
    videoTitle: "Cloud Computing Full Course for Beginners",
    videoChannel: "Edureka!",
  },
  Business: {
    videoId: "9BwSVMnELpk",
    videoTitle: "Project Management Full Course for Beginners",
    videoChannel: "Simplilearn",
  },
  Database: {
    videoId: "HXV3zeQKqGY",
    videoTitle: "SQL Tutorial — Full Database Course for Beginners",
    videoChannel: "freeCodeCamp.org",
  },
}

export const practiceQuestionsByCategory = {
  Development: [
    { prompt: "Which language gives a web page its semantic structure?", options: ["CSS", "SQL", "HTML", "Bash"] },
    { prompt: "What is CSS mainly used to control?", options: ["Database records", "Page styling and layout", "Server passwords", "Network routing"] },
    { prompt: "Which browser feature helps adapt styles to screen width?", options: ["A database index", "A media query", "A console log", "A file extension"] },
    { prompt: "What does JavaScript add to a web page?", options: ["Markup semantics", "Image compression", "Interactive behavior", "DNS records"] },
    { prompt: "A responsive page should primarily…", options: ["Use one fixed width", "Adapt its layout to different screens", "Hide all navigation", "Require a desktop browser"] },
  ],
  "Data science": [
    { prompt: "In a tabular dataset, what does a row usually represent?", options: ["A chart legend", "One observation or record", "A Python package", "A file permission"] },
    { prompt: "What is a pandas DataFrame?", options: ["A plotting color", "A machine-learning score", "A labeled two-dimensional data structure", "A web server"] },
    { prompt: "Why visualize data during analysis?", options: ["To guarantee every result is correct", "To spot patterns and communicate findings", "To remove the need for cleaning", "To encrypt the dataset"] },
    { prompt: "What is a common goal of a machine-learning model?", options: ["Learn patterns from examples", "Replace all source data", "Format a spreadsheet", "Create database tables"] },
  ],
  Design: [
    { prompt: "What should user research help a designer understand?", options: ["Only the brand colors", "People’s needs and context", "The framework version", "The server region"] },
    { prompt: "What is a user persona used for?", options: ["Measuring page load time", "Summarizing a research-backed user archetype", "Choosing a database", "Writing production code"] },
    { prompt: "Why make a wireframe before a polished interface?", options: ["Finalize every color", "Replace user testing", "Generate analytics", "Explore structure before visual detail"] },
    { prompt: "What does a usability test evaluate?", options: ["The size of a code bundle", "How people complete tasks with a design", "A database backup", "The number of brand colors"] },
  ],
  Technology: [
    { prompt: "What does cloud computing provide over the internet?", options: ["Only local files", "A replacement for every application", "On-demand computing resources", "A physical classroom"] },
    { prompt: "Which cloud service is designed for storing objects such as files?", options: ["A load balancer", "Object storage", "A compiler", "A DNS query"] },
    { prompt: "What does a cloud region describe?", options: ["A user permission", "A geographic area with cloud infrastructure", "A billing password", "A programming language"] },
    { prompt: "What is a good first step for cloud security?", options: ["Share administrator credentials", "Disable monitoring", "Store secrets in public code", "Grant only the access each user needs"] },
  ],
  Business: [
    { prompt: "What does defining project scope clarify?", options: ["Every employee’s password", "The work and outcomes included", "The database engine", "The project’s font"] },
    { prompt: "What is a work breakdown structure for?", options: ["Choosing a cloud provider", "Breaking deliverables into manageable work", "Writing marketing copy", "Measuring screen size"] },
    { prompt: "Why identify project stakeholders?", options: ["Replace the project schedule", "Avoid sharing updates", "Understand who affects or is affected by the work", "Choose a color palette"] },
    { prompt: "What is a project milestone?", options: ["A recurring expense", "A user password", "A meaningful checkpoint or event", "A design component"] },
  ],
  Database: [
    { prompt: "What does a relational database organize data into?", options: ["Unstructured video frames", "CSS rules", "Related tables", "DNS zones"] },
    { prompt: "Which SQL command reads selected rows from a table?", options: ["STYLE", "SELECT", "PUSH", "RENDER"] },
    { prompt: "What is normalization intended to reduce?", options: ["The number of users", "Query permissions", "Duplicate data and update anomalies", "Network latency"] },
    { prompt: "What does a database transaction help ensure?", options: ["A group of changes succeeds or fails together", "Every query is public", "Tables use the same name", "Indexes are always removed"] },
  ],
}
