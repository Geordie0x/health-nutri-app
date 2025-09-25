'use client';

import Link from 'next/link';
import { useState } from 'react';
import {
  ArrowLeft,
  Settings,
  User,
  Bell,
  Shield,
  Database,
  Moon,
  Sun,
  Globe,
  Smartphone,
  LogOut,
  Trash2,
  Download,
  Upload,
  HelpCircle
} from 'lucide-react';

export default function SettingsPage() {
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [dataSync, setDataSync] = useState(true);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const handleLogout = () => {
    // Clear localStorage and redirect to login
    localStorage.clear();
    window.location.href = '/login';
  };

  const handleDeleteAccount = () => {
    if (showDeleteConfirm) {
      // In real app, would call API to delete account
      localStorage.clear();
      window.location.href = '/';
    } else {
      setShowDeleteConfirm(true);
    }
  };

  const exportData = () => {
    // In real app, would generate and download user data export
    const userData = {
      profile: JSON.parse(localStorage.getItem('userProfile') || '{}'),
      exportDate: new Date().toISOString(),
      dataType: 'NutriTrack User Data Export'
    };

    const dataStr = JSON.stringify(userData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });

    const link = document.createElement('a');
    link.href = URL.createObjectURL(dataBlob);
    link.download = 'nutritrack-data-export.json';
    link.click();
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link href="/dashboard" className="flex items-center text-gray-600 hover:text-gray-900">
              <ArrowLeft className="w-5 h-5 mr-2" />
              Back to Dashboard
            </Link>

            <div className="flex items-center">
              <Settings className="w-5 h-5 text-blue-600 mr-2" />
              <h1 className="text-xl font-bold text-gray-900">Settings</h1>
            </div>

            <div className="w-24"></div>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">App Settings</h2>
          <p className="text-gray-600">Manage your preferences and account settings</p>
        </div>

        <div className="space-y-6">
          {/* Account Settings */}
          <div className="card">
            <div className="flex items-center mb-4">
              <User className="w-5 h-5 text-blue-600 mr-2" />
              <h3 className="text-lg font-semibold text-gray-900">Account</h3>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between py-3 border-b border-gray-100">
                <div>
                  <h4 className="font-medium text-gray-900">Profile Information</h4>
                  <p className="text-sm text-gray-600">Update your personal details and nutrition goals</p>
                </div>
                <Link href="/goals" className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                  Edit →
                </Link>
              </div>

              <div className="flex items-center justify-between py-3 border-b border-gray-100">
                <div>
                  <h4 className="font-medium text-gray-900">Password</h4>
                  <p className="text-sm text-gray-600">Change your account password</p>
                </div>
                <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                  Change
                </button>
              </div>

              <div className="flex items-center justify-between py-3">
                <div>
                  <h4 className="font-medium text-gray-900">Email Preferences</h4>
                  <p className="text-sm text-gray-600">Manage email notifications and updates</p>
                </div>
                <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                  Manage
                </button>
              </div>
            </div>
          </div>

          {/* Notifications */}
          <div className="card">
            <div className="flex items-center mb-4">
              <Bell className="w-5 h-5 text-orange-600 mr-2" />
              <h3 className="text-lg font-semibold text-gray-900">Notifications</h3>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium text-gray-900">Push Notifications</h4>
                  <p className="text-sm text-gray-600">Meal reminders and goal achievements</p>
                </div>
                <button
                  onClick={() => setNotificationsEnabled(!notificationsEnabled)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    notificationsEnabled ? 'bg-blue-600' : 'bg-gray-200'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      notificationsEnabled ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium text-gray-900">Daily Summary</h4>
                  <p className="text-sm text-gray-600">End-of-day nutrition summary</p>
                </div>
                <button
                  onClick={() => setDataSync(!dataSync)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    dataSync ? 'bg-blue-600' : 'bg-gray-200'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      dataSync ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>

          {/* Appearance */}
          <div className="card">
            <div className="flex items-center mb-4">
              <Sun className="w-5 h-5 text-yellow-600 mr-2" />
              <h3 className="text-lg font-semibold text-gray-900">Appearance</h3>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium text-gray-900">Dark Mode</h4>
                  <p className="text-sm text-gray-600">Toggle between light and dark themes</p>
                </div>
                <button
                  onClick={() => setDarkMode(!darkMode)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    darkMode ? 'bg-blue-600' : 'bg-gray-200'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      darkMode ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium text-gray-900">Language</h4>
                  <p className="text-sm text-gray-600">Currently: English</p>
                </div>
                <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                  Change
                </button>
              </div>
            </div>
          </div>

          {/* Data & Privacy */}
          <div className="card">
            <div className="flex items-center mb-4">
              <Shield className="w-5 h-5 text-green-600 mr-2" />
              <h3 className="text-lg font-semibold text-gray-900">Data & Privacy</h3>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between py-3 border-b border-gray-100">
                <div>
                  <h4 className="font-medium text-gray-900">Export Your Data</h4>
                  <p className="text-sm text-gray-600">Download a copy of all your nutrition data</p>
                </div>
                <button
                  onClick={exportData}
                  className="flex items-center text-blue-600 hover:text-blue-700 text-sm font-medium"
                >
                  <Download className="w-4 h-4 mr-1" />
                  Export
                </button>
              </div>

              <div className="flex items-center justify-between py-3 border-b border-gray-100">
                <div>
                  <h4 className="font-medium text-gray-900">Privacy Policy</h4>
                  <p className="text-sm text-gray-600">Review how we handle your data</p>
                </div>
                <Link href="/privacy" className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                  View
                </Link>
              </div>

              <div className="flex items-center justify-between py-3">
                <div>
                  <h4 className="font-medium text-gray-900">Terms of Service</h4>
                  <p className="text-sm text-gray-600">Review our terms and conditions</p>
                </div>
                <Link href="/terms" className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                  View
                </Link>
              </div>
            </div>
          </div>

          {/* Support */}
          <div className="card">
            <div className="flex items-center mb-4">
              <HelpCircle className="w-5 h-5 text-purple-600 mr-2" />
              <h3 className="text-lg font-semibold text-gray-900">Support</h3>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between py-3 border-b border-gray-100">
                <div>
                  <h4 className="font-medium text-gray-900">Help Center</h4>
                  <p className="text-sm text-gray-600">Find answers to common questions</p>
                </div>
                <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                  Visit
                </button>
              </div>

              <div className="flex items-center justify-between py-3 border-b border-gray-100">
                <div>
                  <h4 className="font-medium text-gray-900">Contact Support</h4>
                  <p className="text-sm text-gray-600">Get help from our support team</p>
                </div>
                <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                  Contact
                </button>
              </div>

              <div className="flex items-center justify-between py-3">
                <div>
                  <h4 className="font-medium text-gray-900">App Version</h4>
                  <p className="text-sm text-gray-600">v1.0.0 (Build 2024.09.25)</p>
                </div>
                <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                  Check Updates
                </button>
              </div>
            </div>
          </div>

          {/* Account Actions */}
          <div className="card">
            <div className="flex items-center mb-4">
              <Database className="w-5 h-5 text-red-600 mr-2" />
              <h3 className="text-lg font-semibold text-gray-900">Account Actions</h3>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between py-3 border-b border-gray-100">
                <div>
                  <h4 className="font-medium text-gray-900">Sign Out</h4>
                  <p className="text-sm text-gray-600">Sign out of your account on this device</p>
                </div>
                <button
                  onClick={handleLogout}
                  className="flex items-center text-blue-600 hover:text-blue-700 text-sm font-medium"
                >
                  <LogOut className="w-4 h-4 mr-1" />
                  Sign Out
                </button>
              </div>

              <div className="flex items-center justify-between py-3">
                <div>
                  <h4 className="font-medium text-red-700">Delete Account</h4>
                  <p className="text-sm text-red-600">Permanently delete your account and all data</p>
                </div>
                <button
                  onClick={handleDeleteAccount}
                  className={`flex items-center text-sm font-medium transition-colors ${
                    showDeleteConfirm
                      ? 'text-red-700 hover:text-red-800'
                      : 'text-red-600 hover:text-red-700'
                  }`}
                >
                  <Trash2 className="w-4 h-4 mr-1" />
                  {showDeleteConfirm ? 'Confirm Delete' : 'Delete'}
                </button>
              </div>

              {showDeleteConfirm && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <p className="text-red-800 text-sm mb-3">
                    <strong>Warning:</strong> This action cannot be undone. All your nutrition data, meal plans, and account information will be permanently deleted.
                  </p>
                  <div className="flex space-x-3">
                    <button
                      onClick={() => setShowDeleteConfirm(false)}
                      className="text-sm text-gray-600 hover:text-gray-800"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleDeleteAccount}
                      className="text-sm text-red-700 hover:text-red-800 font-medium"
                    >
                      Yes, Delete My Account
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}