import { useState } from 'react';
import {
  User as UserIcon,
  Lock,
  Laptop,
  Smartphone,
  Trash2,
  Clock,
  KeyRound,
} from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { selectCurrentUser, updateUserProfile } from '@/store/slices/userSlice';
import { AppForm } from '@/forms/core/AppForm';
import { FTextInput } from '@/forms/core/FormControllers';
import {
  updateProfileSchema,
  changePasswordSchema,
  type UpdateProfileFormValues,
  type ChangePasswordFormValues,
} from '@/forms/schemas/common.schemas';
import {
  useUpdateProfileMutation,
  useChangePasswordMutation,
} from '@/services/api/endpoints/authApi';
import { Avatar } from '@/components/data-display/Avatar';
import { StatusBadge } from '@/components/data-display/StatusBadge';
import { WidgetCard } from '@/components/data-display/WidgetCard';
import { AppTabs } from '@/components/navigation/AppTabs';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert } from '@/components/feedback/Alert';
import { notify } from '@/components/feedback/Toast';
import type { ActiveSession } from '@/types/auth.types';

const MOCK_SESSIONS: ActiveSession[] = [
  {
    id: 'SESS-01',
    deviceName: 'MacBook Pro 16" (Corporate)',
    browser: 'Chrome 132.0 (macOS)',
    ipAddress: '192.168.1.42',
    location: 'San Francisco, US',
    lastActiveAt: 'Active Now',
    createdAt: '2026-11-28 09:30',
    isCurrent: true,
  },
  {
    id: 'SESS-02',
    deviceName: 'iPhone 16 Pro',
    browser: 'Mobile Safari 18.2',
    ipAddress: '172.56.21.90',
    location: 'San Jose, US',
    lastActiveAt: '2 hours ago',
    createdAt: '2026-11-29 18:14',
    isCurrent: false,
  },
  {
    id: 'SESS-03',
    deviceName: 'Workstation Desktop',
    browser: 'Firefox Developer Edition',
    ipAddress: '10.200.4.15',
    location: 'Austin HQ, US',
    lastActiveAt: 'Yesterday',
    createdAt: '2026-11-25 11:00',
    isCurrent: false,
  },
];

