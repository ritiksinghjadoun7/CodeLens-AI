"use client";

import React from 'react';
import CodeEditorPane from '../components/CodeEditorPane';
import IntelligencePane from '../components/IntelligencePane';
import ActionMenu from '../components/ActionMenu';
import OnboardingTutorial from '../components/OnboardingTutorial';
import { useCodeLens } from '../hooks/useCodeLens';
import { Play, HelpCircle } from 'lucide-react';

export default function Home() {
  const {
    code,
    setCode,
    setSelectedText,
    messages,
    isLoading,
    handleAnalyze,
    retryAnalyze,
    clearMessages,
    handleDryRun
  } = useCodeLens();

  const [showOnboarding, setShowOnboarding] = React.useState(false);

  return (
    <main style={{
      display: 'flex',
      height: '100vh',
      width: '100vw',
      overflow: 'hidden',
      backgroundColor: 'var(--bg-midnight)'
    }}>
      <OnboardingTutorial forceVisible={showOnboarding} onDismiss={() => setShowOnboarding(false)} />
      {/* Left Pane - Code Editor & Action Menu */}
      <section style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        borderRight: '1px solid var(--border-subtle)',
        position: 'relative',
        minHeight: 0
      }}>
        <div style={{
          padding: '16px 24px',
          borderBottom: '1px solid var(--border-subtle)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          backgroundColor: 'rgba(13, 17, 23, 0.8)',
          backdropFilter: 'blur(10px)',
          zIndex: 10
        }}>
          <h1 style={{
            fontSize: '18px',
            fontWeight: '600',
            color: 'var(--text-primary)',
            letterSpacing: '0.5px'
          }}>
            CodeLens <span style={{ color: 'var(--accent-cyberlime)' }}>AI</span>
          </h1>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <button
              onClick={() => setShowOnboarding(true)}
              style={{
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                width: '32px', height: '32px',
                borderRadius: '6px',
                backgroundColor: 'var(--bg-pane)',
                border: '1px solid var(--border-subtle)',
                color: 'var(--text-secondary)',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.color = 'var(--text-primary)';
                e.currentTarget.style.borderColor = 'rgba(255,255,255,0.25)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = 'var(--text-secondary)';
                e.currentTarget.style.borderColor = 'var(--border-subtle)';
              }}
              title="Show tutorial"
            >
              <HelpCircle size={15} />
            </button>
            <button
              id="tour-dry-run"
              onClick={handleDryRun}
              disabled={isLoading}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                padding: '6px 12px',
                borderRadius: '6px',
                backgroundColor: 'var(--bg-pane)',
                border: '1px solid var(--border-subtle)',
                color: 'var(--accent-cyberlime)',
                fontSize: '12px',
                fontWeight: '500',
                cursor: isLoading ? 'not-allowed' : 'pointer',
                opacity: isLoading ? 0.5 : 1,
                transition: 'all 0.2s ease',
              }}
              onMouseEnter={(e) => {
                if (!isLoading) {
                  e.currentTarget.style.backgroundColor = 'rgba(178, 255, 5, 0.1)';
                  e.currentTarget.style.borderColor = 'rgba(178, 255, 5, 0.3)';
                }
              }}
              onMouseLeave={(e) => {
                if (!isLoading) {
                  e.currentTarget.style.backgroundColor = 'var(--bg-pane)';
                  e.currentTarget.style.borderColor = 'var(--border-subtle)';
                }
              }}
              title="Dry Run Sample Code"
            >
              <Play size={14} />
              Dry Run
            </button>
          </div>
        </div>

        <div id="tour-editor" style={{ flex: 1, position: 'relative', minHeight: 0 }}>
          <CodeEditorPane
            code={code}
            onChange={(val) => setCode(val || '')}
            onExplainSegment={(action, segment) => handleAnalyze(action, segment)}
            setSelectedText={setSelectedText}
          />
        </div>

        <div id="tour-actions">
          <ActionMenu onAction={(action) => handleAnalyze(action)} isLoading={isLoading} />
        </div>
      </section>

      {/* Right Pane - Intelligence Terminal */}
      <section style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        minHeight: 0
      }}>
        {/* Subtle grid background for the terminal */}
        <div style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: 'linear-gradient(var(--border-subtle) 1px, transparent 1px), linear-gradient(90deg, var(--border-subtle) 1px, transparent 1px)',
          backgroundSize: '30px 30px',
          opacity: 0.1,
          pointerEvents: 'none'
        }}></div>

        <div id="tour-intelligence" style={{ flex: 1, position: 'relative', zIndex: 1, minHeight: 0 }}>
          <IntelligencePane messages={messages} isLoading={isLoading} onClear={clearMessages} onRetry={retryAnalyze} />
        </div>
      </section>
    </main>
  );
}
