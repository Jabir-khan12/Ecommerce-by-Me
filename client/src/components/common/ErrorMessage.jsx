import { HiExclamationCircle } from 'react-icons/hi';
import Button from './Button';

const ErrorMessage = ({ message = 'Something went wrong', onRetry }) => {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
      <HiExclamationCircle className="h-12 w-12 text-danger-500 mb-4" />
      <p className="text-secondary-600 mb-4">{message}</p>
      {onRetry && (
        <Button variant="outline" onClick={onRetry}>
          Try Again
        </Button>
      )}
    </div>
  );
};

export default ErrorMessage;
