import { useEffect, useState } from 'react';
import { motion, useSpring, useTransform } from 'framer-motion';

export const AnimatedNumber = ({ value, duration = 2 }: { value: number; duration?: number }) => {
  const spring = useSpring(0, { duration: duration * 1000 });
  const display = useTransform(spring, (current) => Math.round(current).toLocaleString());

  useEffect(() => {
    spring.set(value);
  }, [spring, value]);

  return <motion.span>{display}</motion.span>;
};

export const LoadingShimmer = () => (
  <div className="animate-pulse space-y-4">
    <div className="h-4 bg-[#334155] rounded w-3/4"></div>
    <div className="h-4 bg-[#334155] rounded w-1/2"></div>
  </div>
);

export const ButtonRipple = ({ children, onClick, className = '' }: { children: React.ReactNode; onClick?: () => void; className?: string }) => {
  const [ripples, setRipples] = useState<{ x: number; y: number; id: number }[]>([]);

  const addRipple = (e: React.MouseEvent<HTMLButtonElement>) => {
    const button = e.currentTarget;
    const rect = button.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const id = Date.now();
    
    setRipples([...ripples, { x, y, id }]);
    setTimeout(() => setRipples(ripples => ripples.filter(r => r.id !== id)), 600);
    
    onClick?.();
  };

  return (
    <motion.button
      onClick={addRipple}
      className={`relative overflow-hidden ${className}`}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
    >
      {children}
      {ripples.map(ripple => (
        <motion.span
          key={ripple.id}
          className="absolute bg-white/30 rounded-full"
          style={{ left: ripple.x, top: ripple.y }}
          initial={{ width: 0, height: 0, x: 0, y: 0 }}
          animate={{ width: 300, height: 300, x: -150, y: -150 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6 }}
        />
      ))}
    </motion.button>
  );
};

export const ToggleSwitch = ({ checked, onChange }: { checked: boolean; onChange: (checked: boolean) => void }) => (
  <motion.button
    className={`w-12 h-6 rounded-full p-1 flex items-center ${checked ? 'bg-[#3B82F6]' : 'bg-[#334155]'}`}
    onClick={() => onChange(!checked)}
    animate={{ backgroundColor: checked ? '#3B82F6' : '#334155' }}
    transition={{ duration: 0.3 }}
  >
    <motion.div
      className="w-4 h-4 bg-white rounded-full shadow-md"
      animate={{ x: checked ? 24 : 0 }}
      transition={{ type: 'spring', stiffness: 500, damping: 30 }}
    />
  </motion.button>
);
