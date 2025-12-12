import React from 'react';

interface StatusMessageProps {
  message: string;
  type: 'success' | 'error' | 'info';
}

export function StatusMessage({ message, type }: StatusMessageProps) {
  return (
    <div className={type}>
      {message}
    </div>
  );
}