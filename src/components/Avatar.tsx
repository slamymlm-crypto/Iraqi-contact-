import { useState } from 'react';
import { Bookmark, Megaphone, Users } from 'lucide-react';
import { getInitials } from '../utils/chatLogic';
import type { ChatType } from '../types';

interface AvatarProps {
  name: string;
  src?: string;
  color: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  type?: ChatType;
  isOnline?: boolean;
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<AvatarProps['size']>, string> = {
  xs: 'h-7 w-7 text-[11px]',
  sm: 'h-9 w-9 text-xs',
  md: 'h-11 w-11 text-sm',
  lg: 'h-12 w-12 text-base',
  xl: 'h-20 w-20 text-2xl',
};

export function Avatar({
  name,
  src,
  color,
  size = 'md',
  type = 'direct',
  isOnline = false,
  className = '',
}: AvatarProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const showSaved = type === 'saved';
  const showImage = Boolean(src && !imgFailed && !showSaved);

  return (
    <div className={`relative shrink-0 ${className}`}>
      <div
        className={`flex items-center justify-center rounded-full overflow-hidden font-semibold text-white select-none ${SIZE_CLASSES[size]}`}
        style={{ backgroundColor: color }}
      >
        {showSaved ? (
          <Bookmark className={size === 'xl' ? 'h-9 w-9' : 'h-5 w-5'} strokeWidth={2} />
        ) : showImage ? (
          <img
            src={src}
            alt={name}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover"
          />
        ) : type === 'group' ? (
          <Users className={size === 'xl' ? 'h-9 w-9' : size === 'xs' ? 'h-3.5 w-3.5' : 'h-5 w-5'} strokeWidth={2} />
        ) : type === 'channel' ? (
          <Megaphone className={size === 'xl' ? 'h-9 w-9' : size === 'xs' ? 'h-3.5 w-3.5' : 'h-5 w-5'} strokeWidth={2} />
        ) : (
          <span>{getInitials(name)}</span>
        )}
      </div>

      {isOnline && type === 'direct' && (
        <span
          aria-label="متصل الآن"
          className="absolute bottom-0 start-0 h-3 w-3 rounded-full bg-[#4FAE4E] ring-2 ring-white dark:ring-[#17212B]"
        />
      )}
    </div>
  );
}
