import { clsx } from 'clsx';
import { ImSpinner2 } from 'react-icons/im';

const variants = {
  primary: 'btn-primary',
  secondary: 'btn-secondary',
  accent: 'btn-accent',
  outline: 'btn-outline',
  danger: 'btn-danger',
  ghost: 'btn-ghost',
};

const sizes = {
  sm: 'btn-sm',
  md: '',
  lg: 'btn-lg',
};

const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  disabled = false,
  className = '',
  type = 'button',
  ...props
}) => {
  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      className={clsx('btn', variants[variant], sizes[size], className)}
      {...props}
    >
      {isLoading && <ImSpinner2 className="animate-spin h-4 w-4" />}
      {children}
    </button>
  );
};

export default Button;
