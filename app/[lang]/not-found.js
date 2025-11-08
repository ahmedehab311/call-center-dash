"use client";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import Link from "next/link";
import { useEffect } from "react";

export default function NotFound() {
  // useEffect(() => {
  //   Cookies.remove("token");
  //   Cookies.remove("user");
  //   localStorage.removeItem("user");
  //   localStorage.removeItem("language");
  // }, [])
  return (
    <div className="h-screen flex flex-col items-center justify-center bg- text-center px-4">
      {/* Animated 404 */}
      <motion.h1
        initial={{ y: -200, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 100, damping: 10 }}
        className="text-[120px] text-important font-extrabold text-gray-800 mb-9"
      >
        404
      </motion.h1>

      {/* Sub text */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="text-lg text-gray-800 mt-2 text-important"
      >
        Oops! The page you are looking for does not exist.
      </motion.p>

      {/* Button with pulse animation */}
      <motion.div
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        animate={{ scale: [1, 1.05, 1] }}
        transition={{ repeat: Infinity, duration: 2 }}
        className="mt-8"
      >
        <Button asChild>
          <Link
            href="/"
            className="px-6 py-3  rounded-lg shadow-md hover:bg-blue- text-important"
          >
            Go back home
          </Link>
        </Button>
      </motion.div>
    </div>
  );
}
