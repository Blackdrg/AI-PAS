"use client";
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { UserAvatar } from './Charts';
import { ButtonRipple, ToggleSwitch } from './Animations';

export default function ProfileManagement() {
  const [profile, setProfile] = useState({
    name: '',
    email: '',
    phone: '',
    avatar: '',
    notifications: { email: true, sms: false, push: true },
    twoFactor: false,
  });
  const [editing, setEditing] = useState(false);
  const [passwordChange, setPasswordChange] = useState({ current: '', new: '', confirm: '' });

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('http://localhost:5000/api/profile', {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setProfile(data.profile);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const updateProfile = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('http://localhost:5000/api/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(profile),
      });
      if (res.ok) {
        setEditing(false);
        alert('Profile updated successfully');
      }
    } catch (err) {
      alert('Failed to update profile');
    }
  };

  const changePassword = async () => {
    if (passwordChange.new !== passwordChange.confirm) {
      alert('Passwords do not match');
      return;
    }
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('http://localhost:5000/api/profile/password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ currentPassword: passwordChange.current, newPassword: passwordChange.new }),
      });
      if (res.ok) {
        setPasswordChange({ current: '', new: '', confirm: '' });
        alert('Password changed successfully');
      }
    } catch (err) {
      alert('Failed to change password');
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-[#F1F5F9]">👤 Profile Settings</h2>

      {/* Profile Card */}
      <motion.div 
        className="bg-[#1E293B] p-6 rounded-2xl shadow-xl border border-[#334155] backdrop-blur-md"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="flex items-center gap-6 mb-6">
          <UserAvatar name={profile.name} size="lg" />
          <div>
            <h3 className="text-xl font-semibold text-[#F1F5F9]">{profile.name}</h3>
            <p className="text-[#94A3B8]">{profile.email}</p>
          </div>
          <ButtonRipple
            onClick={() => setEditing(!editing)}
            className="ml-auto px-4 py-2 bg-[#3B82F6] text-white rounded-xl"
          >
            {editing ? 'Cancel' : 'Edit Profile'}
          </ButtonRipple>
        </div>

        {editing && (
          <motion.div 
            className="space-y-4"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
          >
            <div>
              <label className="block text-sm text-[#94A3B8] mb-2">Name</label>
              <input
                type="text"
                value={profile.name}
                onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                className="w-full px-4 py-2 bg-[#0F172A] border border-[#334155] rounded-xl text-[#F1F5F9]"
              />
            </div>
            <div>
              <label className="block text-sm text-[#94A3B8] mb-2">Phone</label>
              <input
                type="tel"
                value={profile.phone}
                onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                className="w-full px-4 py-2 bg-[#0F172A] border border-[#334155] rounded-xl text-[#F1F5F9]"
              />
            </div>
            <ButtonRipple onClick={updateProfile} className="px-6 py-2 bg-[#10B981] text-white rounded-xl">
              Save Changes
            </ButtonRipple>
          </motion.div>
        )}
      </motion.div>

      {/* Password Change */}
      <motion.div 
        className="bg-[#1E293B] p-6 rounded-2xl shadow-xl border border-[#334155]"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <h3 className="text-lg font-semibold text-[#F1F5F9] mb-4">🔐 Change Password</h3>
        <div className="space-y-4">
          <input
            type="password"
            placeholder="Current Password"
            value={passwordChange.current}
            onChange={(e) => setPasswordChange({ ...passwordChange, current: e.target.value })}
            className="w-full px-4 py-2 bg-[#0F172A] border border-[#334155] rounded-xl text-[#F1F5F9]"
          />
          <input
            type="password"
            placeholder="New Password"
            value={passwordChange.new}
            onChange={(e) => setPasswordChange({ ...passwordChange, new: e.target.value })}
            className="w-full px-4 py-2 bg-[#0F172A] border border-[#334155] rounded-xl text-[#F1F5F9]"
          />
          <input
            type="password"
            placeholder="Confirm New Password"
            value={passwordChange.confirm}
            onChange={(e) => setPasswordChange({ ...passwordChange, confirm: e.target.value })}
            className="w-full px-4 py-2 bg-[#0F172A] border border-[#334155] rounded-xl text-[#F1F5F9]"
          />
          <ButtonRipple onClick={changePassword} className="px-6 py-2 bg-[#3B82F6] text-white rounded-xl">
            Update Password
          </ButtonRipple>
        </div>
      </motion.div>

      {/* Notification Preferences */}
      <motion.div 
        className="bg-[#1E293B] p-6 rounded-2xl shadow-xl border border-[#334155]"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <h3 className="text-lg font-semibold text-[#F1F5F9] mb-4">🔔 Notification Preferences</h3>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-[#F1F5F9]">Email Notifications</span>
            <ToggleSwitch
              checked={profile.notifications.email}
              onChange={(checked) => setProfile({ ...profile, notifications: { ...profile.notifications, email: checked } })}
            />
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[#F1F5F9]">SMS Notifications</span>
            <ToggleSwitch
              checked={profile.notifications.sms}
              onChange={(checked) => setProfile({ ...profile, notifications: { ...profile.notifications, sms: checked } })}
            />
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[#F1F5F9]">Push Notifications</span>
            <ToggleSwitch
              checked={profile.notifications.push}
              onChange={(checked) => setProfile({ ...profile, notifications: { ...profile.notifications, push: checked } })}
            />
          </div>
        </div>
      </motion.div>

      {/* Security */}
      <motion.div 
        className="bg-[#1E293B] p-6 rounded-2xl shadow-xl border border-[#334155]"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <h3 className="text-lg font-semibold text-[#F1F5F9] mb-4">🛡️ Security</h3>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[#F1F5F9] font-medium">Two-Factor Authentication</p>
            <p className="text-sm text-[#94A3B8]">Add an extra layer of security</p>
          </div>
          <ToggleSwitch
            checked={profile.twoFactor}
            onChange={(checked) => setProfile({ ...profile, twoFactor: checked })}
          />
        </div>
      </motion.div>
    </div>
  );
}
