import Link from 'next/link';
import { ArrowLeft, Lock, Eye, Shield, Database } from 'lucide-react';

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link href="/signup" className="flex items-center text-gray-600 hover:text-gray-900">
              <ArrowLeft className="w-5 h-5 mr-2" />
              Back to Sign Up
            </Link>

            <div className="flex items-center">
              <Lock className="w-5 h-5 text-blue-600 mr-2" />
              <h1 className="text-xl font-bold text-gray-900">Privacy Policy</h1>
            </div>

            <div className="w-24"></div>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-lg shadow-sm p-8">
          <div className="mb-6">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Privacy Policy</h1>
            <p className="text-gray-600">Last updated: {new Date().toLocaleDateString()}</p>
          </div>

          <div className="space-y-6 text-gray-700">
            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">1. Information We Collect</h2>
              <div className="space-y-4">
                <div className="flex items-start">
                  <Database className="w-5 h-5 text-blue-600 mr-3 mt-0.5" />
                  <div>
                    <p className="font-medium text-gray-900 mb-1">Personal Information</p>
                    <p className="text-sm">Name, email address, age, gender, height, weight, and health goals you provide during registration and profile setup.</p>
                  </div>
                </div>
                <div className="flex items-start">
                  <Eye className="w-5 h-5 text-green-600 mr-3 mt-0.5" />
                  <div>
                    <p className="font-medium text-gray-900 mb-1">Usage Data</p>
                    <p className="text-sm">Food logging data, meal plans, nutrition tracking, and app usage patterns to improve your experience.</p>
                  </div>
                </div>
                <div className="flex items-start">
                  <Shield className="w-5 h-5 text-purple-600 mr-3 mt-0.5" />
                  <div>
                    <p className="font-medium text-gray-900 mb-1">Device Information</p>
                    <p className="text-sm">Device type, operating system, app version, and unique device identifiers for technical support.</p>
                  </div>
                </div>
              </div>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">2. How We Use Your Information</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-blue-50 p-4 rounded-lg">
                  <h3 className="font-medium text-blue-900 mb-2">Service Provision</h3>
                  <ul className="text-sm text-blue-800 space-y-1">
                    <li>• Calculate personalized nutrition targets</li>
                    <li>• Track your daily food intake and progress</li>
                    <li>• Generate meal plans and recommendations</li>
                    <li>• Provide nutrition analytics and insights</li>
                  </ul>
                </div>
                <div className="bg-green-50 p-4 rounded-lg">
                  <h3 className="font-medium text-green-900 mb-2">App Improvement</h3>
                  <ul className="text-sm text-green-800 space-y-1">
                    <li>• Analyze usage patterns to improve features</li>
                    <li>• Fix bugs and technical issues</li>
                    <li>• Develop new functionality</li>
                    <li>• Enhance user experience</li>
                  </ul>
                </div>
              </div>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">3. Information Sharing and Disclosure</h2>
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
                <div className="flex items-center">
                  <Shield className="w-5 h-5 text-red-600 mr-2" />
                  <p className="font-medium text-red-800">We do not sell, trade, or share your personal health data with third parties.</p>
                </div>
              </div>
              <p className="mb-4">We may share your information only in these limited circumstances:</p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li><strong>With your consent:</strong> When you explicitly agree to share data with integrated services</li>
                <li><strong>Legal compliance:</strong> When required by law, legal process, or government request</li>
                <li><strong>Service providers:</strong> With trusted partners who help operate our service (under strict confidentiality agreements)</li>
                <li><strong>Safety protection:</strong> To protect the rights, property, or safety of our users or others</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">4. Data Security</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <Lock className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                  <h3 className="font-medium text-gray-900 mb-1">Encryption</h3>
                  <p className="text-sm text-gray-600">Data encrypted in transit and at rest</p>
                </div>
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <Shield className="w-8 h-8 text-green-600 mx-auto mb-2" />
                  <h3 className="font-medium text-gray-900 mb-1">Access Control</h3>
                  <p className="text-sm text-gray-600">Strict access controls and authentication</p>
                </div>
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <Database className="w-8 h-8 text-purple-600 mx-auto mb-2" />
                  <h3 className="font-medium text-gray-900 mb-1">Secure Storage</h3>
                  <p className="text-sm text-gray-600">Industry-standard secure data centers</p>
                </div>
              </div>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">5. Your Privacy Rights</h2>
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="font-medium text-blue-900 mb-3">You have the right to:</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm text-blue-800">
                  <div>• Access your personal data</div>
                  <div>• Correct inaccurate information</div>
                  <div>• Delete your account and data</div>
                  <div>• Export your data</div>
                  <div>• Restrict data processing</div>
                  <div>• Withdraw consent</div>
                </div>
              </div>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">6. Data Retention</h2>
              <p className="mb-4">
                We retain your personal information for as long as necessary to provide our services and fulfill the purposes outlined in this privacy policy.
              </p>
              <p>
                When you delete your account, we will delete your personal data within 30 days, except where we are required to retain it by law.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">7. Children's Privacy</h2>
              <p className="mb-4">
                Our service is not intended for children under 13 years of age. We do not knowingly collect personal information from children under 13.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">8. International Data Transfers</h2>
              <p className="mb-4">
                Your information may be transferred to and processed in countries other than your own. We ensure appropriate safeguards are in place to protect your data.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">9. Changes to This Policy</h2>
              <p className="mb-4">
                We may update this privacy policy from time to time. We will notify you of any material changes by posting the new policy and updating the "Last updated" date.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">10. Contact Us</h2>
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="mb-2">If you have any questions about this Privacy Policy, please contact us:</p>
                <p className="text-sm">
                  <strong>Email:</strong> privacy@nutritrack.app<br />
                  <strong>Address:</strong> Data Protection Officer, NutriTrack Inc.<br />
                  <strong>Phone:</strong> +1 (555) 123-4567
                </p>
              </div>
            </section>
          </div>

          <div className="mt-8 pt-6 border-t border-gray-200 text-center">
            <Link href="/signup" className="btn-primary">
              I Understand This Policy
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}