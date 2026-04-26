"use client";

import React from 'react';
import { ActionType } from '../hooks/useCodeLens';
import { BookOpen, FileSearch, ShieldAlert, Sparkles, Wrench } from 'lucide-react';

interface ActionMenuProps {
  onAction: (action: ActionType) => void;
  isLoading: boolean;
}

export default function ActionMenu({ onAction, isLoading }: ActionMenuProps) {
  const actions: { id: ActionType; label: string; icon: React.ReactNode }[] = [
    { id: 'EXPLAIN_HIGH_LEVEL', label: 'High Level', icon: <BookOpen size={16} /> },
    { id: 'EXPLAIN_DETAILED', label: 'Detailed', icon: <FileSearch size={16} /> },
    { id: 'CHECK_CODE', label: 'Check Code', icon: <ShieldAlert size={16} /> },
    { id: 'REFACTOR_OPTIMIZE', label: 'Optimize', icon: <Sparkles size={16} /> },
    { id: 'REFACTOR_SIMPLIFY', label: 'Simplify', icon: <Wrench size={16} /> },
  ];

  return (
    <div style={{
      display: 'flex',
      gap: '12px',
      padding: '16px',
      borderTop: '1px solid var(--border-subtle)',
      backgroundColor: 'rgba(13, 17, 23, 0.8)',
      backdropFilter: 'blur(10px)',
      overflowX: 'auto'
    }}>
      {actions.map((action) => (
        <button
          key={action.id}
          onClick={() => onAction(action.id)}
          disabled={isLoading}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '8px 16px',
            borderRadius: '6px',
            backgroundColor: 'var(--bg-pane)',
            border: '1px solid var(--border-subtle)',
            color: 'var(--text-primary)',
            fontSize: '13px',
            fontWeight: '500',
            transition: 'all 0.2s ease',
            cursor: isLoading ? 'not-allowed' : 'pointer',
            opacity: isLoading ? 0.5 : 1,
            whiteSpace: 'nowrap'
          }}
          onMouseEnter={(e) => {
            if (!isLoading) {
              e.currentTarget.style.backgroundColor = 'rgba(224, 176, 255, 0.1)';
              e.currentTarget.style.borderColor = 'rgba(224, 176, 255, 0.3)';
              e.currentTarget.style.boxShadow = 'var(--lavender-glow)';
              e.currentTarget.style.color = 'var(--accent-lavender)';
            }
          }}
          onMouseLeave={(e) => {
            if (!isLoading) {
              e.currentTarget.style.backgroundColor = 'var(--bg-pane)';
              e.currentTarget.style.borderColor = 'var(--border-subtle)';
              e.currentTarget.style.boxShadow = 'none';
              e.currentTarget.style.color = 'var(--text-primary)';
            }
          }}
        >
          {action.icon}
          {action.label}
        </button>
      ))}
    </div>
  );
}
