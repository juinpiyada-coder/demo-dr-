import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ClinicProvider } from './context/ClinicContext';
import AppLayout from './components/layout/AppLayout';
import Dashboard from './pages/Dashboard';
import PatientsPage from './pages/PatientsPage';
import DoctorsPage from './pages/DoctorsPage';
import AppointmentsPage from './pages/AppointmentsPage';
import PrescriptionsPage from './pages/PrescriptionsPage';
import BillingPage from './pages/BillingPage';
import PharmacyPage from './pages/PharmacyPage';
import LaboratoryPage from './pages/LaboratoryPage';
import StaffPage from './pages/StaffPage';
import InventoryPage from './pages/InventoryPage';
import ExpensesPage from './pages/ExpensesPage';
import AuthDemoPage from './pages/AuthDemoPage';
import QaChecklistPage from './pages/QaChecklistPage';

export default function App() {
  return (
    <ClinicProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<AppLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="patients" element={<PatientsPage />} />
            <Route path="doctors" element={<DoctorsPage />} />
            <Route path="appointments" element={<AppointmentsPage />} />
            <Route path="prescriptions" element={<PrescriptionsPage />} />
            <Route path="billing" element={<BillingPage />} />
            <Route path="pharmacy" element={<PharmacyPage />} />
            <Route path="laboratory" element={<LaboratoryPage />} />
            <Route path="staff" element={<StaffPage />} />
            <Route path="inventory" element={<InventoryPage />} />
            <Route path="expenses" element={<ExpensesPage />} />
            <Route path="auth" element={<AuthDemoPage />} />
            <Route path="qa-checklist" element={<QaChecklistPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </ClinicProvider>
  );
}
