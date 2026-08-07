'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import { ArrowRight, FileText, Sparkles } from 'lucide-react';
import { cn } from '@/lib/cn';
import { EASE_OUT } from '@/lib/motion';

const slides = [
  {
    id: 1,
    title: 'OpenionPoll',
    description: 'The secure, AI-enhanced platform for creating polls, surveys, and interviews. Collect structured responses and gain deep insights effortlessly.',
    icon: FileText,
    color: 'from-cyan-400 to-cyan-600',
  },
  {
    id: 2,
    title: 'Create a Poll',
    description: 'Build forms from scratch or use our AI to generate questions instantly. Customize logic, collect emails, and share your unique link in seconds. Start Now!',
    icon: Sparkles,
    color: 'from-orange-400 to-orange-600',
  },
];

const swipeConfidenceThreshold = 10000;
const swipePower = (offset: number, velocity: number) => Math.abs(offset) * velocity;

export default function Hero() {
  const { user } = useAuth();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [direction, setDirection] = useState(0);
  const prefersReducedMotion = useReducedMotion();

  const offset = prefersReducedMotion ? 0 : 360;
  const scale = prefersReducedMotion ? 1 : 0.97;

  const handleGoogleLogin = async () => {
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/` },
    });
  };

  const paginate = (newDirection: number) => {
    setDirection(newDirection);
    setCurrentSlide((prev) => (prev + newDirection + slides.length) % slides.length);
  };

  const slideVariants = {
    enter: (dir: number) => ({
      x: dir > 0 ? offset : -offset,
      opacity: 0,
      scale,
    }),
    center: {
      x: 0,
      opacity: 1,
      scale: 1,
    },
    exit: (dir: number) => ({
      x: dir < 0 ? offset : -offset,
      opacity: 0,
      scale,
    }),
  };

  const slideTransition = {
    x: prefersReducedMotion ? { duration: 0.15 } : { type: 'spring' as const, stiffness: 320, damping: 32 },
    opacity: { duration: prefersReducedMotion ? 0.15 : 0.25 },
    scale: prefersReducedMotion ? { duration: 0.15 } : { type: 'spring' as const, stiffness: 320, damping: 32 },
  };

  const itemVariants = {
    enter: { opacity: 0, y: prefersReducedMotion ? 0 : 12 },
    center: { opacity: 1, y: 0, transition: { duration: 0.3, ease: EASE_OUT } },
  };

  const containerVariants = {
    center: { transition: { staggerChildren: 0.06 } },
  };

  const CurrentIcon = slides[currentSlide].icon;

  return (
    <section className="flex min-h-screen w-full flex-col items-center justify-center px-4 pt-20 pb-32">
      <div className="relative w-full max-w-4xl h-[400px] flex items-center justify-center overflow-hidden">
        <AnimatePresence initial={false} custom={direction}>
          <motion.div
            key={currentSlide}
            custom={direction}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={slideTransition}
            drag={prefersReducedMotion ? false : 'x'}
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.4}
            onDragEnd={(_, { offset: o, velocity }) => {
              const swipe = swipePower(o.x, velocity.x);
              if (swipe < -swipeConfidenceThreshold) paginate(1);
              else if (swipe > swipeConfidenceThreshold) paginate(-1);
            }}
            className="absolute w-full flex flex-col items-center text-center cursor-grab active:cursor-grabbing"
          >
            <motion.div
              variants={containerVariants}
              className="flex w-full flex-col items-center text-center"
            >
              <motion.div
                variants={itemVariants}
                initial="enter"
                animate="center"
                className={cn(
                  'mb-8 flex h-24 w-24 items-center justify-center rounded-3xl bg-gradient-to-br shadow-2xl',
                  slides[currentSlide].color
                )}
              >
                <CurrentIcon className="h-12 w-12 text-white" />
              </motion.div>

              <motion.h1
                variants={itemVariants}
                initial="enter"
                animate="center"
                className="mb-4 text-5xl font-bold tracking-tight text-surface-light-text dark:text-surface-dark-text sm:text-6xl md:text-7xl"
              >
                {slides[currentSlide].title}
              </motion.h1>

              <motion.p
                variants={itemVariants}
                initial="enter"
                animate="center"
                className="mb-0 max-w-2xl text-lg text-muted-light dark:text-muted-dark px-4"
              >
                {slides[currentSlide].description}
              </motion.p>
            </motion.div>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="flex gap-2 mb-8" role="tablist" aria-label="Hero slides">
        {slides.map((_, idx) => {
          const isActive = idx === currentSlide;
          return (
            <button
              key={idx}
              role="tab"
              aria-selected={isActive}
              aria-label={`Go to slide ${idx + 1}`}
              onClick={() => {
                setDirection(idx > currentSlide ? 1 : -1);
                setCurrentSlide(idx);
              }}
              className={cn(
                'h-2 w-2 origin-center rounded-full transition-[transform,background-color] duration-200 motion-reduce:transition-none',
                isActive ? 'bg-brand-primary scale-x-[4]' : 'bg-gray-300 dark:bg-gray-700'
              )}
            />
          );
        })}
      </div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: EASE_OUT, delay: 0.2 }}
        className="fixed bottom-10 left-0 right-0 flex justify-center px-4 z-30"
      >
        {user ? (
          <Link href="/dashboard">
            <button className="group flex items-center gap-2 rounded-full bg-brand-primary px-8 py-3.5 text-base font-semibold text-surface-dark-text shadow-lg shadow-brand-primary/30 animate-press">
              Go to Dashboard <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1 motion-reduce:transition-none" />
            </button>
          </Link>
        ) : (
          <button
            onClick={handleGoogleLogin}
            className="group flex items-center gap-2 rounded-full bg-brand-primary px-8 py-3.5 text-base font-semibold text-surface-dark-text shadow-lg shadow-brand-primary/30 animate-press"
          >
            Sign In with Google <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1 motion-reduce:transition-none" />
          </button>
        )}
      </motion.div>
    </section>
  );
}
