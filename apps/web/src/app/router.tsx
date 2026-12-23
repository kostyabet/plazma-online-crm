import { createBrowserRouter, Navigate } from 'react-router-dom';
import { RootLayout } from './RootLayout';
import { OrdersListPage } from '@/pages/orders/OrdersListPage';
import { OrderPage } from '@/pages/order/OrderPage';
import { NotFoundView } from '@/pages/not-found/NotFoundView';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <RootLayout />,
    children: [
      { index: true, element: <Navigate to="/orders" replace /> },
      { path: 'orders', element: <OrdersListPage /> },
      { path: 'orders/:number', element: <OrderPage /> },
      { path: '*', element: <NotFoundView /> },
    ],
  },
]);
