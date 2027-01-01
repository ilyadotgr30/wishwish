import * as Select from '@radix-ui/react-select';
import { Check, ChevronDown, ChevronUp } from 'lucide-react';
import { motion } from 'motion/react';
import type { ReactNode } from 'react';

type Option = { value: string; label: string; short?: string };
type Props = {
  value: string;
  onChange: (value: string) => void;
  label: string;
  options: Option[];
  compact?: boolean;
  icon?: ReactNode;
  disabled?: boolean;
};

export function Dropdown({ label, value, onChange, options, compact, icon, disabled }: Props) {
  const selected = options.find((item) => item.value === value);
  return (
    <Select.Root value={value} onValueChange={onChange} disabled={disabled}>
      <Select.Trigger
        aria-label={`${label}: ${selected?.label ?? ''}`}
        className={`group flex items-center justify-between gap-1.5 font-bold text-sm ${compact ? 'rounded-full px-3 min-h-10 bg-white border border-ink/20' : 'field-shell min-h-11 min-w-0 px-2 text-[13px] sm:px-3 sm:text-sm'}`}
      >
        {icon}
        <Select.Value>{selected?.short ?? selected?.label}</Select.Value>
        <Select.Icon>
          <ChevronDown
            size={16}
            className="transition-transform group-data-[state=open]:rotate-180"
          />
        </Select.Icon>
      </Select.Trigger>
      <Select.Portal>
        <Select.Content
          position="popper"
          sideOffset={7}
          collisionPadding={12}
          align={compact ? 'end' : 'start'}
          asChild
        >
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.14 }}
            className="z-80 min-w-[max(130px,var(--radix-select-trigger-width))] max-h-[min(260px,var(--radix-select-content-available-height))] rounded-2xl bg-white border-[1.5px] border-ink shadow-stamp overflow-hidden"
          >
            <Select.ScrollUpButton className="flex justify-center py-1">
              <ChevronUp size={16} />
            </Select.ScrollUpButton>
            <Select.Viewport className="p-1">
              {options.map((item) => (
                <Select.Item
                  key={item.value}
                  value={item.value}
                  className="flex justify-between items-center px-3 py-2.5 gap-2 cursor-pointer text-sm font-semibold rounded-xl outline-none data-[state=checked]:bg-butter data-[highlighted]:bg-ice"
                >
                  <Select.ItemText>{item.label}</Select.ItemText>
                  <Select.ItemIndicator>
                    <Check size={16} />
                  </Select.ItemIndicator>
                </Select.Item>
              ))}
            </Select.Viewport>
            <Select.ScrollDownButton className="flex justify-center py-1">
              <ChevronDown size={16} />
            </Select.ScrollDownButton>
          </motion.div>
        </Select.Content>
      </Select.Portal>
    </Select.Root>
  );
}
