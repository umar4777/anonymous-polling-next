// components/PollResult.jsx
'use client';

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { db } from "../lib/firebase";
import { doc, onSnapshot } from "firebase/firestore";

export default function PollResult() {
  const [isClient, setIsClient] = useState(false);
  const { pollId } = useParams();
  const [poll, setPoll] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const router = useRouter();

  useEffect(() => {
    setIsClient(true);
    
    if (!pollId) {
      setError("Poll ID is missing");
      setLoading(false);
      return;
    }

    const pollRef = doc(db, "polls", pollId);
    
    const unsubscribe = onSnapshot(
      pollRef,
      (docSnap) => {
        if (docSnap.exists()) {
          const data = docSnap.data();
          setPoll(data);
          setError(null);
        } else {
          setError("Poll not found");
          setPoll(null);
        }
        setLoading(false);
      },
      (err) => {
        console.error("Firebase error:", err);
        setError("Failed to load poll results");
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [pollId]);

  if (!isClient) {
    return (
      <div className="min-h-screen bg-gray-900 p-6 flex items-center justify-center">
        <div className="text-white text-xl">Loading...</div>
      </div>
    );
  }

  const handleBackToPoll = () => {
    router.push(`/poll/${pollId}`);
  };

  const handleBackHome = () => {
    router.push("/");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 p-6 flex items-center justify-center">
        <div className="text-center">
          <div className="text-white text-xl mb-4">Loading poll results...</div>
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
        </div>
      </div>
    );
  }

  if (error || !poll) {
    return (
      <div className="min-h-screen bg-gray-900 p-6 flex flex-col items-center justify-center">
        <div className="text-center">
          <div className="text-red-400 text-xl mb-4">
            {error || "Poll not found"}
          </div>
          <div className="flex gap-3">
            <button
              onClick={handleBackHome}
              className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition"
            >
              Back Home
            </button>
            {pollId && (
              <button
                onClick={handleBackToPoll}
                className="bg-gray-600 text-white px-4 py-2 rounded hover:bg-gray-700 transition"
              >
                Back to Poll
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  const totalVotes = poll.options?.reduce((sum, o) => sum + (o.votes || 0), 0) || 0;

  return (
    <div className="min-h-screen bg-gray-900 p-6 flex flex-col items-center">
      <div className="w-full max-w-4xl mb-8">
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-6">
          <h1 className="text-2xl sm:text-3xl font-bold text-center text-white">
            {poll.question}
          </h1>
          
          <div className="flex gap-2">
            <button
              onClick={handleBackToPoll}
              className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition text-sm"
            >
              Back to Poll
            </button>
            <button
              onClick={handleBackHome}
              className="bg-gray-600 text-white px-4 py-2 rounded hover:bg-gray-700 transition text-sm"
            >
              Home
            </button>
          </div>
        </div>

        <div className="bg-gray-800 rounded-lg p-4 mb-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
            <div>
              <p className="text-gray-400 text-sm">Total Votes</p>
              <p className="text-white text-2xl font-bold">{totalVotes}</p>
            </div>
            <div>
              <p className="text-gray-400 text-sm">Options</p>
              <p className="text-white text-2xl font-bold">{poll.options?.length || 0}</p>
            </div>
            <div>
              <p className="text-gray-400 text-sm">Status</p>
              <p className="text-white text-sm font-medium">
                {poll.isOpen ? 'Active' : 'Closed'}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="w-full max-w-2xl space-y-4">
        {poll.options?.map((opt, i) => {
          const votes = opt.votes || 0;
          const pct = totalVotes ? ((votes / totalVotes) * 100).toFixed(1) : 0;

          return (
            <div key={i} className="bg-gray-800 p-4 rounded-lg shadow border-l-4 border-gray-600">
              <div className="flex justify-between items-start mb-2">
                <span className="font-medium text-white text-lg">
                  {opt.text}
                </span>
                <span className="text-gray-400 text-sm whitespace-nowrap ml-2">
                  {votes} vote{votes !== 1 ? "s" : ""} ({pct}%)
                </span>
              </div>

              <div className="w-full bg-gray-700 h-3 rounded-full overflow-hidden">
                <div
                  className="h-3 rounded-full transition-all duration-500 bg-blue-500"
                  style={{ width: `${pct}%` }}
                ></div>
              </div>
            </div>
          );
        })}

        <div className="text-center mt-8 p-4 bg-gray-800 rounded-lg">
          <div className="text-gray-300 font-medium text-lg">
            Total Votes: <span className="text-white">{totalVotes}</span>
          </div>
        </div>
      </div>
    </div>
  );
}