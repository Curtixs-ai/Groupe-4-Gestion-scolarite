import { Routes, Route, Navigate } from 'react-router-dom'
import ParentLayout from '../layouts/ParentLayout'
import ComptableLayout from '../layouts/ComptableLayout'
import AdminLayout from '../layouts/AdminLayout'
import Connexion from '../pages/Connexion'
import Inscription from '../pages/Inscription'
import ParentDashboard from '../pages/ParentDashboard'
import MesEnfants from '../pages/MesEnfants'

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/connexion" element={<Connexion />} />
      <Route path="/inscription" element={<Inscription />} />

      <Route path="/parent" element={<ParentLayout />}>
        <Route index element={<ParentDashboard />} />
        <Route path="enfants" element={<MesEnfants />} />
      </Route>

      <Route path="/comptable" element={<ComptableLayout />}>
        <Route index element={<h1>Tableau de bord comptable</h1>} />
      </Route>

      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<h1>Tableau de bord admin</h1>} />
      </Route>

      <Route path="*" element={<Navigate to="/connexion" />} />
    </Routes>
  )
}