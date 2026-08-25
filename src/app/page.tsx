import Navbar from '@/components/Navbar';
import Hero from '@/components/Hero';
import HomeRedirect from '@/components/HomeRedirect';

export default function Home() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-surface-light-bg dark:bg-surface-dark-bg">
      {/* Background subtle gradient for premium feel */}
      <div className="absolute inset-0 -z-10 h-full w-full bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-brand-primary/5 via-transparent to-transparent dark:from-brand-primary/10" />
      
      <HomeRedirect>
        <Navbar />
        <Hero />
      </HomeRedirect>
    </main>
  );
}
