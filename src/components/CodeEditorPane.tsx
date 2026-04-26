"use client";

import React, { useRef, useState, useEffect } from 'react';
import Editor, { useMonaco, OnMount } from '@monaco-editor/react';
import { ActionType } from '../hooks/useCodeLens';

interface CodeEditorPaneProps {
  code: string;
  onChange: (code: string | undefined) => void;
  onExplainSegment: (action: ActionType, segmentContext: string) => void;
  setSelectedText: (selection: { text: string; start: number; end: number } | null) => void;
}

export default function CodeEditorPane({ code, onChange, onExplainSegment, setSelectedText }: CodeEditorPaneProps) {
  const monaco = useMonaco();
  const editorRef = useRef<any>(null);
  const [tooltipPos, setTooltipPos] = useState<{ top: number; left: number } | null>(null);
  const [currentSelectionStr, setCurrentSelectionStr] = useState<string>('');

  useEffect(() => {
    if (monaco) {
      monaco.editor.defineTheme('midnight-graphite', {
        base: 'vs-dark',
        inherit: true,
        rules: [
          { token: '', background: '0D1117' },
          // Add some custom token colors if needed
        ],
        colors: {
          'editor.background': '#0D1117',
          'editor.lineHighlightBackground': '#1A202C',
          'editorLineNumber.foreground': '#4B5563',
          'editor.selectionBackground': '#2A1F3D', // Subtle purple selection
        }
      });
      monaco.editor.setTheme('midnight-graphite');
    }
  }, [monaco]);

  const handleEditorMount: OnMount = (editor, monaco) => {
    editorRef.current = editor;

    editor.onDidChangeCursorSelection((e: any) => {
      const selection = e.selection;
      const model = editor.getModel();
      
      if (!selection.isEmpty() && model) {
        const selectedText = model.getValueInRange(selection);
        setCurrentSelectionStr(selectedText);
        
        // Calculate offset (start and end characters)
        const startOffset = model.getOffsetAt(selection.getStartPosition());
        const endOffset = model.getOffsetAt(selection.getEndPosition());
        setSelectedText({ text: selectedText, start: startOffset, end: endOffset });

        // Calculate position for tooltip
        const position = editor.getScrolledVisiblePosition(selection.getEndPosition());
        if (position) {
          setTooltipPos({ top: position.top + 30, left: position.left });
        }
      } else {
        setTooltipPos(null);
        setSelectedText(null);
      }
    });
  };

  const handleExplainClick = () => {
    if (currentSelectionStr) {
      onExplainSegment('EXPLAIN_SEGMENT', currentSelectionStr);
      // setTooltipPos(null); // Optional: hide after click
    }
  };

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      <Editor
        height="100%"
        defaultLanguage="python"
        value={code}
        onChange={onChange}
        onMount={handleEditorMount}
        options={{
          minimap: { enabled: false },
          fontSize: 14,
          fontFamily: 'var(--font-jetbrains-mono), monospace',
          padding: { top: 20 },
          scrollBeyondLastLine: false,
          cursorBlinking: 'smooth',
          smoothScrolling: true,
          renderLineHighlight: 'all',
        }}
      />
      {tooltipPos && (
        <div
          onClick={handleExplainClick}
          className="glass-pane"
          style={{
            position: 'absolute',
            top: tooltipPos.top,
            left: tooltipPos.left,
            padding: '6px 12px',
            borderRadius: '6px',
            color: 'var(--accent-cyberlime)',
            fontSize: '12px',
            fontWeight: '600',
            cursor: 'pointer',
            zIndex: 10,
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            boxShadow: 'var(--neon-glow)',
            transform: 'translate(-50%, 0)', // Center above the end position somewhat
          }}
        >
          <span style={{ fontSize: '14px' }}>[?]</span> Explain this segment
        </div>
      )}
    </div>
  );
}
