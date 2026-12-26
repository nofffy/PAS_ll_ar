import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/layout';
import UsersListPage from './pages/usersList';
import UserFormPage from './pages/userForm';
import ClientDetailsPage from './pages/clientDetails';
import PlantsListPage from './pages/plants';
import NewPlantPage from './pages/newPlant';
import RentsListPage from './pages/rents';
import NewRentPage from './pages/rentForm';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Navigate to="/users" replace />} />
        <Route path="users" element={<UsersListPage />} />
        <Route path="users/new" element={<UserFormPage />} />
        <Route path="users/:id/edit" element={<UserFormPage />} />
        <Route path="clients/:id" element={<ClientDetailsPage />} />
        <Route path="plants" element={<PlantsListPage />} />
        <Route path="plants/new" element={<NewPlantPage />} />
        <Route path="rents" element={<RentsListPage />} />
        <Route path="rents/new" element={<NewRentPage />} />
        <Route path="*" element={<Navigate to="/users" replace />} />
      </Route>
    </Routes>
  );
}
