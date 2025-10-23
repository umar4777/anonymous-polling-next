// components/Modal.jsx
'use client';

import React, { useRef, useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { QRCodeCanvas } from "qrcode.react";
import { motion, AnimatePresence } from "framer-motion";

export default function Modal({ pollId, onClose }) {
  const [isClient, setIsClient] = useState(false);
  const router = useRouter();
  const qrRef = useRef(null);

  useEffect(() => {
    setIsClient(true);
  }, []);

  // Prevent rendering on server
  if (!isClient || !pollId) return null;

  const pollLink = `${window.location.origin}/poll/${pollId}`;

  // ✅ Copy link handler
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(pollLink);
      alert("✅ Link copied to clipboard!");
    } catch (err) {
      console.error(err);
      alert("❌ Failed to copy link");
    }
  };

  // ✅ QR download handler
  const handleDownloadQR = () => {
    const canvas = qrRef.current?.querySelector("canvas");
    if (!canvas) return;
    const url = canvas.toDataURL("image/png");
    const link = document.createElement("a");
    link.href = url;
    link.download = `poll-${pollId}-QR.png`;
    link.click();
  };

  // ✅ Navigation handler
  const handleOpenPoll = () => {
    router.push(`/poll/${pollId}`);
  };

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        <motion.div
          className="relative bg-white w-full max-w-md md:max-w-2xl rounded-2xl shadow-lg p-6 md:p-8 text-center"
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          transition={{ duration: 0.3, ease: "easeInOut" }}
        >
          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-3 right-3 md:top-4 md:right-4 text-gray-700 hover:text-black text-xl md:text-2xl font-bold"
          >
            ✕
          </button>

          {/* Title */}
          <h2 className="text-xl md:text-2xl lg:text-3xl font-bold mb-4 text-gray-800">
            Poll Created!
          </h2>

          {/* Poll Info */}
          <p className="text-gray-700 mb-1 text-sm md:text-base">
            <strong>ID:</strong> {pollId}
          </p>
          <p className="mb-4 break-all text-xs md:text-sm">
            <Link
              href={`/poll/${pollId}`}
              className="text-blue-600 underline hover:text-blue-800"
            >
              {pollLink}
            </Link>
          </p>

          {/* Copy Link */}
          <button
            onClick={handleCopy}
            className="bg-blue-600 text-white px-4 py-2 md:px-6 md:py-3 rounded-lg hover:bg-blue-700 transition mb-4 w-full md:w-auto"
          >
            Copy Link
          </button>

          {/* QR Code */}
          <div className="flex flex-col items-center gap-3 mb-6" ref={qrRef}>
            <QRCodeCanvas value={pollLink} size={140} className="md:scale-110" />
            <button
              onClick={handleDownloadQR}
              className="bg-gray-700 text-white px-4 py-2 rounded-lg hover:bg-gray-800 transition w-full md:w-auto"
            >
              Download QR
            </button>
          </div>

          {/* Open / Share Buttons */}
          <div className="flex flex-col md:flex-row gap-3 md:gap-4">
            <button
              onClick={handleOpenPoll}
              className="bg-indigo-600 text-white px-4 py-3 md:px-6 md:py-4 rounded-lg hover:bg-indigo-700 transition flex-1 text-base md:text-xl font-semibold"
            >
              Open Poll
            </button>

            <div className="flex-1">
              {navigator.share ? (
                <button
                  onClick={() => {
                    navigator
                      .share({
                        title: "Vote on this poll!",
                        text: "Check out this poll and cast your vote 👇",
                        url: pollLink,
                      })
                      .catch((err) =>
                        console.log("Share cancelled or failed", err)
                      );
                  }}
                  className="bg-green-600 text-white px-4 py-3 md:px-6 md:py-4 rounded-lg hover:bg-green-700 transition w-full text-base md:text-xl font-semibold"
                >
                  Share Poll
                </button>
              ) : (
                <div className="flex flex-col items-center gap-3">
                  <p className="text-gray-600 text-sm md:text-base">
                    Share this poll:
                  </p>
                  <div className="flex gap-2 justify-center w-full">
                    <a
                      href={`https://wa.me/?text=${encodeURIComponent(pollLink)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bg-green-500 text-white px-3 py-2 rounded-lg hover:bg-green-600 transition flex-1 text-center text-sm"
                    >
                      WhatsApp
                    </a>
                    <a
                      href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
                        pollLink
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bg-blue-700 text-white px-3 py-2 rounded-lg hover:bg-blue-800 transition flex-1 text-center text-sm"
                    >
                      Facebook
                    </a>
                  </div>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
