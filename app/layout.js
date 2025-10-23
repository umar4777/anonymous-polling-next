// app/layout.js
import Link from 'next/link'
import './globals.css'
import { time } from 'framer-motion'

export const metadata = {
  title: 'Anonymous Polling App',
  description: 'Create and share anonymous polls & Q&A',
   icons: {
    icon: "last.svg", 
  },
};


export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-gray-900 text-white" suppressHydrationWarning>
        {children}
      </body>
    </html>
  )
}