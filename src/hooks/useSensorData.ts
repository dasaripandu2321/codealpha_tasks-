import { useEffect } from 'react';
import { SensorService } from '../services/SensorService';
import { useStore } from '../store';
import { v4 as uuid } from 'uuid';

/**
 * Starts pedometer tracking and merges sensor steps into the store's metrics.
 */
export function useSensorData() {
  const { user, metrics, setMetrics } = useStore();

  useEffect(() => {
    if (!user) return;

    SensorService.isAvailable().then((available) => {
      if (!available) return;

      SensorService.startStepTracking((steps) => {
        const today = new Date().toISOString().split('T')[0];
        setMetrics({
          id: metrics?.id ?? uuid(),
          userId: user.id,
          date: today,
          weightKg: metrics?.weightKg,
          bmi: metrics?.bmi,
          waterMl: metrics?.waterMl ?? 0,
          heartRate: metrics?.heartRate,
          steps,
          source: 'sensor',
        });
      });
    });

    return () => SensorService.stopStepTracking();
  }, [user?.id]);
}
