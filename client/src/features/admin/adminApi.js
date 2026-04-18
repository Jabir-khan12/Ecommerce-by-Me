import { apiSlice } from '../api/apiSlice';

export const adminApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getDashboardStats: builder.query({
      query: (period = '30d') => `/admin/stats?period=${period}`,
      providesTags: ['AdminStats'],
    }),
    getRevenueChart: builder.query({
      query: (params) => ({
        url: '/admin/revenue-chart',
        params,
      }),
    }),
    getTopProducts: builder.query({
      query: (limit = 5) => `/admin/top-products?limit=${limit}`,
    }),
    getRecentOrders: builder.query({
      query: (limit = 10) => `/admin/recent-orders?limit=${limit}`,
    }),
    getAllUsers: builder.query({
      query: (params) => ({
        url: '/admin/users',
        params,
      }),
      providesTags: ['User'],
    }),
    updateUserRole: builder.mutation({
      query: ({ id, role }) => ({
        url: `/admin/users/${id}/role`,
        method: 'PUT',
        body: { role },
      }),
      invalidatesTags: ['User'],
    }),
    toggleUserActive: builder.mutation({
      query: (id) => ({
        url: `/admin/users/${id}/toggle-active`,
        method: 'PUT',
      }),
      invalidatesTags: ['User'],
    }),
    getAllOrders: builder.query({
      query: (params) => ({
        url: '/admin/orders',
        params,
      }),
      providesTags: ['Orders'],
    }),
    getNotifications: builder.query({
      query: () => '/admin/notifications',
      providesTags: ['Notification'],
    }),
    markNotificationRead: builder.mutation({
      query: (id) => ({
        url: `/admin/notifications/${id}/read`,
        method: 'PUT',
      }),
      invalidatesTags: ['Notification'],
    }),
    markAllNotificationsRead: builder.mutation({
      query: () => ({
        url: '/admin/notifications/read-all',
        method: 'PUT',
      }),
      invalidatesTags: ['Notification'],
    }),
  }),
});

export const {
  useGetDashboardStatsQuery,
  useGetRevenueChartQuery,
  useGetTopProductsQuery,
  useGetRecentOrdersQuery,
  useGetAllUsersQuery,
  useUpdateUserRoleMutation,
  useToggleUserActiveMutation,
  useGetAllOrdersQuery,
  useGetNotificationsQuery,
  useMarkNotificationReadMutation,
  useMarkAllNotificationsReadMutation,
} = adminApi;
