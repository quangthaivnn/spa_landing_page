import React, { createContext, useContext, useState, useCallback } from 'react';
import { ProcessingOverlay } from '../components/ui/FeedbackUI';

interface ProcessingContextType {
  setIsProcessing: (value: boolean) => void;
  setProcessingMessage: (message: string) => void;
  // A helper function to wrap async operations
  withProcessing: <T>(fn: () => Promise<T>, message?: string) => Promise<T>;
}

const ProcessingContext = createContext<ProcessingContextType | undefined>(undefined);

export const ProcessingProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [message, setMessage] = useState('Đang xử lý...');

  const setProcessingMessage = useCallback((msg: string) => {
    setMessage(msg);
  }, []);

  const withProcessing = useCallback(async <T,>(fn: () => Promise<T>, msg?: string): Promise<T> => {
    if (msg) setMessage(msg);
    setIsProcessing(true);
    try {
      return await fn();
    } finally {
      setIsProcessing(false);
      // Reset message after a short delay to avoid flicker if next call doesn't provide one
      setTimeout(() => setMessage('Đang xử lý...'), 300);
    }
  }, []);

  return (
    <ProcessingContext.Provider value={{ setIsProcessing, setProcessingMessage, withProcessing }}>
      {children}
      <ProcessingOverlay isOpen={isProcessing} message={message} />
    </ProcessingContext.Provider>
  );
};

export const useProcessing = () => {
  const context = useContext(ProcessingContext);
  if (context === undefined) {
    throw new Error('useProcessing must be used within a ProcessingProvider');
  }
  return context;
};
