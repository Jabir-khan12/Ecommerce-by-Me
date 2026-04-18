import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { loadStripe } from '@stripe/stripe-js';
import {
  HiOutlineCreditCard,
  HiOutlineDeviceMobile,
  HiOutlineCash,
  HiOutlineCheckCircle,
} from 'react-icons/hi';
import { useGetCartQuery } from '../features/cart/cartApi';
import { useGetAddressesQuery, useAddAddressMutation } from '../features/users/userApi';
import { useCreateOrderMutation } from '../features/orders/orderApi';
import { useCreateCheckoutSessionMutation, useInitiateJazzCashMutation, useInitiateEasypaisaMutation } from '../features/payments/paymentApi';
import { useApplyCouponMutation } from '../features/coupons/couponApi';
import { formatCurrency } from '../utils/helpers';
import { Button, Input, Loader } from '../components/common';
import { PAYMENT_METHODS } from '../utils/constants';

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY || 'pk_test_placeholder');

const CheckoutPage = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('stripe');
  const [couponCode, setCouponCode] = useState('');
  const [couponDiscount, setCouponDiscount] = useState(0);
  const [isNewAddress, setIsNewAddress] = useState(false);

  const { data: cartData, isLoading: cartLoading } = useGetCartQuery();
  const { data: addressesData } = useGetAddressesQuery();
  const [addAddress, { isLoading: addingAddress }] = useAddAddressMutation();
  const [createOrder, { isLoading: creatingOrder }] = useCreateOrderMutation();
  const [createCheckoutSession] = useCreateCheckoutSessionMutation();
  const [initiateJazzCash] = useInitiateJazzCashMutation();
  const [initiateEasypaisa] = useInitiateEasypaisaMutation();
  const [applyCoupon, { isLoading: applyingCoupon }] = useApplyCouponMutation();

  const cart = cartData?.data?.cart;
  const addresses = addressesData?.data?.addresses || [];

  const { register, handleSubmit, formState: { errors }, reset } = useForm();

  const subtotal = cart?.totalPrice || 0;
  const shipping = subtotal > 50 ? 0 : 5.99;
  const tax = subtotal * 0.05;
  const total = subtotal + shipping + tax - couponDiscount;

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;
    try {
      const res = await applyCoupon({ code: couponCode, cartTotal: subtotal }).unwrap();
      setCouponDiscount(res.data.discount || 0);
      toast.success('Coupon applied!');
    } catch (err) {
      toast.error(err?.data?.message || 'Invalid coupon');
      setCouponDiscount(0);
    }
  };

  const handleNewAddress = async (data) => {
    try {
      const res = await addAddress(data).unwrap();
      setSelectedAddress(res.data.address);
      setIsNewAddress(false);
      reset();
      toast.success('Address added!');
    } catch (err) {
      toast.error(err?.data?.message || 'Failed to add address');
    }
  };

  const handlePlaceOrder = async () => {
    if (!selectedAddress) {
      toast.error('Please select a shipping address');
      return;
    }

    try {
      const orderData = {
        shippingAddress: selectedAddress._id || selectedAddress,
        paymentMethod,
        couponCode: couponDiscount > 0 ? couponCode : undefined,
      };

      if (paymentMethod === 'stripe') {
        const res = await createCheckoutSession({ orderId: 'pending', ...orderData }).unwrap();
        const stripe = await stripePromise;
        await stripe.redirectToCheckout({ sessionId: res.data.sessionId });
      } else if (paymentMethod === 'jazzcash') {
        const order = await createOrder(orderData).unwrap();
        const res = await initiateJazzCash({ orderId: order.data.order._id }).unwrap();
        window.location.href = res.data.redirectUrl;
      } else if (paymentMethod === 'easypaisa') {
        const order = await createOrder(orderData).unwrap();
        const res = await initiateEasypaisa({ orderId: order.data.order._id }).unwrap();
        window.location.href = res.data.redirectUrl;
      } else {
        // COD
        const res = await createOrder(orderData).unwrap();
        toast.success('Order placed successfully!');
        navigate(`/orders/${res.data.order._id}`);
      }
    } catch (err) {
      toast.error(err?.data?.message || 'Failed to place order');
    }
  };

  if (cartLoading) return <Loader />;
  if (!cart?.items?.length) {
    navigate('/cart');
    return null;
  }

  return (
    <>
      <Helmet><title>Checkout | ShopHub</title></Helmet>
      <div className="page-container">
        <h1 className="text-2xl font-bold text-secondary-900 mb-8">Checkout</h1>

        {/* Steps Indicator */}
        <div className="flex items-center justify-center gap-4 mb-10">
          {[
            { num: 1, label: 'Shipping' },
            { num: 2, label: 'Payment' },
            { num: 3, label: 'Review' },
          ].map((s) => (
            <div key={s.num} className="flex items-center gap-2">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                  step >= s.num
                    ? 'bg-primary-600 text-white'
                    : 'bg-secondary-200 text-secondary-500'
                }`}
              >
                {step > s.num ? <HiOutlineCheckCircle className="h-5 w-5" /> : s.num}
              </div>
              <span className={`text-sm font-medium ${step >= s.num ? 'text-primary-600' : 'text-secondary-400'}`}>
                {s.label}
              </span>
              {s.num < 3 && <div className="w-12 h-0.5 bg-secondary-200 mx-2" />}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main content */}
          <div className="lg:col-span-2">
            {/* Step 1: Shipping */}
            {step === 1 && (
              <div className="card p-6">
                <h2 className="text-lg font-semibold text-secondary-900 mb-4">Shipping Address</h2>
                
                {addresses.length > 0 && !isNewAddress && (
                  <div className="space-y-3 mb-4">
                    {addresses.map((addr) => (
                      <label
                        key={addr._id}
                        className={`flex items-start gap-3 p-4 rounded-lg border cursor-pointer transition-colors ${
                          selectedAddress?._id === addr._id
                            ? 'border-primary-600 bg-primary-50'
                            : 'border-secondary-200 hover:border-secondary-300'
                        }`}
                      >
                        <input
                          type="radio"
                          name="address"
                          checked={selectedAddress?._id === addr._id}
                          onChange={() => setSelectedAddress(addr)}
                          className="mt-1"
                        />
                        <div>
                          <p className="font-medium text-secondary-900">{addr.fullName}</p>
                          <p className="text-sm text-secondary-600">
                            {addr.addressLine1}, {addr.city}, {addr.state} {addr.postalCode}
                          </p>
                          <p className="text-sm text-secondary-500">{addr.phone}</p>
                        </div>
                      </label>
                    ))}
                  </div>
                )}

                <button
                  onClick={() => setIsNewAddress(!isNewAddress)}
                  className="text-sm font-medium text-primary-600 hover:text-primary-700 mb-4"
                >
                  {isNewAddress ? '← Use saved address' : '+ Add new address'}
                </button>

                {isNewAddress && (
                  <form onSubmit={handleSubmit(handleNewAddress)} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <Input label="Full Name" error={errors.fullName?.message}
                        {...register('fullName', { required: 'Required' })} />
                      <Input label="Phone" error={errors.phone?.message}
                        {...register('phone', { required: 'Required' })} />
                    </div>
                    <Input label="Address Line 1" error={errors.addressLine1?.message}
                      {...register('addressLine1', { required: 'Required' })} />
                    <Input label="Address Line 2 (Optional)" {...register('addressLine2')} />
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                      <Input label="City" error={errors.city?.message}
                        {...register('city', { required: 'Required' })} />
                      <Input label="State" error={errors.state?.message}
                        {...register('state', { required: 'Required' })} />
                      <Input label="Postal Code" error={errors.postalCode?.message}
                        {...register('postalCode', { required: 'Required' })} />
                    </div>
                    <Input label="Country" defaultValue="Pakistan" {...register('country')} />
                    <Button type="submit" isLoading={addingAddress}>Save Address</Button>
                  </form>
                )}

                <div className="mt-6">
                  <Button onClick={() => setStep(2)} disabled={!selectedAddress} className="w-full">
                    Continue to Payment
                  </Button>
                </div>
              </div>
            )}

            {/* Step 2: Payment */}
            {step === 2 && (
              <div className="card p-6">
                <h2 className="text-lg font-semibold text-secondary-900 mb-4">Payment Method</h2>
                <div className="space-y-3">
                  {PAYMENT_METHODS.map((method) => (
                    <label
                      key={method.id}
                      className={`flex items-center gap-3 p-4 rounded-lg border cursor-pointer transition-colors ${
                        paymentMethod === method.id
                          ? 'border-primary-600 bg-primary-50'
                          : 'border-secondary-200 hover:border-secondary-300'
                      }`}
                    >
                      <input
                        type="radio"
                        name="payment"
                        value={method.id}
                        checked={paymentMethod === method.id}
                        onChange={(e) => setPaymentMethod(e.target.value)}
                      />
                      <span className="text-2xl">{method.icon}</span>
                      <div>
                        <p className="font-medium text-secondary-900">{method.label}</p>
                        <p className="text-xs text-secondary-500">Currency: {method.currency}</p>
                      </div>
                    </label>
                  ))}
                </div>

                <div className="flex gap-3 mt-6">
                  <Button variant="secondary" onClick={() => setStep(1)}>Back</Button>
                  <Button onClick={() => setStep(3)} className="flex-1">Review Order</Button>
                </div>
              </div>
            )}

            {/* Step 3: Review */}
            {step === 3 && (
              <div className="card p-6">
                <h2 className="text-lg font-semibold text-secondary-900 mb-4">Review Order</h2>

                <div className="mb-4 p-4 bg-secondary-50 rounded-lg">
                  <h3 className="text-sm font-semibold text-secondary-700 mb-1">Shipping Address</h3>
                  <p className="text-sm text-secondary-600">
                    {selectedAddress?.fullName}, {selectedAddress?.addressLine1}, {selectedAddress?.city},{' '}
                    {selectedAddress?.state} {selectedAddress?.postalCode}
                  </p>
                </div>

                <div className="mb-4 p-4 bg-secondary-50 rounded-lg">
                  <h3 className="text-sm font-semibold text-secondary-700 mb-1">Payment</h3>
                  <p className="text-sm text-secondary-600">
                    {PAYMENT_METHODS.find((m) => m.id === paymentMethod)?.label}
                  </p>
                </div>

                <div className="mb-6">
                  <h3 className="text-sm font-semibold text-secondary-700 mb-3">Items</h3>
                  <div className="space-y-3">
                    {cart.items.map((item) => (
                      <div key={item._id || item.product._id} className="flex items-center gap-3">
                        <img
                          src={item.product.images?.[0] || '/placeholder.png'}
                          alt={item.product.name}
                          className="w-12 h-12 rounded-lg object-cover"
                        />
                        <div className="flex-1">
                          <p className="text-sm font-medium">{item.product.name}</p>
                          <p className="text-xs text-secondary-500">Qty: {item.quantity}</p>
                        </div>
                        <p className="text-sm font-medium">{formatCurrency(item.price * item.quantity)}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex gap-3">
                  <Button variant="secondary" onClick={() => setStep(2)}>Back</Button>
                  <Button onClick={handlePlaceOrder} isLoading={creatingOrder} className="flex-1">
                    Place Order
                  </Button>
                </div>
              </div>
            )}
          </div>

          {/* Order Summary Sidebar */}
          <div className="card p-6 h-fit sticky top-32">
            <h2 className="font-semibold text-lg text-secondary-900 mb-4">Order Summary</h2>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-secondary-600">Subtotal</span>
                <span>{formatCurrency(subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-secondary-600">Shipping</span>
                <span>{shipping === 0 ? <span className="text-success-600">Free</span> : formatCurrency(shipping)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-secondary-600">Tax (5%)</span>
                <span>{formatCurrency(tax)}</span>
              </div>
              {couponDiscount > 0 && (
                <div className="flex justify-between text-success-600">
                  <span>Coupon Discount</span>
                  <span>-{formatCurrency(couponDiscount)}</span>
                </div>
              )}
              <hr className="border-secondary-200" />
              <div className="flex justify-between text-base font-bold">
                <span>Total</span>
                <span>{formatCurrency(total)}</span>
              </div>
            </div>

            {/* Coupon */}
            <div className="mt-4">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                  placeholder="Coupon code"
                  className="input flex-1 text-sm"
                />
                <Button variant="outline" size="sm" onClick={handleApplyCoupon} isLoading={applyingCoupon}>
                  Apply
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default CheckoutPage;
