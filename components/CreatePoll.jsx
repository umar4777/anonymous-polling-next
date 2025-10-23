// components/CreatePoll.jsx
'use client';

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { db } from "../lib/firebase";
import { doc, setDoc } from "firebase/firestore";
import { v4 as uuidv4 } from "uuid";
import Modal from "./Modal";

// ✅ CLOUDINARY CREDENTIALS
const CLOUDINARY_CLOUD_NAME = "dxsjntc6f";
const CLOUDINARY_UPLOAD_PRESET = "anonymous-polling-app26";

export default function CreatePoll() {
  const [isClient, setIsClient] = useState(false);
  const [question, setQuestion] = useState("");
  const [options, setOptions] = useState([{ text: "", imageUrl: "" }, { text: "", imageUrl: "" }]);
  const [pollId, setPollId] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [pollHistory, setPollHistory] = useState([]);
  const [creatorId, setCreatorId] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadingIndex, setUploadingIndex] = useState(null);
  
  const router = useRouter();

  // ✅ Client check
  useEffect(() => {
    setIsClient(true);
    
    // ✅ SSR check for localStorage
    let cid = localStorage.getItem("creatorId");
    if (!cid) {
      cid = uuidv4();
      localStorage.setItem("creatorId", cid);
    }
    setCreatorId(cid);

    const history = JSON.parse(localStorage.getItem("pollHistory")) || [];
    setPollHistory(history);
  }, []);

  // ✅ Agar client ready nahi hai, loading show karo
  if (!isClient) {
    return (
      <div className="min-h-screen p-6 flex flex-col items-center">
        <div className="max-w-md w-full bg-gray-800 p-6 rounded shadow">
          <div className="text-white text-center">Loading...</div>
        </div>
      </div>
    );
  }

  const handleOptionChange = (index, value) => {
    const newOptions = [...options];
    newOptions[index].text = value;
    setOptions(newOptions);
  };

  // ✅ CLOUDINARY UPLOAD FUNCTION
  const handleImageUpload = async (index, file) => {
    if (!file) return;
    
    if (!file.type.startsWith('image/')) {
      alert("Please select an image file only!");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      alert("Image size should be less than 2MB");
      return;
    }

    setUploading(true);
    setUploadingIndex(index);
    
    try {
      // ✅ CLOUDINARY UPLOAD
      const formData = new FormData();
      formData.append('file', file);
      formData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);
      formData.append('cloud_name', CLOUDINARY_CLOUD_NAME);
      
      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`,
        {
          method: 'POST',
          body: formData
        }
      );
      
      if (!response.ok) {
        throw new Error('Upload failed');
      }
      
      const data = await response.json();
      const imageUrl = data.secure_url;
      
      const newOptions = [...options];
      newOptions[index].imageUrl = imageUrl;
      setOptions(newOptions);
      
      setUploading(false);
      setUploadingIndex(null);
      alert("✅ Image uploaded to cloud!");
      
    } catch (err) {
      console.error("Cloudinary upload error:", err);
      alert("❌ Image upload failed. Please try again.");
      setUploading(false);
      setUploadingIndex(null);
    }
  };

  // ✅ MOBILE FIX: Button click se file input trigger
  const triggerFileInput = (index) => {
    if (uploading) return;
    
    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = 'image/*';
    fileInput.style.display = 'none';
    
    fileInput.onchange = (e) => {
      const file = e.target.files[0];
      if (file) {
        handleImageUpload(index, file);
      }
      document.body.removeChild(fileInput);
    };
    
    document.body.appendChild(fileInput);
    fileInput.click();
  };

  const addOption = () => {
    if (options.length < 6) {
      setOptions([...options, { text: "", imageUrl: "" }]);
    } else {
      alert("Maximum 6 options allowed!");
    }
  };

  const removeOption = (index) => {
    if (index < 2) {
      alert("Minimum 2 options required!");
      return;
    }
    const updated = options.filter((_, i) => i !== index);
    setOptions(updated);
  };

  // ✅ UPDATED: Save History with Duplicate Check
  const saveHistory = (id, question) => {
    try {
      const history = JSON.parse(localStorage.getItem("pollHistory")) || [];
      const existingPollIndex = history.findIndex(p => p.id === id);
      
      if (existingPollIndex === -1) {
        const updatedHistory = [...history, { id, question }];
        setPollHistory(updatedHistory);
        localStorage.setItem("pollHistory", JSON.stringify(updatedHistory));
      }
    } catch (err) {
      console.error("Error saving history:", err);
    }
  };

  const createPoll = async () => {
    if (!question.trim()) {
      alert("Please enter a question!");
      return;
    }

    const validOptions = options.filter(opt => opt.text.trim());
    if (validOptions.length < 2) {
      alert("Please enter at least 2 options!");
      return;
    }

    const optionTexts = validOptions.map(opt => opt.text.trim().toLowerCase());
    const uniqueOptions = new Set(optionTexts);
    if (uniqueOptions.size !== optionTexts.length) {
      alert("Duplicate options are not allowed!");
      return;
    }

    const id = uuidv4().slice(0, 6).toUpperCase();
    
    // ✅ Firebase Data with CLOUDINARY URLs
    const pollData = {
      id,
      question: question.trim(),
      options: validOptions.map((opt) => ({
        id: uuidv4(),
        text: opt.text.trim(),
        imageUrl: opt.imageUrl || "",
        votes: 0,
      })),
      isOpen: true,
      createdAt: new Date().toISOString(),
      createdBy: creatorId,
    };

    try {
      await setDoc(doc(db, "polls", id), pollData);
      await setDoc(doc(db, "polls_meta", id), {
        id,
        question: pollData.question,
        createdAt: pollData.createdAt,
        createdBy: creatorId,
        totalOptions: validOptions.length
      });

      setPollId(id);
      setShowModal(true);
      saveHistory(id, question.trim());
      
    } catch (err) {
      console.error("Poll creation error:", err);
      alert("Failed to create poll. Please try again.");
    }
  };

  const resetForm = () => {
    setQuestion("");
    setOptions([{ text: "", imageUrl: "" }, { text: "", imageUrl: "" }]);
    setPollId("");
    setShowModal(false);
  };

  const viewHistory = () => {
    router.push('/polls');
  };

  return (
    <div className="min-h-screen p-6 flex flex-col items-center">
      <div className="flex justify-end space-x-3 mb-4 w-full max-w-md">
        <button
          onClick={viewHistory}
          className="bg-red-600 px-4 py-2 rounded hover:bg-red-700 transition text-white"
        >
          History
        </button>
        <button
          onClick={resetForm}
          className="bg-blue-600 px-4 py-2 rounded hover:bg-blue-700 transition text-white"
        >
          New Poll
        </button>
      </div>

      <div className="max-w-md w-full bg-gray-800 p-6 rounded shadow">
        <h1 className="text-2xl font-bold mb-4 text-center text-white">
          Create Anonymous Poll
        </h1>
        
        <label className="text-white">
          Question:
          <input
            type="text"
            placeholder="Enter your question here"
            className="w-full p-2 mb-4 rounded border border-gray-500 bg-gray-900 mt-2 text-white"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
          />
        </label>

        <div className="text-white mb-2">Options:</div>
        {options.map((opt, i) => (
          <div key={i} className="mb-3">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 bg-gray-700 p-3 rounded-lg">
              
              {/* ✅ IMAGE SECTION */}
              {opt.imageUrl && (
                <div className="flex-shrink-0 mb-2 sm:mb-0">
                  <img
                    src={opt.imageUrl}
                    alt={`Option ${i + 1}`}
                    className="w-12 h-12 sm:w-14 sm:h-14 object-cover rounded-md border border-gray-500 mx-auto"
                  />
                </div>
              )}
              
              {/* ✅ INPUT SECTION */}
              <div className="flex-grow min-w-0">
                <input
                  type="text"
                  placeholder={`Option ${i + 1}`}
                  className="w-full p-2 rounded border border-gray-500 bg-gray-900 text-white"
                  value={opt.text}
                  onChange={(e) => handleOptionChange(i, e.target.value)}
                />
              </div>

              {/* ✅ BUTTONS SECTION */}
              <div className="flex items-center justify-center gap-2 sm:gap-1 flex-shrink-0">
                {/* Camera Button */}
                <button
                  onClick={() => triggerFileInput(i)}
                  disabled={uploading}
                  className={`p-2 rounded-lg ${uploading && uploadingIndex === i 
                    ? 'bg-gray-600 text-gray-400 cursor-not-allowed' 
                    : 'bg-blue-900 text-blue-400 hover:bg-blue-800 hover:text-blue-300'
                  }`}
                >
                  📷
                </button>

                {/* Remove Button */}
                {i >= 2 && (
                  <button
                    onClick={() => removeOption(i)}
                    className="p-2 rounded-lg bg-red-900 text-white hover:bg-red-800 hover:text-red-300"
                    disabled={uploading}
                  >
                    ❌
                </button>
                )}
              </div>
            </div>

            {/* Uploading Indicator */}
            {uploading && uploadingIndex === i && (
              <div className="text-blue-400 text-sm mt-1 text-center sm:text-left">Uploading to cloud...</div>
            )}
          </div>
        ))}

        <div className="flex justify-between mt-4">
          <button
            onClick={addOption}
            disabled={uploading || options.length >= 6}
            className="bg-green-500 px-4 py-2 rounded hover:bg-green-600 transition text-white disabled:bg-gray-600"
          >
            + Add Option
          </button>
          <button
            onClick={createPoll}
            disabled={uploading}
            className="bg-blue-600 px-4 py-2 rounded hover:bg-blue-700 transition text-white disabled:bg-gray-600"
          >
            {uploading ? "Uploading..." : "Create Poll"}
          </button>
        </div>
      </div>

      {showModal && (
        <Modal pollId={pollId} onClose={() => setShowModal(false)} />
      )}
    </div>
  );
}