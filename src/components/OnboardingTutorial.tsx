"use client";

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronRight, ChevronLeft, Sparkles, BookOpen, ShieldAlert, Wrench, Play, Trash2, MousePointerClick } from 'lucide-react';

const STORAGE_KEY = 'codelens_onboarding_done';

interface Step {
  icon: React.ReactNode;
  accentColor: string;
  glowColor: string;
  title: string;
  description: string;
  visual: React.ReactNode;
}

const steps: Step[] = [
  {
    icon: <Sparkles size={22} />,
    accentColor: '#B2FF05',
    glowColor: 'rgba(178, 255, 5, 0.3)',
    title: 'Welcome to CodeLens AI',
    description: 'Your premium AI-powered code analysis engine. Paste any code snippet into the left pane, then let CodeLens decode it for you.',
    visual: (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', width: '100%' }}>
        <div style={{ height: '12px', width: '70%', borderRadius: '4px', background: 'rgba(178, 255, 5, 0.2)', border: '1px solid rgba(178, 255, 5, 0.4)' }} />
        <div style={{ height: '12px', width: '90%', borderRadius: '4px', background: 'rgba(255,255,255,0.06)' }} />
        <div style={{ height: '12px', width: '55%', borderRadius: '4px', background: 'rgba(255,255,255,0.06)' }} />
        <div style={{ height: '12px', width: '80%', borderRadius: '4px', background: 'rgba(224, 176, 255, 0.15)', border: '1px solid rgba(224, 176, 255, 0.3)' }} />
        <div style={{ height: '12px', width: '60%', borderRadius: '4px', background: 'rgba(255,255,255,0.06)' }} />
      </div>
    ),
  },
  {
    icon: <BookOpen size={22} />,
    accentColor: '#E0B0FF',
    glowColor: 'rgba(224, 176, 255, 0.3)',
    title: 'Explain Your Code',
    description: 'Use "High Level" for a plain-English summary or "Detailed" for a line-by-line breakdown. Perfect for understanding unfamiliar codebases.',
    visual: (
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
        {['High Level', 'Detailed'].map((label, i) => (
          <motion.div
            key={label}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.15 + 0.2 }}
            style={{
              padding: '8px 14px',
              borderRadius: '6px',
              background: 'rgba(224, 176, 255, 0.1)',
              border: '1px solid rgba(224, 176, 255, 0.35)',
              color: '#E0B0FF',
              fontSize: '13px',
              fontWeight: 600,
              display: 'flex', alignItems: 'center', gap: '6px'
            }}
          >
            <BookOpen size={14} /> {label}
          </motion.div>
        ))}
      </div>
    ),
  },
  {
    icon: <ShieldAlert size={22} />,
    accentColor: '#FF9A3C',
    glowColor: 'rgba(255, 154, 60, 0.3)',
    title: 'Check & Refactor',
    description: 'Run "Check Code" to find bugs and style issues, then use "Optimize" or "Simplify" to get a cleaner, faster version of your code instantly.',
    visual: (
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
        {[
          { label: 'Check Code', icon: <ShieldAlert size={14} />, color: '#FF9A3C' },
          { label: 'Optimize', icon: <Sparkles size={14} />, color: '#B2FF05' },
          { label: 'Simplify', icon: <Wrench size={14} />, color: '#E0B0FF' },
        ].map((item, i) => (
          <motion.div
            key={item.label}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.15 + 0.2 }}
            style={{
              padding: '8px 14px',
              borderRadius: '6px',
              background: `rgba(${item.color === '#FF9A3C' ? '255,154,60' : item.color === '#B2FF05' ? '178,255,5' : '224,176,255'}, 0.1)`,
              border: `1px solid ${item.color}44`,
              color: item.color,
              fontSize: '13px',
              fontWeight: 600,
              display: 'flex', alignItems: 'center', gap: '6px'
            }}
          >
            {item.icon} {item.label}
          </motion.div>
        ))}
      </div>
    ),
  },
  {
    icon: <MousePointerClick size={22} />,
    accentColor: '#60D9FA',
    glowColor: 'rgba(96, 217, 250, 0.3)',
    title: 'Explain Any Segment',
    description: 'Highlight any portion of your code in the editor and click the floating "[?] Explain this segment" tooltip that appears — perfect for drilling into specific logic.',
    visual: (
      <div style={{ position: 'relative', width: '100%' }}>
        <div style={{ height: '12px', width: '85%', borderRadius: '4px', background: 'rgba(255,255,255,0.06)', marginBottom: '8px' }} />
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'rgba(96,217,250,0.08)', border: '1px solid rgba(96,217,250,0.35)', borderRadius: '4px', padding: '6px 10px', width: 'fit-content', marginBottom: '8px' }}>
          <div style={{ height: '10px', width: '160px', background: 'rgba(96,217,250,0.3)', borderRadius: '3px' }} />
        </div>
        <motion.div
          animate={{ opacity: [0.6, 1, 0.6] }}
          transition={{ repeat: Infinity, duration: 2 }}
          style={{
            display: 'inline-flex', alignItems: 'center', gap: '5px',
            padding: '5px 10px', borderRadius: '6px',
            background: 'rgba(96,217,250,0.15)', border: '1px solid rgba(96,217,250,0.4)',
            color: '#60D9FA', fontSize: '12px', fontWeight: 600,
          }}
        >
          <span style={{ fontSize: '13px' }}>[?]</span> Explain this segment
        </motion.div>
        <div style={{ height: '12px', width: '70%', borderRadius: '4px', background: 'rgba(255,255,255,0.06)', marginTop: '8px' }} />
      </div>
    ),
  },
  {
    icon: <Play size={22} />,
    accentColor: '#B2FF05',
    glowColor: 'rgba(178, 255, 5, 0.3)',
    title: "You're All Set!",
    description: 'Click "Dry Run" to load sample code and explore the features, or paste your own code to get started immediately.',
    visual: (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', alignItems: 'flex-start' }}>
        <motion.div
          animate={{ scale: [1, 1.04, 1] }}
          transition={{ repeat: Infinity, duration: 2.5 }}
          style={{
            display: 'flex', alignItems: 'center', gap: '7px',
            padding: '8px 16px', borderRadius: '7px',
            background: 'rgba(178,255,5,0.1)', border: '1px solid rgba(178,255,5,0.4)',
            color: '#B2FF05', fontSize: '13px', fontWeight: 600
          }}
        >
          <Play size={14} /> Dry Run
        </motion.div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{ height: '1px', width: '40px', background: 'rgba(255,255,255,0.1)' }} />
          <span style={{ color: 'var(--text-secondary)', fontSize: '11px' }}>or paste your own code</span>
        </div>
        <motion.div
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ repeat: Infinity, duration: 2.5 }}
          style={{
            display: 'flex', alignItems: 'center', gap: '7px',
            padding: '8px 16px', borderRadius: '7px',
            background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.12)',
            color: 'var(--text-primary)', fontSize: '13px', fontWeight: 500
          }}
        >
          <Trash2 size={14} color="#ff6b6b" /> Clear results anytime
        </motion.div>
      </div>
    ),
  },
];

