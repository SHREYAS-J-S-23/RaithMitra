import { useEffect, useState } from 'react';

/**
 * Component to animate number changes smoothly
 * Useful for dashboard stat transitions
 */
const AnimatedNumber = ({ 
  value = 0, 
  duration = 600, 
  format = (v) => Math.round(v),
  className = '',
  showAnimation = true 
}) => {
  const [displayValue, setDisplayValue] = useState(value);
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    if (!showAnimation) {
      setDisplayValue(value);
      return;
    }

    const startValue = displayValue;
    const difference = value - startValue;
    const steps = Math.max(Math.abs(difference), 1);
    const stepDuration = duration / steps;
    let currentStep = 0;

    const interval = setInterval(() => {
      currentStep++;
      const progress = Math.min(currentStep, steps) / steps;
      const easeOut = 1 - Math.pow(1 - progress, 3); // Ease-out cubic
      const newValue = startValue + difference * easeOut;

      setDisplayValue(newValue);

      if (currentStep >= steps) {
        clearInterval(interval);
        setDisplayValue(value);
        setIsAnimating(false);
      }
    }, stepDuration);

    setIsAnimating(true);
    return () => clearInterval(interval);
  }, [value, duration, displayValue, showAnimation]);

  return (
    <span 
      className={`transition-colors duration-300 ${isAnimating ? 'text-primary' : ''} ${className}`}
    >
      {format(displayValue)}
    </span>
  );
};

export default AnimatedNumber;
