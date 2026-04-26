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
      {actions.map((action) => {
        // Determine color theme based on action type
        const isAction = action.id.includes('REFACTOR') || action.id === 'CHECK_CODE';
        const defaultColor = 'var(--text-primary)';
        const hoverColor = isAction ? '#FF9A3C' : 'var(--accent-lavender)';
        const hoverBg = isAction ? 'rgba(255, 154, 60, 0.1)' : 'rgba(224, 176, 255, 0.1)';
        const hoverBorder = isAction ? 'rgba(255, 154, 60, 0.3)' : 'rgba(224, 176, 255, 0.3)';
        const hoverShadow = isAction ? '0 0 12px rgba(255, 154, 60, 0.2)' : 'var(--lavender-glow)';

        return (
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
              color: defaultColor,
              fontSize: '13px',
              fontWeight: '500',
              transition: 'all 0.2s ease',
              cursor: isLoading ? 'not-allowed' : 'pointer',
              opacity: isLoading ? 0.5 : 1,
              whiteSpace: 'nowrap'
            }}
            onMouseEnter={(e) => {
              if (!isLoading) {
                e.currentTarget.style.backgroundColor = hoverBg;
                e.currentTarget.style.borderColor = hoverBorder;
                e.currentTarget.style.boxShadow = hoverShadow;
                e.currentTarget.style.color = hoverColor;
              }
            }}
            onMouseLeave={(e) => {
              if (!isLoading) {
                e.currentTarget.style.backgroundColor = 'var(--bg-pane)';
                e.currentTarget.style.borderColor = 'var(--border-subtle)';
                e.currentTarget.style.boxShadow = 'none';
                e.currentTarget.style.color = defaultColor;
              }
            }}
          >
            {action.icon}
            {action.label}
          </button>
        );
      })}
    </div>
  );
}
