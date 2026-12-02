import React, { useState, useEffect } from 'react'
import { Mail, Phone, GraduationCap, ArrowLeft } from 'lucide-react'
import { apiClient } from '../../api/client'
import { Button, Input, Select, Textarea } from '../../design-system'

export function TrainerApplyForm({ onApply, onBack, loading, onError }) {
  const [departments, setDepartments] = useState([])
  const [form, setForm] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    password: '',
    confirm_password: '',
    department_id: '',
    qualifications: '',
    experience: '',
    skills: '',
    introduction: '',
  })

  useEffect(() => {
    apiClient('/accounts/departments/')
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => setDepartments(Array.isArray(data) ? data : []))
      .catch(() => {})
  }, [])

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.email || !form.password) return
    if (form.password.length < 8) {
      onError('Password must be at least 8 characters long.')
      return
    }
    if (form.password !== form.confirm_password) {
      onError('Passwords do not match.')
      return
    }
    if (
      !form.qualifications.trim() ||
      !form.experience.trim() ||
      !form.skills.trim() ||
      !form.introduction.trim()
    ) {
      onError('Please complete all required trainer application fields.')
      return
    }

    await onApply({
      ...form,
      department_id: form.department_id || null,
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2 text-slate-800 font-semibold text-sm">
          <GraduationCap className="w-4 h-4 text-blue-600" />
          <span>Instructor Application Details</span>
        </div>
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-900 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Sign In</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Input
          label="First Name"
          required
          placeholder="e.g. Dr. Alan"
          value={form.first_name}
          onChange={(e) => updateField('first_name', e.target.value)}
        />
        <Input
          label="Last Name"
          required
          placeholder="e.g. Grant"
          value={form.last_name}
          onChange={(e) => updateField('last_name', e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Input
          label="Email Address"
          type="email"
          required
          placeholder="alan@organization.com"
          leftIcon={Mail}
          value={form.email}
          onChange={(e) => updateField('email', e.target.value)}
        />
        <Input
          label="Phone (Optional)"
          placeholder="+1 555-0199"
          leftIcon={Phone}
          value={form.phone}
          onChange={(e) => updateField('phone', e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Input
          label="Password"
          type="password"
          required
          placeholder="At least 8 characters"
          value={form.password}
          onChange={(e) => updateField('password', e.target.value)}
        />
        <Input
          label="Confirm Password"
          type="password"
          required
          placeholder="Re-enter password"
          value={form.confirm_password}
          onChange={(e) => updateField('confirm_password', e.target.value)}
        />
      </div>

      <Select
        label="Department"
        value={form.department_id}
        onChange={(e) => updateField('department_id', e.target.value)}
      >
        <option value="">Select Department (Optional)</option>
        {departments.map((d) => (
          <option key={d.id} value={d.id}>
            {d.name} ({d.code})
          </option>
        ))}
      </Select>

      <Textarea
        label="Qualifications"
        required
        rows={2}
        placeholder="Degrees, certifications, teaching credentials..."
        value={form.qualifications}
        onChange={(e) => updateField('qualifications', e.target.value)}
      />

      <Textarea
        label="Professional Experience"
        required
        rows={2}
        placeholder="Years of experience, industry roles, training background..."
        value={form.experience}
        onChange={(e) => updateField('experience', e.target.value)}
      />

      <Textarea
        label="Relevant Skills"
        required
        rows={2}
        placeholder="Technical domains, leadership, instructional skills..."
        value={form.skills}
        onChange={(e) => updateField('skills', e.target.value)}
      />

      <Textarea
        label="Short Introduction"
        required
        rows={3}
        placeholder="Briefly introduce yourself and the topics you plan to teach..."
        value={form.introduction}
        onChange={(e) => updateField('introduction', e.target.value)}
      />

      <Button
        type="submit"
        variant="primary"
        className="w-full mt-2"
        loading={loading}
        leftIcon={GraduationCap}
      >
        Submit Trainer Application
      </Button>
    </form>
  )
}
