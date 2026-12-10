import DashboardComptable from '../pages/comptable/DashboardComptable'
import { Routes, Route, Navigate } from 'react-router-dom'
import ParentLayout from '../layouts/ParentLayout'
import ComptableLayout from '../layouts/ComptableLayout'
import AdminLayout from '../layouts/AdminLayout'
import Connexion from '../pages/Connexion'
import Inscription from '../pages/Inscription'
import ParentDashboard from '../pages/ParentDashboard'
import MesEnfants from '../pages/MesEnfants'
import AjouterEnfant from '../pages/AjouterEnfant'
import DetailsEnfant from '../pages/DetailsEnfant'
import PaiementMomo from '../pages/PaiementMomo'
import HistoriqueTransactions from '../pages/HistoriqueTransactions'
import Remboursements from '../pages/Remboursements'
import Reinscription from '../pages/Reinscription'
import Notifications from '../pages/Notifications'
import MonProfil from '../pages/MonProfil'
import ProtectedRoute from './ProtectedRoute'
import ConnexionPersonnel from '../pages/ConnexionPersonnel'
import AdminFrais from '../pages/AdminFrais'
import AdminDashboard from '../pages/AdminDashboard'
import AdminClasses from '../pages/AdminClasses'
import AdminParametres from '../pages/AdminParametres'
import ComptableDashboard from '../pages/ComptableDashboard'
import ComptablePaiements from '../pages/ComptablePaiements'
import ComptableRemboursements from '../pages/ComptableRemboursements'
import ComptableRappels from '../pages/ComptableRappels'
import ComptableStatistiques from '../pages/ComptableStatistiques'
import ComptableTranches from '../pages/ComptableTranches'
import ComptableFrais from '../pages/ComptableFrais'
import AdminUtilisateurs from '../pages/AdminUtilisateurs'
import Statistiques from '../pages/Statistiques'

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/connexion" element={<Connexion />} />
      <Route path="/inscription" element={<Inscription />} />
      <Route path="/connexion-personnel" element={<ConnexionPersonnel />} />

      <Route path="/parent" element={<ProtectedRoute role="parent"><ParentLayout /></ProtectedRoute>}>
        <Route path="/comptable" element={<ProtectedRoute role="comptable"><DashboardComptable /></ProtectedRoute>} />
        <Route index element={<ParentDashboard />} />
        <Route path="enfants" element={<MesEnfants />} />
        <Route path="enfants/ajouter" element={<AjouterEnfant />} />
        <Route path="enfants/:id" element={<DetailsEnfant />} />
        <Route path="paiements" element={<PaiementMomo />} />
        <Route path="historique" element={<HistoriqueTransactions />} />
        <Route path="remboursements" element={<Remboursements />} />
        <Route path="reinscription" element={<Reinscription />} />
        <Route path="notifications" element={<Notifications />} />
        <Route path="profil" element={<MonProfil />} />
      </Route>

      <Route path="/comptable" element={<ProtectedRoute role="comptable"><ComptableLayout /></ProtectedRoute>}>
        <Route index element={<ComptableDashboard />} />
        <Route path="paiements" element={<ComptablePaiements />} />
        <Route path="remboursements" element={<ComptableRemboursements />} />
        <Route path="rappels" element={<ComptableRappels />} />
        <Route path="statistiques" element={<ComptableStatistiques />} />
        <Route path="tranches" element={<ComptableTranches />} />
        <Route path="frais" element={<ComptableFrais />} />
      </Route>

      <Route path="/admin" element={<ProtectedRoute role="administrateur"><AdminLayout /></ProtectedRoute>}>
        <Route index element={<AdminDashboard />} />
        <Route path="frais" element={<AdminFrais />} />
        <Route path="classes" element={<AdminClasses />} />
        <Route path="utilisateurs" element={<AdminUtilisateurs/>} />
        <Route path="parametres" element={<AdminParametres />} />
        <Route path="statistiques" element={<Statistiques />} />
      </Route>

      <Route path="*" element={<Navigate to="/connexion" />} />
    </Routes>
  )
}