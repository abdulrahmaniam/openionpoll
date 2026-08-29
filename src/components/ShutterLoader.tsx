'use client';

import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { useAuth } from '@/contexts/AuthContext';
import { EASE_OUT } from '@/lib/motion';

export default function ShutterLoader({ children }: { children: React.ReactNode }) {
  const { isLoading } = useAuth();
  const prefersReducedMotion = useReducedMotion();

  return (
    <>
      <AnimatePresence>
        {isLoading && (
          <motion.div
            initial={{ y: 0 }}
            animate={{ y: 0 }}
            exit={
              prefersReducedMotion
                ? { y: 0, opacity: 0 }
                : { y: '-100%' }
            }
            transition={{ duration: prefersReducedMotion ? 0.2 : 0.3, ease: EASE_OUT }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1510]"
          >
            <div
              role="status"
              aria-label="Loading"
              className="h-8 w-8 animate-spin rounded-full border-2 border-brand-primary border-t-transparent motion-reduce:animate-none"
            />
          </motion.div>
        )}
      </AnimatePresence>

      <div className={`transition-opacity duration-300 motion-reduce:transition-none ${isLoading ? 'opacity-0' : 'opacity-100'}`}>
        {children}
      </div>
    </>
  );
}
