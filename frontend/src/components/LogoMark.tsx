/*
 * Libre WebUI
 * Copyright (C) 2025 Kroonen AI, Inc.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at:
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

import React from 'react';
import { cn } from '@/utils';

interface LogoMarkProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  /**
   * Accessible name. Pass null where the mark sits beside text that already
   * names the product, so it is not announced twice.
   */
  label?: string | null;
}

const MARK_SIZE: Record<NonNullable<LogoMarkProps['size']>, string> = {
  sm: 'h-6 w-6',
  md: 'h-8 w-8',
  lg: 'h-12 w-12',
};

/**
 * The SOVRANO mark, inlined from Sovrano.svg.
 */
export const LogoMark: React.FC<LogoMarkProps> = ({
  className,
  size = 'md',
  label = 'SOVRANO',
}) => {
  return (
    <svg
      viewBox='24 15 52 63'
      className={cn('shrink-0', MARK_SIZE[size], className)}
      role={label ? 'img' : 'presentation'}
      aria-label={label ?? undefined}
      aria-hidden={label ? undefined : true}
      focusable='false'
    >
      <path d='M24 15 L50 78 L76 15 L64 15 L50 49 L36 15Z' fill='#a71930' />
      <path d='M44 15 H56 L50 30Z' fill='#eeeeee' />
    </svg>
  );
};
