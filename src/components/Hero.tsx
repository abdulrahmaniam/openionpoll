'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import { ArrowRight, FileText, Sparkles, BarChart3 } from 'lucide-react';

// Define the slides based on your blueprint
const slides = [
  {
    id: 1,
    title: "OpenionPoll",
    description: "The secure, AI-enhanced platform for creating polls, surveys, and interviews. Collect structured responses and gain deep insights effortlessly.",
    icon: FileText,
    color: "from-cyan-400 to-cyan-600"
  },
  {
    id: 2,
    title: "Create a Poll",
    description: "Build forms from scratch or use our AI to generate questions instantly. Customize logic, collect emails, and share your unique link in seconds. Start Now!",
    icon: Sparkles,
    color: "from-orange-400 to-orange-600"
  }
];

export default function Hero() {
  const { user } = useAuth();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [direction, setDirection] = useState(0);

  const handleGoogleLogin = async () => {
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/` },
    });
  };

  // Swipe Logic
  const swipeConfidenceThreshold = 10000;
  const swipePower = (offset: number, velocity: number) => {
    return Math.abs(offset) * velocity;
  };

  const paginate = (newDirection: number) => {
    setDirection(newDirection);
    setCurrentSlide((prev) => (prev + newDirection + slides.length) % slides.length);
  };

  const slideVariants = {
    enter: (direction: number) => ({
      x: direction > 0 ? 1000 : -1000,
      opacity: 0,
      scale: 0.8
    }),
    center: {
      zIndex: 1,
      x: 0,
      opacity: 1,
      scale: 1
    },
    exit: (direction: number) => ({
      zIndex: 0,
      x: direction < 0 ? 1000 : -1000,
      opacity: 0,
      scale: 0.8
    })
  };

  const CurrentIcon = slides[currentSlide].icon;

  return (
    <section className="flex min-h-screen w-full flex-col items-center justify-center px-4 pt-20 pb-32">
      
      {/* SWIPEABLE AREA */}
      <div className="relative w-full max-w-4xl h-[400px] flex items-center justify-center overflow-hidden">
        <AnimatePresence initial={false} custom={direction}>
          <motion.div
            key={currentSlide}
            custom={direction}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{
              x: { type: "spring", stiffness: 300, damping: 30 },
              opacity: { duration: 0.2 }
            }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={1}
            onDragEnd={(e, { offset, velocity }) => {
              const swipe = swipePower(offset.x, velocity.x);

              if (swipe < -swipeConfidenceThreshold) {
                paginate(1); // Swipe Left -> Next Slide
              } else if (swipe > swipeConfidenceThreshold) {
                paginate(-1); // Swipe Right -> Prev Slide
              }
            }}
            className="absolute w-full flex flex-col items-center text-center cursor-grab active:cursor-grabbing"
          >
            {/* 1. The Hero Asset (Scales and Spins on first load only) */}
            <motion.div
              initial={currentSlide === 0 ? { scale: 0, rotate: 0 } : false}
              animate={currentSlide === 0 ? { scale: 1, rotate: 360 } : { scale: 1, rotate: 0 }}
              transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
              className={`mb-8 flex h-24 w-24 items-center justify-center rounded-3xl bg-gradient-to-br ${slides[currentSlide].color} shadow-2xl`}
            >
              <CurrentIcon className="h-12 w-12 text-white" />
            </motion.div>

            {/* 2. The Main Brand Header */}
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="mb-4 text-5xl font-bold tracking-tight text-[#0F172A] dark:text-white sm:text-6xl md:text-7xl"
            >
              {slides[currentSlide].title}
            </motion.h1>

            {/* 3. The Brand Description */}
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="mb-0 max-w-2xl text-lg text-[#475569] dark:text-[#94A3B8] px-4"
            >
              {slides[currentSlide].description}
            </motion.p>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* PAGINATION DOTS */}
      <div className="flex gap-2 mb-8">
        {slides.map((_, idx) => (
          <button
            key={idx}
            onClick={() => {
              setDirection(idx > currentSlide ? 1 : -1);
              setCurrentSlide(idx);
            }}
            className={`h-2 rounded-full transition-all duration-300 ${
              idx === currentSlide ? "w-8 bg-brand-primary" : "w-2 bg-gray-300 dark:bg-gray-700"
            }`}
          />
        ))}
      </div>

      {/* FIXED CTA BUTTON (Never moves) */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.6 }}
        className="fixed bottom-10 left-0 right-0 flex justify-center px-4 z-30"
      >
        {user ? (
          <Link href="/dashboard">
            <button className="group flex items-center gap-2 rounded-full bg-brand-primary px-8 py-3.5 text-base font-semibold text-[#0B0C10] shadow-lg shadow-brand-primary/30 transition-transform hover:scale-105">
              Go to Dashboard <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </button>
          </Link>
        ) : (
          <button 
            onClick={handleGoogleLogin}
            className="group flex items-center gap-2 rounded-full bg-brand-primary px-8 py-3.5 text-base font-semibold text-[#0B0C10] shadow-lg shadow-brand-primary/30 transition-transform hover:scale-105"
          >
            Sign In with Google <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </button>
        )}
      </motion.div>

    </section>
  );
}