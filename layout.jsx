import { Geist, Geist_Mono } from "next/font/google"
import "./globals.css"

const geist = Geist({ subsets: ["latin"], variable: "--font-geist-sans" })
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono" })

export const metadata = {
  title: "LearnSpace — Courses, practice, and progress",
  description: "Discover free and premium courses, practice new skills, and follow your learning progress in LearnSpace."
}

export const viewport = {
  themeColor: "#f5f7f5",
  colorScheme: "light",
  userScalable: true,
}

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="bg-background">
      <body className={`${geist.variable} ${geistMono.variable} font-sans antialiased`}>{children}</body>
    </html>
  )
}
