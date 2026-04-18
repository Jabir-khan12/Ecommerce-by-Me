import { apiSlice } from '../api/apiSlice';

export const paymentApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    createCheckoutSession: builder.mutation({
      query: (data) => ({
        url: '/payments/create-checkout-session',
        method: 'POST',
        body: data,
      }),
    }),
    initiateJazzCash: builder.mutation({
      query: (data) => ({
        url: '/payments/jazzcash/initiate',
        method: 'POST',
        body: data,
      }),
    }),
    initiateEasypaisa: builder.mutation({
      query: (data) => ({
        url: '/payments/easypaisa/initiate',
        method: 'POST',
        body: data,
      }),
    }),
  }),
});

export const {
  useCreateCheckoutSessionMutation,
  useInitiateJazzCashMutation,
  useInitiateEasypaisaMutation,
} = paymentApi;
