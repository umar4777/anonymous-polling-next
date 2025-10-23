// components/PollList.jsx
'use client';

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { db } from "../lib/firebase";
import { collection, onSnapshot } from "firebase/firestore";

export default function PollList() {
  const [isClient, setIsClient] = useState(false);
  const [polls, setPolls] = useState([]);
  const [localHistory, setLocalHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    setIsClient(true);
    
    const hist = JSON.parse(localStorage.getItem("pollHistory")) || [];
    setLocalHistory(hist);

    setLoading(true);
    const pollsRef = collection(db, "polls");
    
    const unsub = onSnapshot(pollsRef, snapshot => {
      const data = snapshot.docs.map(doc => ({ 
        id: doc.id, 
        ...doc.data() 
      }));
      
      if (hist.length === 0) {
        setPolls([]);
        setLoading(false);
        return;
      }
      
      const filtered = data.filter(p => hist.some(h => h.id === p.id));
      setPolls(filtered);
      setLoading(false);
    });

    return () => unsub();
  }, []);

  if (!isClient) {
    return (
      <div className="min-h-screen bg-gray-900 p-6 flex items-center justify-center">
        <div className="text-white text-xl">Loading...</div>
      </div>
    );
  }

  const clearHistory = () => {
    if (!confirm("Clear all poll history?")) return;
    
    localStorage.removeItem("pollHistory");
    setLocalHistory([]);
    setPolls([]);
    window.location.reload();
  };

  const handleBackHome = () => {
    router.push("/");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 p-6 flex items-center justify-center">
        <div className="text-white text-xl">Loading your polls...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 p-6 flex flex-col items-center">
      <div className="w-full max-w-6xl flex flex-col sm:flex-row justify-between items-center mb-6 gap-4">
        <h2 className="text-2xl sm:text-3xl font-bold text-center text-white">
          Your Poll History
        </h2>
        
        <div className="flex gap-3">
          <button 
            onClick={handleBackHome}
            className="bg-blue-600 px-4 py-2 rounded hover:bg-blue-700 transition text-white"
          >
            Back Home
          </button>
          <button 
            onClick={clearHistory} 
            className="bg-red-600 px-4 py-2 rounded hover:bg-red-700 transition text-white"
          >
            Clear History
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 w-full max-w-6xl">
        {polls.length > 0 ? polls.map(poll => {
          const totalVotes = poll.options?.reduce((acc, o) => acc + (o.votes || 0), 0) || 0;

          return (
            <div
              key={poll.id}
              onClick={() => router.push(`/poll/${poll.id}`)}
              className="bg-gray-800 rounded-lg p-4 cursor-pointer hover:scale-105 transform transition-all shadow-lg border-l-4 border-blue-500"
            >
              <h3 className="text-lg font-semibold mb-2 text-white line-clamp-2">
                {poll.question}
              </h3>
              
              <div className="flex justify-between items-center text-sm">
                <span className="text-gray-400">
                  {poll.options?.length || 0} options
                </span>
                <span className="text-blue-400 font-medium">
                  {totalVotes} votes
                </span>
              </div>

              <p className="text-gray-500 text-xs mt-2 font-mono">
                ID: {poll.id}
              </p>
            </div>
          );
        }) : (
          <div className="col-span-full text-center py-12">
            <div className="text-gray-400 text-lg mb-4">
              {localHistory.length === 0 
                ? "You haven't created any polls yet." 
                : "No active polls found in your history."
              }
            </div>
            {localHistory.length === 0 && (
              <button
                onClick={handleBackHome}
                className="bg-blue-600 px-6 py-3 rounded-lg hover:bg-blue-700 transition text-white font-semibold"
              >
                Create Your First Poll
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}