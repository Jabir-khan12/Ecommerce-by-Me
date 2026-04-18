import { clsx } from 'clsx';

const variants = {
  primary: 'badge-primary',
  success: 'badge-success',
  danger: 'badge-danger',
  warning: 'badge-warning',
  info: 'bg-blue-100 text-blue-700',
  default: 'bg-secondary-100 text-secondary-700',
};

const Badge = ({ children, variant = 'default', className = '' }) => {
  return (
    <span className={clsx('badge', variants[variant], className)}>
      {children}
    </span>
  );
};

export default Badge;
