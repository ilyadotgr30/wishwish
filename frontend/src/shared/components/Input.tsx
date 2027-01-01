import { Mail } from 'lucide-react';
import { type ComponentProps, type ReactNode, useId } from 'react';

type Base = { label: string; hint?: string; error?: string; icon?: ReactNode };
type Props = Base &
  (
    | (ComponentProps<'input'> & { multiline?: false })
    | (ComponentProps<'textarea'> & { multiline: true })
  );

export function Input({ label, hint, error, icon, ...props }: Props) {
  const id = useId();
  const common = {
    id: props.id ?? id,
    className: `min-w-0 w-full bg-transparent text-base font-medium text-ink placeholder:text-muted/70 focus:outline-none ${props.className ?? ''}`,
    'aria-invalid': !!error,
    'aria-describedby': hint || error ? `${id}-note` : undefined,
  };
  function control() {
    if (props.multiline) {
      const { multiline, ...rest } = props;
      return <textarea {...rest} {...common} className={`${common.className} resize-y`} />;
    }
    const { multiline, ...rest } = props;
    return <input {...rest} {...common} />;
  }
  return (
    <div className="text-left">
      <label htmlFor={common.id} className="block text-sm font-bold mb-1.5">
        {label}
      </label>
      <div className="field-shell">
        {icon && (
          <span className="text-muted shrink-0" aria-hidden>
            {icon}
          </span>
        )}
        {control()}
      </div>
      {(error || hint) && (
        <p
          id={`${id}-note`}
          className={`mt-1.5 text-sm ${error ? 'text-cherry' : 'text-muted'}`}
          role={error ? 'alert' : undefined}
        >
          {error || hint}
        </p>
      )}
    </div>
  );
}

export function EmailInput(props: Base & Omit<ComponentProps<'input'>, 'type'>) {
  return (
    <Input
      autoComplete="email"
      placeholder="name@example.com"
      autoCapitalize="none"
      spellCheck={false}
      {...props}
      type="email"
      inputMode="email"
      icon={<Mail size={19} />}
    />
  );
}
