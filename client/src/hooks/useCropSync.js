import { useEffect, useRef, useState } from 'react';
import { useCropStore } from '../store/cropStore';

/**
 * Hook to subscribe to crop store changes
 * Triggers re-render on any crop update
 */
export const useCropSync = (onSync = null) => {
  const [, setUpdateTrigger] = useState(false);
  const unsubscribeRef = useRef(null);

  useEffect(() => {
    // Subscribe to all crop store changes
    unsubscribeRef.current = useCropStore.subscribe(
      (state) => state.crops,
      (crops) => {
        // Trigger re-render
        setUpdateTrigger(prev => !prev);

        // Call optional callback
        if (onSync) {
          onSync(crops);
        }
      }
    );

    return () => {
      if (unsubscribeRef.current) {
        unsubscribeRef.current();
      }
    };
  }, [onSync]);

  return null;
};

export default useCropSync;
