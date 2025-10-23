// components/Navbar.jsx
'use client';

import React from "react";
import Link from "next/link";

export default function Navbar() {
  return (
    <nav className="bg-black p-4 font-bold shadow-md flex  items-center">
    <img src="last.svg" className="gray h-9" alt="" />
      <Link href="/" className="text-xl text-white hover:text-gray-300 transition">
        Anonymous Polling & Q&A
      </Link>
      
     
    </nav>
  );
}