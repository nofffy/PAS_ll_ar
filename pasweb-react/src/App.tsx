import {
  createBrowserRouter,
  Navigate,
  RouterProvider,
} from 'react-router-dom';
import { plantsApi } from './api/plantsApi';
import { rentsApi } from './api/rentsApi';
import { usersApi } from './api/usersApi';
import Layout from './components/layout';
import UsersListPage from './pages/users';
import UserFormPage from './pages/userForm';
import ClientDetailsPage from './pages/userDetails';
import PlantsListPage from './pages/plants';
import NewPlantPage from './pages/newPlant';
import RentsListPage from './pages/rents';
import NewRentPage from './pages/rentForm';

const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    hydrateFallbackElement: <Layout />,
    children: [
      { index: true, element: <Navigate to="/users" replace /> },
      {
        path: 'users',
        element: <UsersListPage />,
        loader: () => usersApi.getAll(),
      },
      { path: 'users/new', element: <UserFormPage /> },
      {
        path: 'users/:id/edit',
        element: <UserFormPage />,
        loader: ({ params }) => usersApi.getById(params.id!),
      },
      {
        path: 'users/:id',
        element: <ClientDetailsPage />,
        loader: async ({ params }) => {
          const id = params.id!;
          const [client, currentRents, pastRents] = await Promise.all([
            usersApi.getById(id),
            rentsApi.getCurrentByClient(id),
            rentsApi.getPastByClient(id),
          ]);
          return { client, currentRents, pastRents };
        },
      },
      {
        path: 'plants',
        element: <PlantsListPage />,
        loader: () => plantsApi.getAll(''),
      },
      { path: 'plants/new', element: <NewPlantPage /> },
      {
        path: 'rents',
        element: <RentsListPage />,
        loader: () => rentsApi.getAll(),
      },
      {
        path: 'rents/new',
        element: <NewRentPage />,
        loader: () => Promise.all([usersApi.getAll(), plantsApi.getAvailable()]),
      },
      { path: '*', element: <Navigate to="/users" replace /> },
    ],
  },
]);

export default function App() {
  return <RouterProvider router={router} />;
}
