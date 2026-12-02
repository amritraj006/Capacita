import React, { useState } from 'react'
import { Mail, Phone, UserPlus } from 'lucide-react'
import { Button, Input } from '../../design-system'

export function EmployeeRegisterForm({ onRegister, loading, onError }) {
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!email || !password) return
    if (password.length < 8) {
      onError('Password must be at least 8 characters long.')
      return
    }
    if (password !== confirmPassword) {
      onError('Passwords do not match.')
      return
    }

    await onRegister({
      first_name: firstName,
      last_name: lastName,
      email,
      phone,
      password,
      confirm_password: confirmPassword,
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3.5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Input
          label="First Name"
          required
          placeholder="e.g. Sarah"
          value={firstName}
          onChange={(e) => setFirstName(e.target.value)}
        />
        <Input
          label="Last Name"
          required
          placeholder="e.g. Connor"
          value={lastName}
          onChange={(e) => setLastName(e.target.value)}
        />
      </div>

      <Input
        label="Work Email Address"
        type="email"
        required
        placeholder="sarah@organization.com"
        leftIcon={Mail}
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />

      <Input
        label="Phone (Optional)"
        placeholder="+1 555-0199"
        leftIcon={Phone}
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
      />

      <Input
        label="Password"
        type="password"
        required
        placeholder="At least 8 characters"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />

      <Input
        label="Confirm Password"
        type="password"
        required
        placeholder="Re-enter password"
        value={confirmPassword}
        onChange={(e) => setConfirmPassword(e.target.value)}
      />

      <Button
        type="submit"
        variant="primary"
        className="w-full mt-2"
        loading={loading}
        leftIcon={UserPlus}
      >
        Register as Employee
      </Button>
    </form>
  )
}
