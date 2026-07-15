import { useEffect, useRef } from 'react';
import { useTestStore } from '../store/useTestStore';
import { cn } from '../utils/cn';

export function TypingArea() {
  const { text, userInput, handleInput, appendMoreText, status, resetTest } = useTestStore();
  const inputRef = useRef<HTMLInputElement>(null);
  
  // Focus management
  useEffect(() => {
    // Focus on mount (with a small delay to avoid React Router focus stealing)
    setTimeout(() => {
      inputRef.current?.focus();
    }, 50);

    const handleKeyDown = (e: KeyboardEvent) => {
      // Prevent scrolling when pressing space
      if (e.key === ' ' && e.target === document.body) {
        e.preventDefault();
      }
      
      // Focus input on any key press if we're not already focused
      if (document.activeElement !== inputRef.current && e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
        inputRef.current?.focus();
      }

      // Restart on Tab
      if (e.key === 'Tab') {
        e.preventDefault();
        resetTest();
        inputRef.current?.focus();
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [resetTest]);

  // Keep caret in view
  useEffect(() => {
    const caret = document.getElementById('active-caret');
    const container = document.getElementById('typing-container');
    if (caret && container) {
      const caretRect = caret.getBoundingClientRect();
      const containerRect = container.getBoundingClientRect();
      
      const offset = caretRect.top - containerRect.top;
      // If caret is too low, scroll down. If too high, scroll up.
      if (offset > 90 || offset < 20) {
        container.scrollTop += (offset - 50); 
      }
    }
  }, [userInput.length]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVal = e.target.value;
    
    // Prevent backspacing previous words (optional strict mode logic, simplified here)
    if (newVal.length < userInput.length) {
      // Just handle standard deletion for now
      handleInput(newVal, 'Backspace', '', false, newVal.length);
      return;
    }

    const charIndex = newVal.length - 1;
    const typedChar = newVal[charIndex];
    const expectedChar = text[charIndex];
    const isCorrect = typedChar === expectedChar;

    handleInput(newVal, typedChar, expectedChar, isCorrect, charIndex);

    // Infinite scroll trigger: append more text when we reach 80% of current text length
    if (newVal.length > text.length * 0.8) {
      appendMoreText();
    }
  };

  // Split text into characters for rendering
  const chars = text.split('');
  
  return (
    <div className="w-full relative min-h-[160px] text-3xl font-mono leading-relaxed group outline-none" onClick={() => inputRef.current?.focus()}>
      
      {/* Hidden Input for capturing keystrokes */}
      <input
        id="typing-input"
        ref={inputRef}
        type="text"
        value={userInput}
        onChange={handleChange}
        disabled={status === 'completed'}
        className="fixed top-1/2 left-1/2 w-1 h-1 opacity-0 pointer-events-none -z-10"
        autoComplete="off"
        autoCapitalize="off"
        autoCorrect="off"
        spellCheck="false"
      />

      <div className={cn(
        "relative transition-all duration-300 pointer-events-none whitespace-pre-wrap break-words select-none",
        status === 'completed' && "opacity-50 blur-[2px]"
      )}>
        {chars.map((char, index) => {
          let state: 'untyped' | 'correct' | 'incorrect' = 'untyped';
          
          if (index < userInput.length) {
            state = userInput[index] === char ? 'correct' : 'incorrect';
          }

          const isCurrentChar = index === userInput.length;

          return (
            <span key={index} className="relative inline-block">
              <span
                className={cn(
                  "transition-colors duration-100",
                  state === 'untyped' && "text-slate-500",
                  state === 'correct' && (char === ' ' ? "" : "text-slate-200"),
                  state === 'incorrect' && "text-red-400 bg-red-950/50 rounded-sm"
                )}
              >
                {char === ' ' && state === 'incorrect' ? '␣' : char}
              </span>
              
              {/* Active Caret */}
              {isCurrentChar && status !== 'completed' && (
                <span id="active-caret" className="absolute -left-[1px] top-[10%] h-[80%] w-[3px] bg-brand-400 animate-pulse shadow-[0_0_8px_rgba(14,165,233,0.8)] rounded-full z-10" />
              )}
            </span>
          );
        })}
      </div>
      
      {/* Out of focus overlay */}
      <div className={cn(
        "absolute inset-0 bg-surface-950/80 backdrop-blur-sm flex flex-col items-center justify-center transition-opacity duration-300 z-20",
        "opacity-0 pointer-events-none group-focus-within:opacity-0",
        status !== 'completed' && "opacity-100"
      )}>
        <div className="flex flex-col items-center gap-2 group-focus-within:hidden">
          <span className="text-brand-400 font-bold uppercase tracking-widest text-sm">Paused</span>
          <p className="text-xl text-slate-300 font-sans">
            Click here or press any key to focus
          </p>
        </div>
      </div>
    </div>
  );
}
