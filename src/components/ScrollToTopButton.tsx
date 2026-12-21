import React, { useState, useEffect } from 'react';
import { ArrowUp } from 'lucide-react';

export const ScrollToTopButton: React.FC = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 380);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!visible) return null;

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label="Scroll back to top"
      title="Back to top"
      className="no-print fixed right-5 bottom-6 z-40 flex h-11 w-11 items-center justify-center rounded-full border border-[#E8BD35]/70 bg-[#003D2B] text-[#E8BD35] shadow-lg transition duration-200 hover:-translate-y-0.5 hover:bg-[#005B3B] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E8BD35]"
    >
      <ArrowUp className="h-5 w-5" />
    </button>
  );
};
