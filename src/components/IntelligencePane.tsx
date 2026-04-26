"use client";

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Message } from '../hooks/useCodeLens';
import { Loader2, Trash2, RefreshCw, AlertTriangle, ExternalLink, Copy, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

// Rate-limit card with live countdown
const RateLimitCard = ({ retryAfterSeconds, onRetry }: { retryAfterSeconds?: number; onRetry?: () => void }) => {
  const [remaining, setRemaining] = useState(retryAfterSeconds ?? 0);
  const [canRetry, setCanRetry] = useState(!retryAfterSeconds || retryAfterSeconds <= 0);

  useEffect(() => {
    if (!retryAfterSeconds || retryAfterSeconds <= 0) { setCanRetry(true); return; }
    const interval = setInterval(() => {
      setRemaining(prev => {
        if (prev <= 1) { clearInterval(interval); setCanRetry(true); return 0; }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [retryAfterSeconds]);

  return (
    <div style={{
      alignSelf: 'flex-start',
      maxWidth: '88%',
      borderRadius: '10px',
      background: 'rgba(255, 160, 50, 0.07)',
      border: '1px solid rgba(255, 160, 50, 0.3)',
      overflow: 'hidden',
    }}>
      {/* Top banner */}
      <div style={{
        padding: '10px 14px',
        background: 'rgba(255, 160, 50, 0.12)',
        borderBottom: '1px solid rgba(255, 160, 50, 0.2)',
        display: 'flex', alignItems: 'center', gap: '8px',
      }}>
        <AlertTriangle size={15} color="#ffaa33" />
        <span style={{ color: '#ffaa33', fontSize: '12px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
          API Quota Exceeded
        </span>
      </div>

      <div style={{ padding: '14px 16px' }}>
        <p style={{ color: 'var(--text-secondary)', fontSize: '13px', lineHeight: 1.6, margin: '0 0 12px' }}>
          You've hit the <strong style={{ color: 'var(--text-primary)' }}>free-tier daily limit</strong> (20 requests/day) for the Gemini API.
        </p>

        {!canRetry && remaining > 0 && (
          <div style={{
            display: 'flex', alignItems: 'center', gap: '10px',
            padding: '8px 12px', borderRadius: '7px',
            background: 'rgba(255, 160, 50, 0.08)',
            border: '1px solid rgba(255, 160, 50, 0.2)',
            marginBottom: '12px'
          }}>
            <div style={{ fontVariantNumeric: 'tabular-nums', color: '#ffaa33', fontSize: '20px', fontWeight: 700, minWidth: '42px' }}>
              {String(Math.floor(remaining / 60)).padStart(2, '0')}:{String(remaining % 60).padStart(2, '0')}
            </div>
            <span style={{ color: 'var(--text-secondary)', fontSize: '12px' }}>until you can retry</span>
          </div>
        )}

        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <AnimatePresence>
            {canRetry && onRetry && (
              <motion.button
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                onClick={onRetry}
                style={{
                  display: 'flex', alignItems: 'center', gap: '6px',
                  padding: '7px 14px', borderRadius: '7px',
                  background: 'rgba(178, 255, 5, 0.12)',
                  border: '1px solid rgba(178, 255, 5, 0.35)',
                  color: '#B2FF05', fontSize: '12px', fontWeight: 600,
                  cursor: 'pointer',
                  boxShadow: '0 0 12px rgba(178, 255, 5, 0.15)',
                }}
              >
                <RefreshCw size={13} /> Retry Now
              </motion.button>
            )}
          </AnimatePresence>
          <a
            href="https://ai.dev/rate-limit"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'flex', alignItems: 'center', gap: '5px',
              padding: '7px 14px', borderRadius: '7px',
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(255,255,255,0.1)',
              color: 'var(--text-secondary)', fontSize: '12px', fontWeight: 500,
              textDecoration: 'none',
            }}
          >
            <ExternalLink size={12} /> View Usage
          </a>
        </div>
      </div>
    </div>
  );
};

const MarkdownComponents = {
  code({ node, inline, className, children, ...props }: any) {
    const match = /language-(\w+)/.exec(className || '');
    const [copied, setCopied] = useState(false);

    const handleCopy = () => {
      navigator.clipboard.writeText(String(children).replace(/\n$/, ''));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    };

    if (!inline && match) {
      return (
        <div style={{ position: 'relative', marginTop: '12px', marginBottom: '12px' }}>
          <div style={{
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            background: 'rgba(255,255,255,0.05)', padding: '6px 12px',
            borderTopLeftRadius: '6px', borderTopRightRadius: '6px',
            borderBottom: '1px solid rgba(255,255,255,0.1)'
          }}>
            <span style={{ fontSize: '11px', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>{match[1]}</span>
            <button
              onClick={handleCopy}
              style={{
                display: 'flex', alignItems: 'center', gap: '4px',
                background: 'none', border: 'none', color: copied ? '#B2FF05' : 'var(--text-secondary)',
                fontSize: '11px', cursor: 'pointer', transition: 'color 0.2s'
              }}
            >
              {copied ? <Check size={12} /> : <Copy size={12} />}
              {copied ? 'Copied!' : 'Copy Code'}
            </button>
          </div>
          <code className={className} {...props} style={{ 
            display: 'block', padding: '12px', background: 'rgba(0,0,0,0.3)', 
            borderBottomLeftRadius: '6px', borderBottomRightRadius: '6px',
            overflowX: 'auto', fontSize: '13px'
          }}>
            {children}
          </code>
        </div>
      );
    }
    return <code className={className} {...props} style={{ background: 'rgba(255,255,255,0.1)', padding: '2px 4px', borderRadius: '4px', fontSize: '0.9em' }}>{children}</code>;
  },
  li({ children, ...props }: any) {
    const text = React.Children.toArray(children).join('').toLowerCase();
    let markerColor = 'var(--text-secondary)';
    let bgColor = 'transparent';
    let borderColor = 'transparent';

    if (text.includes('critical error') || text.includes('bug') || text.includes('issue')) {
      markerColor = '#ff6b6b';
      bgColor = 'rgba(255, 107, 107, 0.1)';
      borderColor = 'rgba(255, 107, 107, 0.2)';
    } else if (text.includes('optimization') || text.includes('optimized') || text.includes('suggestion')) {
      markerColor = '#B2FF05';
      bgColor = 'rgba(178, 255, 5, 0.1)';
      borderColor = 'rgba(178, 255, 5, 0.2)';
    }

    return (
      <li {...props} style={{ 
        marginBottom: '8px', 
        padding: bgColor !== 'transparent' ? '6px 10px' : '0',
        background: bgColor,
        border: `1px solid ${borderColor}`,
        borderRadius: '6px',
        color: 'var(--text-primary)'
      }}>
        <span style={{ color: markerColor, marginRight: '8px' }}>•</span>
        {children}
      </li>
    );
  }
};

const TypewriterText = ({ content, speed = 15, onComplete }: { content: string; speed?: number; onComplete?: () => void }) => {
  const [displayedContent, setDisplayedContent] = useState('');
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    setDisplayedContent('');
    setCurrentIndex(0);
  }, [content]);

  useEffect(() => {
    if (currentIndex < content.length) {
      const timeout = setTimeout(() => {
        setDisplayedContent(prev => prev + content[currentIndex]);
        setCurrentIndex(prev => prev + 1);
      }, speed);
      return () => clearTimeout(timeout);
    } else if (onComplete) {
      onComplete();
    }
  }, [currentIndex, content, speed, onComplete]);

  return (
    <div className="markdown-body" style={{ whiteSpace: 'normal', width: '100%' }}>
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={MarkdownComponents}>
        {displayedContent}
      </ReactMarkdown>
    </div>
  );
};

interface IntelligencePaneProps {
  messages: Message[];
  isLoading: boolean;
  onClear?: () => void;
  onRetry?: () => void;
}

export default function IntelligencePane({ messages, isLoading, onClear, onRetry }: IntelligencePaneProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
      backgroundColor: 'transparent',
      fontFamily: 'var(--font-inter), sans-serif',
      overflow: 'hidden' // Main container shouldn't scroll
    }}>
      {/* Fixed Header */}
      <div style={{ padding: '24px 24px 0 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <h2 style={{
          fontSize: '14px',
          fontWeight: '600',
          color: 'var(--accent-lavender)',
          textTransform: 'uppercase',
          letterSpacing: '1px',
          marginBottom: '24px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <span style={{
            width: '8px',
            height: '8px',
            borderRadius: '50%',
            backgroundColor: 'var(--accent-cyberlime)',
            boxShadow: 'var(--neon-glow)',
            animation: 'pulse-dot 2s infinite ease-in-out'
          }}></span>
          <style>{`
            @keyframes pulse-dot {
              0% { opacity: 1; box-shadow: 0 0 10px var(--accent-cyberlime); }
              50% { opacity: 0.4; box-shadow: 0 0 2px var(--accent-cyberlime); }
              100% { opacity: 1; box-shadow: 0 0 10px var(--accent-cyberlime); }
            }
          `}</style>
          Intelligence Terminal
        </h2>
        {onClear && messages.length > 0 && (
          <button
            onClick={onClear}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '6px 12px',
              borderRadius: '6px',
              backgroundColor: 'rgba(255, 100, 100, 0.1)',
              border: '1px solid rgba(255, 100, 100, 0.2)',
              color: '#ff6b6b',
              fontSize: '12px',
              fontWeight: '500',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(255, 100, 100, 0.2)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(255, 100, 100, 0.1)';
            }}
            title="Clear Chat"
          >
            <Trash2 size={14} />
            Clear
          </button>
        )}
      </div>

      {/* Scrollable Message List */}
      <div 
        ref={scrollContainerRef}
        style={{ 
          flex: 1, 
          display: 'flex', 
          flexDirection: 'column', 
          gap: '20px', 
          overflowY: 'auto', 
          padding: '0 24px 24px 24px',
          scrollBehavior: 'smooth'
        }}
      >
        {messages.map((msg, index) => (
          <motion.div
            key={msg.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            {/* Rate-limit messages get a special card */}
            {msg.isRateLimit ? (
              <RateLimitCard retryAfterSeconds={msg.retryAfterSeconds} onRetry={onRetry} />
            ) : (
              <div style={{
                alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
                maxWidth: '85%',
                padding: '16px',
                borderRadius: '8px',
                backgroundColor: msg.role === 'user' ? 'rgba(224, 176, 255, 0.1)' : 'var(--bg-pane)',
                border: msg.role === 'user' ? '1px solid rgba(224, 176, 255, 0.2)' : '1px solid var(--border-subtle)',
                boxShadow: msg.role === 'user' ? 'var(--lavender-glow)' : 'none',
                color: 'var(--text-primary)',
                lineHeight: 1.6,
                fontSize: '14px',
                display: 'flex',
              }}>
                {msg.role === 'assistant' && index === messages.length - 1 ? (
                  <TypewriterText content={msg.content} onComplete={scrollToBottom} />
                ) : (
                  <div className={msg.role === 'assistant' ? 'markdown-body' : ''} style={{ whiteSpace: msg.role === 'user' ? 'pre-wrap' : 'normal' }}>
                    {msg.role === 'assistant' ? (
                      <ReactMarkdown remarkPlugins={[remarkGfm]} components={MarkdownComponents}>{msg.content}</ReactMarkdown>
                    ) : (
                      msg.content
                    )}
                  </div>
                )}
              </div>
            )}
          </motion.div>
        ))}

        {isLoading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            style={{
              alignSelf: 'flex-start',
              padding: '16px',
              borderRadius: '8px',
              backgroundColor: 'var(--bg-pane)',
              border: '1px solid var(--border-subtle)',
              color: 'var(--accent-cyberlime)',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}
          >
            <Loader2 size={16} className="animate-spin" style={{ animation: 'spin 2s linear infinite' }} />
            <style>{`
              @keyframes spin {
                from { transform: rotate(0deg); }
                to { transform: rotate(360deg); }
              }
            `}</style>
            Analyzing...
          </motion.div>
        )}
        
        {/* Invisible element to anchor the scroll */}
        <div ref={messagesEndRef} style={{ height: '1px' }} />
      </div>
    </div>
  );
}
