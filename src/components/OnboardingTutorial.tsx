"use client";

import React, { useEffect, useRef } from 'react';
import { driver, DriveStep } from 'driver.js';
import 'driver.js/dist/driver.css';
import '../app/driver-theme.css';

const STORAGE_KEY = 'codelens_onboarding_done';

export default function OnboardingTutorial({ forceVisible = false, onDismiss }: { forceVisible?: boolean; onDismiss?: () => void }) {
  const driverObj = useRef<any>(null);

  useEffect(() => {
    const steps: DriveStep[] = [
      {
        element: '#tour-editor',
        popover: {
          title: 'Welcome to CodeLens AI ✨',
          description: 'This is your premium code analysis engine. You can write or paste any code snippet into this left pane.',
          side: 'right',
          align: 'start'
        }
      },
      {
        element: '#tour-actions',
        popover: {
          title: 'Analyze & Refactor 🛠️',
          description: 'Use these powerful actions to get high-level or detailed explanations, check for bugs, or instantly optimize and simplify your code.',
          side: 'top',
          align: 'center'
        }
      },
      {
        element: '#tour-intelligence',
        popover: {
          title: 'Intelligence Terminal 🧠',
          description: 'The AI will stream its high-fidelity insights, error reports, and refactored code right here in this terminal.',
          side: 'left',
          align: 'start'
        }
      },
      {
        element: '#tour-dry-run',
        popover: {
          title: 'Try It Out! ▶️',
          description: 'Click "Dry Run" to load sample code and see CodeLens AI in action immediately. You are all set to go!',
          side: 'bottom',
          align: 'end'
        }
      }
    ];

    driverObj.current = driver({
      showProgress: true,
      animate: true,
      allowClose: true,
      steps: steps,
      onDestroyStarted: () => {
        if (!driverObj.current?.hasNextStep() || driverObj.current?.isLastStep()) {
            driverObj.current?.destroy();
        } else {
            driverObj.current?.destroy();
        }
        localStorage.setItem(STORAGE_KEY, '1');
        onDismiss?.();
      },
    });

    // Cleanup on unmount
    return () => {
      driverObj.current?.destroy();
    };
  }, [onDismiss]);

  useEffect(() => {
    const done = localStorage.getItem(STORAGE_KEY);
    if (!done) {
      // Show website for 2 seconds first, then start the tour
      const timer = setTimeout(() => {
        driverObj.current?.drive();
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, []);

  useEffect(() => {
    if (forceVisible) {
      // Start from the first step if manually triggered
      driverObj.current?.drive(0);
    }
  }, [forceVisible]);

  return null;
}
