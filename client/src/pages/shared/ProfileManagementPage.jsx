import React, { useState, useEffect, useCallback } from 'react'
import { Save, KeyRound } from 'lucide-react'
import { authApi } from '../../api/auth'
import { employeesApi } from '../../api/employees'
import { useAuth } from '../../context/AuthContext'
import {
  PageHeader,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  Button,
  Input,
  Badge,
  Skeleton,
  ErrorState,
  Toast,
} from '../../design-system'

export function ProfileManagementPage() {
  const { user, refreshProfile } = useAuth()
  const [account, setAccount] = useState(null)
  const [empProfile, setEmpProfile] = useState(null)
  const [trainerApp, setTrainerApp] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [toast, setToast] = useState(null)

  // Personal details form
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [phone, setPhone] = useState('')
  const [savingProfile, setSavingProfile] = useState(false)

  // Password form
  const [oldPassword, setOldPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [savingPassword, setSavingPassword] = useState(false)
  const [passwordError, setPasswordError] = useState(null)

  const showToast = (type, title, message) => {
    setToast({ type, title, message })
    setTimeout(() => setToast(null), 3500)
  }

  const loadData = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const me = await authApi.getProfile()
      setAccount(me)
      setFirstName(me.first_name || '')
      setLastName(me.last_name || '')
      setPhone(me.phone || '')

      if (me.role === 'EMPLOYEE') {
        const emp = await employeesApi.getMyProfile().catch(() => null)
        setEmpProfile(emp)
        if (emp && !me.phone && emp.phone) setPhone(emp.phone)
      } else if (me.role === 'TRAINER') {
        const app = await authApi.getMyTrainerApplication().catch(() => null)
        setTrainerApp(app)
      }
    } catch (err) {
      setError(err.message || 'Failed to load profile information.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadData()
  }, [loadData])

  const handleSaveProfile = async (e) => {
    e.preventDefault()
    setSavingProfile(true)
    try {
      const updated = await authApi.updateProfile({
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        phone: phone.trim(),
      })
      if (empProfile) {
        await employeesApi
          .updateMyProfile({
            first_name: firstName.trim(),
            last_name: lastName.trim(),
            phone: phone.trim(),
          })
          .catch(() => {})
      }
      setAccount(updated)
      await refreshProfile()
      showToast('success', 'Profile Updated', 'Your personal details have been saved.')
    } catch (err) {
      showToast('error', 'Update Failed', err.message)
    } finally {
      setSavingProfile(false)
    }
  }

  const handleChangePassword = async (e) => {
    e.preventDefault()
    setPasswordError(null)
    if (newPassword.length < 8) {
      setPasswordError('New password must be at least 8 characters.')
      return
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('New passwords do not match.')
      return
    }
    setSavingPassword(true)
    try {
      await authApi.changePassword(oldPassword, newPassword, confirmPassword)
      setOldPassword('')
      setNewPassword('')
      setConfirmPassword('')
      showToast('success', 'Password Changed', 'Your password has been updated.')
    } catch (err) {
      setPasswordError(err.message || 'Failed to change password.')
    } finally {
      setSavingPassword(false)
    }
  }

  if (loading) {
    return (
      <div className="space-y-5">
        <Skeleton className="h-12 w-64" />
        <Skeleton className="h-64 w-full rounded-lg" />
        <Skeleton className="h-48 w-full rounded-lg" />
      </div>
    )
  }

  if (error) {
    return <ErrorState message={error} onRetry={loadData} />
  }

  const current = account || user || {}
  const displayName =
    `${current.first_name || ''} ${current.last_name || ''}`.trim() || current.email

  return (
    <div className="space-y-5">
      {toast && (
        <div className="fixed bottom-6 right-6 z-50">
          <Toast
            type={toast.type}
            title={toast.title}
            message={toast.message}
            onClose={() => setToast(null)}
          />
        </div>
      )}

      <PageHeader
        title="Profile Management"
        description="Manage your personal information, role details, and account password."
      />

      {/* Account Overview Strip */}
      <div className="bg-white border border-slate-200 rounded-lg px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-slate-900">{displayName}</p>
          <p className="text-xs text-slate-500 mt-0.5 font-mono">{current.email}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="info" size="sm">
            {current.role}
          </Badge>
          <Badge variant={current.is_active !== false ? 'success' : 'neutral'} size="sm" dot>
            {current.is_active !== false ? 'Active' : 'Inactive'}
          </Badge>
          {current.created_at && (
            <span className="text-[11px] text-slate-400 ml-1">
              Joined {new Date(current.created_at).toLocaleDateString()}
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Personal Information Form */}
        <div className="lg:col-span-2 space-y-5">
          <Card>
            <CardHeader>
              <CardTitle>Personal Information</CardTitle>
              <CardDescription>
                Update your name and contact phone number. Email and role are managed by administrators.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSaveProfile} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label="First Name"
                    required
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="First name"
                  />
                  <Input
                    label="Last Name"
                    required
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder="Last name"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label="Email Address"
                    type="email"
                    disabled
                    value={current.email || ''}
                  />
                  <Input
                    label="Phone Number"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+1 555-0199"
                  />
                </div>

                <div className="flex justify-end pt-2 border-t border-slate-100">
                  <Button
                    type="submit"
                    variant="primary"
                    size="sm"
                    leftIcon={Save}
                    loading={savingProfile}
                  >
                    Save Changes
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          {/* Role-specific read-only details */}
          {empProfile && (
            <Card>
              <CardHeader>
                <CardTitle>Employment Details</CardTitle>
                <CardDescription>Organizational record assigned to your account</CardDescription>
              </CardHeader>
              <CardContent>
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <dt className="text-slate-500">Employee ID</dt>
                    <dd className="font-mono font-medium text-slate-900 mt-0.5">
                      {empProfile.employee_id}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Department</dt>
                    <dd className="font-medium text-slate-900 mt-0.5">
                      {empProfile.department_name || 'Unassigned'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Designation</dt>
                    <dd className="font-medium text-slate-900 mt-0.5">
                      {empProfile.designation || '—'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Joining Date</dt>
                    <dd className="font-medium text-slate-900 mt-0.5">
                      {empProfile.joining_date
                        ? new Date(empProfile.joining_date).toLocaleDateString()
                        : '—'}
                    </dd>
                  </div>
                </dl>
              </CardContent>
            </Card>
          )}

          {trainerApp && (
            <Card>
              <CardHeader className="flex items-center justify-between">
                <div>
                  <CardTitle>Trainer Profile</CardTitle>
                  <CardDescription>Instructor credentials on file</CardDescription>
                </div>
                <Badge
                  variant={
                    trainerApp.status === 'APPROVED'
                      ? 'success'
                      : trainerApp.status === 'REJECTED'
                      ? 'danger'
                      : 'warning'
                  }
                  size="sm"
                >
                  {trainerApp.status}
                </Badge>
              </CardHeader>
              <CardContent>
                <dl className="space-y-3 text-xs">
                  <div>
                    <dt className="text-slate-500">Department</dt>
                    <dd className="font-medium text-slate-900 mt-0.5">
                      {trainerApp.department_name || 'Unassigned'}
                    </dd>
                  </div>
                  {trainerApp.qualifications && (
                    <div>
                      <dt className="text-slate-500">Qualifications</dt>
                      <dd className="text-slate-800 mt-0.5 whitespace-pre-wrap">
                        {trainerApp.qualifications}
                      </dd>
                    </div>
                  )}
                  {trainerApp.skills && (
                    <div>
                      <dt className="text-slate-500">Skills</dt>
                      <dd className="text-slate-800 mt-0.5 whitespace-pre-wrap">
                        {trainerApp.skills}
                      </dd>
                    </div>
                  )}
                </dl>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Security / Change Password */}
        <div>
          <Card>
            <CardHeader>
              <CardTitle>Change Password</CardTitle>
              <CardDescription>Keep your account secure with a strong password</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleChangePassword} className="space-y-3.5">
                {passwordError && (
                  <div className="p-2.5 rounded-md bg-red-50 border border-red-200 text-xs text-red-700">
                    {passwordError}
                  </div>
                )}

                <Input
                  label="Current Password"
                  type="password"
                  required
                  value={oldPassword}
                  onChange={(e) => setOldPassword(e.target.value)}
                />
                <Input
                  label="New Password"
                  type="password"
                  required
                  placeholder="At least 8 characters"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
                <Input
                  label="Confirm New Password"
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />

                <Button
                  type="submit"
                  variant="secondary"
                  size="sm"
                  className="w-full mt-1"
                  leftIcon={KeyRound}
                  loading={savingPassword}
                >
                  Update Password
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
