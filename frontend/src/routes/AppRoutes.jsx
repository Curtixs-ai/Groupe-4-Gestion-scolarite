import { Routes, Route, Navigate } from 'react-router-dom'
import ParentLayout from '../layouts/ParentLayout'
import ComptableLayout from '../layouts/ComptableLayout'
import AdminLayout from '../layouts/AdminLayout'
import Connexion from '../pages/Connexion'
import Inscription from '../pages/Inscription'
import ParentDashboard from '../pages/ParentDashboard'
import MesEnfants from '../pages/MesEnfants'
import AjouterEnfant from '../pages/AjouterEnfant'
import DetailsEleve from '../pages/DetailsEleve'
import PaiementMomo from '../pages/PaiementMomo'
import HistoriqueTransactions from '../pages/HistoriqueTransactions'
import Remboursements from '../pages/Remboursements'
import Reinscription from '../pages/Reinscription'
import Notifications from '../pages/Notifications'
import MonProfil from '../pages/MonProfil'
import ProtectedRoute from './ProtectedRoute'
import ConnexionPersonnel from '../pages/ConnexionPersonnel'
import AdminFrais from '../pages/AdminFrais'
import ComptableDashboard from '../pages/ComptableDashboard'
import ComptablePaiements from '../pages/ComptablePaiements'
import ComptableRemboursements from '../pages/ComptableRemboursements'
import ComptableRappels from '../pages/ComptableRappels'
import ComptableStatistiques from '../pages/ComptableStatistiques'
import ComptableTranches from '../pages/ComptableTranches'
import ComptableFrais from '../pages/ComptableFrais'
import AdminDashboard from '../pages/AdminDashboard'

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/connexion" element={<Connexion />} />
      <Route path="/inscription" element={<Inscription />} />
      <Route path="/connexion-personnel" element={<ConnexionPersonnel />} />

      <Route path="/parent" element={<ProtectedRoute role="parent"><ParentLayout /></ProtectedRoute>}>
        <Route index element={<ParentDashboard />} />
        <Route path="enfants" element={<MesEnfants />} />
        <Route path="enfants/ajouter" element={<AjouterEnfant />} />
        <Route path="enfants/:id" element={<DetailsEleve />} />
        <Route path="paiements" element={<PaiementMomo />} />
        <Route path="historique" element={<HistoriqueTransactions />} />
        <Route path="remboursements" element={<Remboursements />} />
        <Route path="reinscription" element={<Reinscription />} />
        <Route path="notifications" element={<Notifications />} />
        <Route path="profil" element={<MonProfil />} />
        
      </Route>

      <Route path="/comptable" element={<ComptableLayout />}>
        <Route index element={<ComptableDashboard />} />
        <Route path="paiements" element={<ComptablePaiements />} />
        <Route path="remboursements" element={<ComptableRemboursements />} />
        <Route path="rappels" element={<ComptableRappels />} />
        <Route path="statistiques" element={<ComptableStatistiques />} />
        <Route path="tranches" element={<ComptableTranches />} />
        <Route path="frais" element={<ComptableFrais />} />
      </Route>

      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<AdminDashboard />} />
        <Route path="frais" element={<AdminFrais />} />
        
      </Route>

      <Route path="*" element={<Navigate to="/connexion" />} />
    </Routes>
  )
}