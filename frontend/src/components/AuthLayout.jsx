import { Link } from 'react-router-dom'
import { GraduationCap, User, ShieldCheck, Headphones, Zap } from 'lucide-react'
import AuthVisuel from './AuthVisuel'

// Mise en page commune : en-tête, image à gauche, formulaire à droite, pied de page.
// variante : 'parent' (par défaut) ou 'personnel'
// icone : petit rond au-dessus du titre de la carte (ex. <Users />)
export default function AuthLayout({ titre, accent, texte, variante = 'parent', children }) {
  const personnel = variante === 'personnel'
  return (
    <div className="auth-ecran">
      <header className="auth-entete">
        <Link to="/connexion" className="auth-logo">
          <GraduationCap size={34} />
          <span>
            <strong>EduGestion</strong>
            <small>Plateforme de Gestion Scolaire</small>
          </span>
        </Link>
        <Link to={personnel ? '/connexion' : '/connexion-personnel'} className="auth-lien-espace">
          <User size={16} /> {personnel ? 'Espace Parent' : 'Espace Personnel'}
        </Link>
      </header>

      <div className="auth-split">
        <AuthVisuel titre={titre} accent={accent} texte={texte} variante={variante} />
        <main className="auth-formulaire">{children}</main>
      </div>

      <footer className="auth-bas">
        {personnel ? (
          <span>© 2026 EduGestion. Tous droits réservés.</span>
        ) : (
          <>
            <span className="auth-bas-item"><ShieldCheck size={18} /> Sécurité garantie</span>
            <span className="auth-bas-item"><Headphones size={18} /> Assistance 24h/24</span>
            <span className="auth-bas-item"><Zap size={18} /> Accès rapide</span>
            <span className="auth-bas-droits">© 2026 EduGestion. Tous droits réservés.</span>
          </>
        )}
        {personnel && (
          <span className="auth-bas-droits"><GraduationCap size={18} /> Plateforme de Gestion Scolaire</span>
        )}
      </footer>
    </div>
  )
}