import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import toast from 'react-hot-toast';
import { useForgotPasswordMutation } from '../../features/auth/authApi';
import { Button, Input } from '../../components/common';

const ForgotPasswordPage = () => {
  const [forgotPassword, { isLoading, isSuccess }] = useForgotPasswordMutation();
  const { register, handleSubmit, formState: { errors } } = useForm();

  const onSubmit = async (data) => {
    try {
      await forgotPassword(data).unwrap();
      toast.success('Password reset email sent!');
    } catch (err) {
      toast.error(err?.data?.message || 'Failed to send reset email');
    }
  };

  return (
    <>
      <Helmet><title>Forgot Password | ShopHub</title></Helmet>
      <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md text-center">
          <h1 className="text-2xl font-bold text-secondary-900 mb-2">Forgot your password?</h1>
          <p className="text-secondary-500 mb-8">
            Enter your email and we&apos;ll send you a link to reset your password.
          </p>

          {isSuccess ? (
            <div className="bg-success-50 text-success-700 p-4 rounded-lg mb-4">
              Check your email for the reset link. If you don&apos;t see it, check your spam folder.
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <Input
                label="Email Address"
                type="email"
                placeholder="you@example.com"
                error={errors.email?.message}
                {...register('email', { required: 'Email is required' })}
              />
              <Button type="submit" isLoading={isLoading} className="w-full">
                Send Reset Link
              </Button>
            </form>
          )}

          <p className="mt-6 text-sm text-secondary-500">
            <Link to="/login" className="font-medium text-primary-600 hover:text-primary-700">
              Back to Sign In
            </Link>
          </p>
        </div>
      </div>
    </>
  );
};

export default ForgotPasswordPage;