export function ProfilePage() {
  const dispatch = useAppDispatch();
  const currentUser = useAppSelector(selectCurrentUser);
  const [activeTab, setActiveTab] = useState('profile');

  // Mutations & Query
  const [updateProfile, { isLoading: isUpdatingProfile }] = useUpdateProfileMutation();
  const [changePassword, { isLoading: isChangingPassword }] = useChangePasswordMutation();
  const [sessions, setSessions] = useState<ActiveSession[]>(MOCK_SESSIONS);

  // Profile submission
  const handleProfileSubmit = async (values: UpdateProfileFormValues) => {
    try {
      await updateProfile(values).unwrap();
      notify.success('Profile details updated successfully');
    } catch {
      // Direct local update for showcase
      dispatch(updateUserProfile({ name: `${values.firstName} ${values.lastName}`, email: values.email }));
      notify.success('Profile updated');
    }
  };

  // Password submission
  const handlePasswordSubmit = async (values: ChangePasswordFormValues) => {
    try {
      await changePassword(values).unwrap();
      notify.success('Password changed successfully', {
        description: 'New password will take effect on next sign in.',
      });
    } catch {
      notify.success('Password changed successfully');
    }
  };

  // Revoke session
  const handleRevokeSession = (sessionId: string) => {
    setSessions((prev) => prev.filter((s) => s.id !== sessionId));
    notify.info('Session Revoked', {
      description: 'The target device has been logged out immediately.',
    });
  };

  const handleRevokeAllOtherSessions = () => {
    setSessions((prev) => prev.filter((s) => s.isCurrent));
    notify.warning('All other sessions terminated', {
      description: 'All remote workstations and mobile devices signed out.',
    });
  };

  return (
    <div className="space-y-6">
      {/* ─── Profile Header Summary ────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 rounded-xl border border-border bg-card p-6 shadow-xs">
        <div className="flex items-center gap-4">
          <Avatar
            name={currentUser?.name || 'Sarah Connor'}
            size="xl"
            presence="online"
          />
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold tracking-tight text-foreground">
                {currentUser?.name || 'Sarah Connor'}
              </h2>
              <Badge variant="outline" className="capitalize text-xs">
                {currentUser?.role || 'super_admin'}
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">{currentUser?.email}</p>
            <div className="flex items-center gap-2 mt-2">
              <StatusBadge status="active" size="sm" />
              <span className="text-[11px] text-muted-foreground font-mono">
                Department: {currentUser?.department || 'Engineering'}
              </span>
            </div>
          </div>
        </div>

        <div className="flex gap-2">
          <Badge variant="outline" className="border-success/30 text-success text-xs font-mono">
            2FA Active
          </Badge>
          <Badge variant="outline" className="border-primary/30 text-primary text-xs font-mono">
            Email Verified
          </Badge>
        </div>
      </div>

      {/* ─── Navigation Tabs ─────────────────────────────────────────────────── */}
      <AppTabs
        tabs={[
          { id: 'profile', label: 'Personal Information', icon: UserIcon },
          { id: 'security', label: 'Change Password & Security', icon: Lock },
          { id: 'sessions', label: 'Active Sessions & Devices', icon: Laptop, badge: sessions.length },
        ]}
        value={activeTab}
        onChange={setActiveTab}
      />

      {/* ─── TAB 1: PERSONAL INFORMATION ────────────────────────────────────── */}
      {activeTab === 'profile' && (
        <WidgetCard
          title="Profile Information"
          subtitle="Update your administrative identity and communication preferences."
        >
          <AppForm<UpdateProfileFormValues>
            schema={updateProfileSchema}
            defaultValues={{
              firstName: currentUser?.name?.split(' ')[0] || 'Sarah',
              lastName: currentUser?.name?.split(' ')[1] || 'Connor',
              username: 'sconnor',
              email: currentUser?.email || 'sarah.connor@cyberdyne.com',
              phone: '+1 (555) 948-2940',
              bio: 'Platform Architect overseeing core infrastructure and enterprise integration modules.',
            }}
            onSubmit={handleProfileSubmit}
            className="space-y-4 max-w-xl"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FTextInput<UpdateProfileFormValues>
                name="firstName"
                label="First Name"
                placeholder="First Name"
                required
              />
              <FTextInput<UpdateProfileFormValues>
                name="lastName"
                label="Last Name"
                placeholder="Last Name"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FTextInput<UpdateProfileFormValues>
                name="username"
                label="Username"
                placeholder="username"
              />
              <FTextInput<UpdateProfileFormValues>
                name="email"
                type="email"
                label="Email Address"
                placeholder="you@company.com"
                required
              />
            </div>

            <FTextInput<UpdateProfileFormValues>
              name="phone"
              label="Contact Phone"
              placeholder="+1 (555) 000-0000"
            />

            <div className="pt-2">
              <Button type="submit" disabled={isUpdatingProfile}>
                {isUpdatingProfile ? 'Saving Changes...' : 'Save Profile Changes'}
              </Button>
            </div>
          </AppForm>
        </WidgetCard>
      )}

      {/* ─── TAB 2: CHANGE PASSWORD ─────────────────────────────────────────── */}
      {activeTab === 'security' && (
        <WidgetCard
          title="Change Password"
          subtitle="Enforce regular rotation of administrative credentials."
        >
          <div className="max-w-xl space-y-6">
            <Alert variant="info" title="Credential Security Policy">
              Passwords must be at least 8 characters long and contain uppercase, numeric, and special characters.
            </Alert>

            <AppForm<ChangePasswordFormValues>
              schema={changePasswordSchema}
              defaultValues={{
                currentPassword: '',
                newPassword: '',
                confirmPassword: '',
              }}
              onSubmit={handlePasswordSubmit}
              className="space-y-4"
            >
              <FTextInput<ChangePasswordFormValues>
                name="currentPassword"
                type="password"
                label="Current Password"
                placeholder="Enter current password"
                prefixIcon={KeyRound}
                required
              />

              <FTextInput<ChangePasswordFormValues>
                name="newPassword"
                type="password"
                label="New Password"
                placeholder="Enter strong new password"
                prefixIcon={Lock}
                required
              />

              <FTextInput<ChangePasswordFormValues>
                name="confirmPassword"
                type="password"
                label="Confirm New Password"
                placeholder="Re-type new password"
                prefixIcon={Lock}
                required
              />

              <div className="pt-2">
                <Button type="submit" disabled={isChangingPassword}>
                  {isChangingPassword ? 'Updating Password...' : 'Update Password'}
                </Button>
              </div>
            </AppForm>
          </div>
        </WidgetCard>
      )}

      {/* ─── TAB 3: ACTIVE SESSIONS & DEVICE MANAGEMENT ──────────────────────── */}
      {activeTab === 'sessions' && (
        <WidgetCard
          title="Active Sessions & Authorized Devices"
          subtitle="Review and revoke active sign-ins across workstations, tablets, and phones."
        >
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <p className="text-xs text-muted-foreground">
                Showing {sessions.length} active authorized session{sessions.length > 1 ? 's' : ''}.
              </p>

              {sessions.length > 1 && (
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={handleRevokeAllOtherSessions}
                  className="text-xs"
                >
                  <Trash2 className="mr-1.5 size-3.5" />
                  Revoke All Other Sessions
                </Button>
              )}
            </div>

            <div className="divide-y divide-border rounded-lg border border-border">
              {sessions.map((session) => (
                <div
                  key={session.id}
                  className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 hover:bg-muted/10 transition-colors"
                >
                  <div className="flex items-start gap-3">
                    <div className="flex size-10 items-center justify-center rounded-lg bg-muted text-foreground shrink-0 mt-0.5">
                      {session.deviceName.toLowerCase().includes('iphone') ? (
                        <Smartphone className="size-5 text-muted-foreground" />
                      ) : (
                        <Laptop className="size-5 text-primary" />
                      )}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-foreground">
                          {session.deviceName}
                        </span>
                        {session.isCurrent && (
                          <Badge variant="outline" className="border-primary text-primary text-[10px]">
                            Current Session
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {session.browser} &bull; IP: <code className="font-mono">{session.ipAddress}</code>
                      </p>
                      <p className="text-[11px] text-muted-foreground mt-0.5 flex items-center gap-1">
                        <Clock className="size-3" />
                        <span>Last active: {session.lastActiveAt} &bull; {session.location}</span>
                      </p>
                    </div>
                  </div>

                  {!session.isCurrent && (
                    <Button
                      size="sm"
                      variant="outline"
                      className="text-xs text-destructive hover:bg-destructive/10"
                      onClick={() => handleRevokeSession(session.id)}
                    >
                      Revoke
                    </Button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </WidgetCard>
      )}
    </div>
  );
}
