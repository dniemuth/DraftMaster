
import * as React from 'react';
import { cn } from '@/lib/utils';

export const Draft = ({className}: {className?: string}) => (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("lucide lucide-draft", className)}
    >
      <path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-1.93a2 2 0 0 1-1.66-.9l-.82-1.2a2 2 0 0 0-3.18 0l-.82 1.2a2 2 0 0 1-1.66.9H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2Z" />
      <path d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z" />
    </svg>
  );
