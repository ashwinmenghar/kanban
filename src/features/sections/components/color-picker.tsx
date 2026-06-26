'use client';

import { Check } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import { SECTION_COLORS } from '@/lib/constants';
import type { SectionColor } from '@/types';

interface ColorPickerProps {
  value: SectionColor;
  onChange: (color: SectionColor) => void;
  trigger: React.ReactNode;
}

export function ColorPicker({ value, onChange, trigger }: ColorPickerProps) {
  return (
    <Popover>
      <PopoverTrigger asChild>{trigger}</PopoverTrigger>
      <PopoverContent className="w-auto p-3" align="start">
        <p className="mb-2 text-xs font-medium text-muted-foreground">Section color</p>
        <div className="grid grid-cols-5 gap-1.5">
          {SECTION_COLORS.map((color) => (
            <button
              key={color.value}
              type="button"
              aria-label={color.label}
              onClick={() => onChange(color.value)}
              className={cn(
                'flex h-8 w-8 items-center justify-center rounded-lg transition-transform hover:scale-110',
                color.swatch,
              )}
            >
              {value === color.value && <Check className="h-4 w-4 text-foreground/70" />}
            </button>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}
