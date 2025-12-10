import { createBrowserRouter, RouterProvider, Navigate } from 'react-router-dom';
import Layout from './components/Layout';

const router = createBrowserRouter([
  {
    path: "/",
    element: <Navigate to="/admin" replace />,
  },
  {
    path: "/admin",
    element: <Layout role="admin" />,
  },
  {
    path: "/employee",
    element: <Layout role="employee" />,
  },
  {
    path: "/login",
    element: <div>Login Page Placeholder</div>,
  }
]);

function App() {
  return (
    <RouterProvider router={router} />
  );
}

export default App;