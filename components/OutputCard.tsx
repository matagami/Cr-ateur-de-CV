import React, { useState } from 'react';
import ReactDOM from 'react-dom/client';
import { CopyIcon, CheckIcon } from './icons';

interface OutputCardProps {
  title: string;
  children: React.ReactNode;
  copyContent?: string;
}

export const OutputCard: React.FC<OutputCardProps> = ({ title, children, copyContent }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    let textToCopy = '';

    if (copyContent) {
        textToCopy = copyContent;
    } else {
        // Fallback to extract text from children if copyContent is not provided
        const el = document.createElement('div');
        if (typeof children === 'string') {
            el.innerHTML = children;
        } else {
            const container = document.createElement('div');
            const root = ReactDOM.createRoot(container);
            root.render(<>{children}</>);
            el.innerHTML = container.innerHTML;
        }
        textToCopy = el.innerText || '';
    }

    navigator.clipboard.writeText(textToCopy).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <div className="bg-card rounded-lg border border-border shadow-lg">
      <div className="flex justify-between items-center p-4 border-b border-border">
        <h3 className="text-lg font-bold text-text-primary">{title}</h3>
        <button
          onClick={handleCopy}
          className="flex items-center space-x-2 px-3 py-1 bg-secondary text-text-secondary rounded-md hover:bg-gray-600 transition-colors duration-200 text-sm"
        >
          {copied ? (
            <>
              <CheckIcon className="w-4 h-4 text-green-400" />
              <span>Copié !</span>
            </>
          ) : (
            <>
              <CopyIcon className="w-4 h-4" />
              <span>Copier</span>
            </>
          )}
        </button>
      </div>
      <div className="p-4 md:p-6">
        {children}
      </div>
    </div>
  );
};