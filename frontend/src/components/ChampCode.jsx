import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'

export default function ChampCode({ value, onChange, placeholder, name }) {
  const [visible, setVisible] = useState(false)

  return (
    <div className="champ-code">
      <input
        type={visible ? 'text' : 'password'}
        name={name}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        required
      />
      <button
        type="button"
        className="champ-code-oeil"
        onClick={() => setVisible(!visible)}
        aria-label={visible ? 'Masquer' : 'Afficher'}
      >
        {visible ? <Eye size={18} /> : <EyeOff size={18} />}
      </button>
    </div>
  )
}