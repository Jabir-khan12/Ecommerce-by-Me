import { forwardRef } from 'react';
import { clsx } from 'clsx';

const Input = forwardRef(
  ({ label, error, className = '', type = 'text', ...props }, ref) => {
    return (
      <div className="w-full">
        {label && (
          <label className="label" htmlFor={props.id || props.name}>
            {label}
          </label>
        )}
        <input
          ref={ref}
          type={type}
          className={clsx(error ? 'input-error' : 'input', className)}
          {...props}
        />
        {error && (
          <p className="mt-1 text-sm text-danger-500">{error}</p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';
export default Input;
