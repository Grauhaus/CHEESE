import { useId } from 'react'

interface TextInputProps {
  value: string | number
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void
  label: string
  placeholder?: string
}

export default function TextInput({ label, value, onChange, placeholder }: TextInputProps) {
  const id = useId()
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium leading-6 text-white">
        {label}
      </label>
      <input
        id={id}
        type="text"
        placeholder={placeholder || ''}
        value={value}
        onChange={onChange}
        className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6"
      />
    </div>
  )
}
