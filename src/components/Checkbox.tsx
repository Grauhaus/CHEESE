import { InputHTMLAttributes } from 'react'

interface CheckboxProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  onChange: () => void
}

export default function Checkbox({ label, checked, onChange, ...props }: CheckboxProps) {
  return (
    <div className="relative flex items-start">
      <div className="flex h-6 items-center">
        <input type="checkbox" className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-600" checked={checked} onChange={onChange} {...props} />
      </div>
      <div className="ml-3 text-sm leading-6" onClick={onChange}>
        <label htmlFor="comments" className="font-medium text-white">
          {label}
        </label>
      </div>
    </div>
  )
}
