// components/PollPages.jsx
'use client';

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { db } from "../lib/firebase";
import { doc, onSnapshot, updateDoc } from "firebase/firestore";

export default function PollPages() {
  const [isClient, setIsClient] = useState(false);
  const { pollId } = useParams();
  const [poll, setPoll] = useState(null);
  const [selectedOption, setSelectedOption] = useState("");
  const [hasVoted, setHasVoted] = useState(false);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  // ✅ Client check
  useEffect(() => {
    setIsClient(true);
  }, []);

  // ✅ Check if user already voted
  useEffect(() => {
    if (!pollId || !isClient) return;
    
    try {
      const voted = JSON.parse(localStorage.getItem("votedPolls")) || [];
      if (voted.includes(pollId)) {
        setHasVoted(true);
      }
    } catch (error) {
      console.log("Error checking vote history");
    }
  }, [pollId, isClient]);

  // ✅ Real-time poll updates
  useEffect(() => {
    if (!pollId || !isClient) return;

    setLoading(true);
    const pollRef = doc(db, "polls", pollId);
    
    const unsub = onSnapshot(pollRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        setPoll(data);
      } else {
        console.log("Poll not found in Firebase");
        setPoll(null);
      }
      setLoading(false);
    }, (error) => {
      console.error("Firebase error:", error);
      setLoading(false);
    });

    return () => unsub();
  }, [pollId, isClient]);

  // ✅ Loading state for client check
  if (!isClient) {
    return (
      <div className="min-h-screen p-6 flex items-center justify-center bg-gray-900">
        <div className="text-white text-xl">Loading...</div>
      </div>
    );
  }

  const handleVote = async () => {
    if (!selectedOption || !poll) {
      alert("Select an option first!");
      return;
    } 
    
    try {
      const pollRef = doc(db, "polls", pollId);
      
      // ✅ Find selected option and update votes
      const newOptions = poll.options.map(opt =>
        opt.text === selectedOption 
          ? { ...opt, votes: (opt.votes || 0) + 1 } 
          : opt
      );

      await updateDoc(pollRef, { 
        options: newOptions 
      });

      // ✅ Mark as voted in localStorage
      const voted = JSON.parse(localStorage.getItem("votedPolls")) || [];
      if (!voted.includes(pollId)) {
        voted.push(pollId);
        localStorage.setItem("votedPolls", JSON.stringify(voted));
      }

      setHasVoted(true);
      alert("Vote submitted successfully!");
      
    } catch (err) {
      console.error("Vote failed:", err);
    }
  };

  const handleBackHome = () => {
    router.push("/");
  };

  // ✅ Loading state
  if (loading) {
    return (
      <div className="min-h-screen p-6 flex items-center justify-center bg-gray-900">
        <div className="text-center">
          <div className="text-white text-xl mb-4">Loading poll...</div>
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
        </div>
      </div>
    );
  }

  // ✅ Poll not found state
  if (!poll) {
    return (
      <div className="min-h-screen p-6 flex flex-col items-center justify-center bg-gray-900">
        <div className="text-center">
          <div className="text-red-400 text-xl mb-4">Poll not found</div>
          <div className="text-gray-400 mb-6">Poll ID: {pollId}</div>
          <button
            onClick={handleBackHome}
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition"
          >
            Back Home
          </button>
        </div>
      </div>
    );
  }

  // ✅ Calculate total votes
  const totalVotes = poll.options?.reduce((acc, o) => acc + (o.votes || 0), 0) || 0;

  return (
    <div className="min-h-screen p-6 flex flex-col items-center bg-gray-900">
      <h1 className="text-2xl font-bold mb-6 text-center text-white">{poll.question}</h1>

      {/* ✅ Voting Section */}
      {!hasVoted ? (
        <div className="w-full max-w-md">
          <div className="flex flex-col space-y-3 mb-6">
            {poll.options?.map((opt, i) => (
              <label 
                key={i} 
                className="bg-gray-800 p-4 rounded cursor-pointer hover:bg-gray-700 flex items-center space-x-4 transition-all"
              >
                <input
                  type="radio"
                  name="option"
                  value={opt.text}
                  checked={selectedOption === opt.text}
                  onChange={(e) => setSelectedOption(e.target.value)}
                  className="mr-3"
                />
                <span className="text-white flex-1">{opt.text}</span>
              </label>
            ))}
          </div>
          
          <button 
            onClick={handleVote}
            disabled={!selectedOption}
            className="bg-green-600 px-6 py-3 rounded hover:bg-green-700 text-white font-semibold disabled:bg-gray-600 disabled:cursor-not-allowed transition w-full"
          >
            Submit Vote
          </button>
        </div>
      ) : (
        // ✅ Result Section
        <div className="w-full max-w-md">
          <div className="bg-gray-800 p-6 rounded-lg mb-4">
            <h2 className="text-xl font-semibold mb-4 text-center text-white">Results</h2>
            {poll.options?.map((opt, i) => {
              const votes = opt.votes || 0;
              const pct = totalVotes ? ((votes / totalVotes) * 100).toFixed(1) : 0;
              
              return (
                <div key={i} className="mb-4 last:mb-0">
                  <div className="flex justify-between text-white text-sm mb-1">
                    <span>{opt.text}</span>
                    <span>{votes} votes ({pct}%)</span>
                  </div>
                  <div className="w-full bg-gray-700 h-3 rounded-full">
                    <div 
                      className="bg-green-500 h-3 rounded-full transition-all duration-500" 
                      style={{ width: `${pct}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="text-center text-gray-300 mb-4">
            Total Votes: {totalVotes}
          </div>

          <button
            onClick={handleBackHome}
            className="bg-blue-600 text-white hover:bg-blue-700 px-6 py-3 rounded transition w-full"
          >
            Back Home
          </button>
        </div>
      )}
    </div>
  );
}