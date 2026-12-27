import type { ComponentProps } from 'react';
import './Button.css';

type Props = ComponentProps<'button'> & { variant?: 'primary' | 'secondary' | 'plain' };

export function Button({ variant = 'primary', type = 'button', className = '', ...props }: Props) {
  return <button type={type} className={`button ${variant} ${className}`} {...props} />;
}
