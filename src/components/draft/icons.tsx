import * as React from 'react';
import { cn } from '@/lib/utils';
import { Shield } from 'lucide-react';
import type { Position } from '@/types';

const PositionIcon = ({
  position,
  className,
}: {
  position: Position;
  className?: string;
}) => {
  const iconProps = {
    className: cn('size-5', className),
  };

  const LetterIcon = ({ letter }: { letter: string }) => (
    <svg
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
      {...iconProps}
    >
      <circle cx="10" cy="10" r="9" stroke="currentColor" strokeWidth="1.5" fill="none" />
      <text
        x="50%"
        y="50%"
        dominantBaseline="middle"
        textAnchor="middle"
        fontSize="10"
        fontWeight="bold"
        fill="currentColor"
      >
        {letter}
      </text>
    </svg>
  );

  switch (position) {
    case 'QB':
      return <LetterIcon letter="Q" />;
    case 'RB':
      return <LetterIcon letter="R" />;
    case 'WR':
      return <LetterIcon letter="W" />;
    case 'TE':
      return <LetterIcon letter="T" />;
    case 'K':
      return <LetterIcon letter="K" />;
    case 'DEF':
      return <Shield {...iconProps} />;
    case 'LB':
      return <LetterIcon letter="L" />;
    case 'DL':
        return <LetterIcon letter="D" />;
    case 'DB':
        return <LetterIcon letter="B" />;
    default:
      return null;
  }
};

export { PositionIcon };