export default function OnboardingTutorial({ forceVisible = false, onDismiss }: { forceVisible?: boolean; onDismiss?: () => void }) {
  const [visible, setVisible] = useState(false);
  const [step, setStep] = useState(0);

  useEffect(() => {
    const done = localStorage.getItem(STORAGE_KEY);
    if (!done) setVisible(true);
  }, []);

  // Re-open when parent forces it
  useEffect(() => {
    if (forceVisible) {
      setStep(0);
      setVisible(true);
    }
  }, [forceVisible]);

  const dismiss = () => {
    localStorage.setItem(STORAGE_KEY, '1');
    setVisible(false);
    onDismiss?.();
  };

  const next = () => {
    if (step < steps.length - 1) setStep(s => s + 1);
    else dismiss();
  };

  const prev = () => setStep(s => Math.max(0, s - 1));

  const current = steps[step];

  return (
    <AnimatePresence>
      {visible && (
        <>
          {/* Backdrop */}
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={dismiss}
            style={{
              position: 'fixed', inset: 0, zIndex: 1000,
              background: 'rgba(0,0,0,0.65)',
              backdropFilter: 'blur(6px)',
            }}
          />

          {/* Modal */}
          <motion.div
            key="modal"
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 10 }}
            transition={{ type: 'spring', stiffness: 280, damping: 24 }}
            style={{
              position: 'fixed',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              zIndex: 1001,
              width: '440px',
              maxWidth: 'calc(100vw - 40px)',
              background: 'rgba(16, 21, 30, 0.95)',
              border: `1px solid ${current.accentColor}33`,
              borderRadius: '16px',
              boxShadow: `0 0 60px ${current.glowColor}, 0 24px 64px rgba(0,0,0,0.6)`,
              overflow: 'hidden',
              fontFamily: 'var(--font-inter), sans-serif',
            }}
          >
            {/* Top accent bar */}
            <motion.div
              layoutId="accent-bar"
              style={{
                height: '3px',
                background: `linear-gradient(90deg, ${current.accentColor}, transparent)`,
                transition: 'background 0.4s ease',
              }}
            />

            {/* Content */}
            <div style={{ padding: '28px 28px 0' }}>
              {/* Header row */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
                <motion.div
                  key={step}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3 }}
                  style={{ display: 'flex', alignItems: 'center', gap: '10px' }}
                >
                  <div style={{
                    width: '38px', height: '38px', borderRadius: '10px',
                    background: `${current.accentColor}18`,
                    border: `1px solid ${current.accentColor}44`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: current.accentColor,
                    boxShadow: `0 0 14px ${current.glowColor}`,
                  }}>
                    {current.icon}
                  </div>
                  <div>
                    <div style={{ fontSize: '10px', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '2px' }}>
                      Step {step + 1} of {steps.length}
                    </div>
                    <h2 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
                      {current.title}
                    </h2>
                  </div>
                </motion.div>

                <button
                  onClick={dismiss}
                  style={{
                    width: '28px', height: '28px', borderRadius: '6px',
                    background: 'rgba(255,255,255,0.06)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    color: 'var(--text-secondary)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    cursor: 'pointer', flexShrink: 0,
                    transition: 'all 0.2s',
                  }}
                  onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.12)'; e.currentTarget.style.color = 'var(--text-primary)'; }}
                  onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.06)'; e.currentTarget.style.color = 'var(--text-secondary)'; }}
                  title="Skip tutorial"
                >
                  <X size={14} />
                </button>
              </div>

              {/* Description */}
              <AnimatePresence mode="wait">
                <motion.p
                  key={`desc-${step}`}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.25 }}
                  style={{
                    fontSize: '14px', lineHeight: 1.65,
                    color: 'var(--text-secondary)',
                    margin: '0 0 20px',
                  }}
                >
                  {current.description}
                </motion.p>
              </AnimatePresence>

              {/* Visual area */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={`visual-${step}`}
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.3 }}
                  style={{
                    background: 'rgba(255,255,255,0.03)',
                    border: '1px solid rgba(255,255,255,0.08)',
                    borderRadius: '10px',
                    padding: '18px',
                    minHeight: '90px',
                    display: 'flex',
                    alignItems: 'center',
                  }}
                >
                  {current.visual}
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Footer */}
            <div style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: '20px 28px 24px',
            }}>
              {/* Step dots */}
              <div style={{ display: 'flex', gap: '6px' }}>
                {steps.map((_, i) => (
                  <motion.button
                    key={i}
                    onClick={() => setStep(i)}
                    animate={{
                      width: i === step ? 20 : 6,
                      background: i === step ? current.accentColor : 'rgba(255,255,255,0.18)',
                    }}
                    transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                    style={{
                      height: '6px',
                      borderRadius: '3px',
                      border: 'none',
                      cursor: 'pointer',
                      padding: 0,
                    }}
                  />
                ))}
              </div>

              {/* Navigation buttons */}
              <div style={{ display: 'flex', gap: '8px' }}>
                {step > 0 && (
                  <button
                    onClick={prev}
                    style={{
                      display: 'flex', alignItems: 'center', gap: '5px',
                      padding: '7px 14px', borderRadius: '7px',
                      background: 'rgba(255,255,255,0.05)',
                      border: '1px solid rgba(255,255,255,0.12)',
                      color: 'var(--text-secondary)',
                      fontSize: '13px', fontWeight: 500,
                      cursor: 'pointer', transition: 'all 0.2s',
                    }}
                    onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.1)'; e.currentTarget.style.color = 'var(--text-primary)'; }}
                    onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; e.currentTarget.style.color = 'var(--text-secondary)'; }}
                  >
                    <ChevronLeft size={14} /> Back
                  </button>
                )}
                <motion.button
                  onClick={next}
                  whileTap={{ scale: 0.96 }}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '5px',
                    padding: '7px 18px', borderRadius: '7px',
                    background: current.accentColor,
                    border: 'none',
                    color: '#0D1117',
                    fontSize: '13px', fontWeight: 700,
                    cursor: 'pointer',
                    boxShadow: `0 0 16px ${current.glowColor}`,
                    transition: 'box-shadow 0.3s ease, background 0.3s ease',
                  }}
                >
                  {step < steps.length - 1 ? (<>Next <ChevronRight size={14} /></>) : 'Get Started →'}
                </motion.button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
