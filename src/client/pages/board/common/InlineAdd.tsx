import { useState, type FormEvent } from 'react'

interface InlineAddProps {
  placeholder: string
  onAdd: (name: string) => Promise<boolean>
}

export const InlineAdd = ({ placeholder, onAdd }: InlineAddProps) => {
  const [name, setName] = useState('')

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return
    if (await onAdd(name.trim())) setName('')
  }

  return (
    <form className='inline-add' onSubmit={handleSubmit}>
      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        maxLength={60}
      />
      <button type='submit' className='btn-ghost'>
        Add
      </button>
    </form>
  )
}
