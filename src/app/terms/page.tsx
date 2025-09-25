import Link from 'next/link';
import { ArrowLeft, Shield, FileText } from 'lucide-react';

export default function TermsPage() {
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
              <FileText className="w-5 h-5 text-blue-600 mr-2" />
              <h1 className="text-xl font-bold text-gray-900">Terms of Service</h1>
            </div>

            <div className="w-24"></div>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-lg shadow-sm p-8">
          <div className="mb-6">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Terms of Service</h1>
            <p className="text-gray-600">Last updated: {new Date().toLocaleDateString()}</p>
          </div>

          <div className="space-y-6 text-gray-700">
            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">1. Acceptance of Terms</h2>
              <p className="mb-4">
                By accessing and using NutriTrack ("the Service"), you accept and agree to be bound by the terms and provision of this agreement.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">2. Description of Service</h2>
              <p className="mb-4">
                NutriTrack is a nutrition tracking application that helps users monitor their daily food intake, set nutrition goals, and track their progress toward health objectives.
              </p>
              <p>
                The Service provides tools for food logging, meal planning, nutrition analysis, and progress tracking. All nutritional information is provided for educational purposes only.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">3. User Responsibilities</h2>
              <div className="space-y-3">
                <p><strong>Account Security:</strong> You are responsible for maintaining the confidentiality of your account and password.</p>
                <p><strong>Accurate Information:</strong> You agree to provide accurate, current, and complete information during registration and use.</p>
                <p><strong>Appropriate Use:</strong> You agree to use the Service only for lawful purposes and in accordance with these Terms.</p>
                <p><strong>Health Decisions:</strong> Any nutrition or health-related decisions should be made in consultation with qualified healthcare professionals.</p>
              </div>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">4. Health and Medical Disclaimer</h2>
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <div className="flex items-start">
                  <Shield className="w-5 h-5 text-yellow-600 mr-2 mt-0.5" />
                  <div>
                    <p className="font-medium text-yellow-800 mb-2">Important Health Notice</p>
                    <p className="text-yellow-700 text-sm">
                      NutriTrack is not a medical device or healthcare service. The information provided is for educational purposes only.
                      Always consult with healthcare professionals before making significant dietary or lifestyle changes.
                    </p>
                  </div>
                </div>
              </div>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">5. Privacy and Data</h2>
              <p className="mb-4">
                Your privacy is important to us. Please review our Privacy Policy, which also governs your use of the Service, to understand our practices.
              </p>
              <p>
                We collect and use your information to provide and improve our services. We do not sell or share your personal health data with third parties without your consent.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">6. Intellectual Property</h2>
              <p className="mb-4">
                The Service and its original content, features, and functionality are owned by NutriTrack and are protected by international copyright, trademark, patent, trade secret, and other intellectual property laws.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">7. Limitation of Liability</h2>
              <p className="mb-4">
                In no event shall NutriTrack, nor its directors, employees, partners, agents, suppliers, or affiliates, be liable for any indirect, incidental, special, consequential, or punitive damages.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">8. Termination</h2>
              <p className="mb-4">
                We may terminate or suspend your account and bar access to the Service immediately, without prior notice or liability, under our sole discretion, for any reason whatsoever.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">9. Changes to Terms</h2>
              <p className="mb-4">
                We reserve the right, at our sole discretion, to modify or replace these Terms at any time. If a revision is material, we will provide at least 30 days notice prior to any new terms taking effect.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">10. Contact Information</h2>
              <p>
                If you have any questions about these Terms of Service, please contact us at:
                <br />
                Email: support@nutritrack.app
              </p>
            </section>
          </div>

          <div className="mt-8 pt-6 border-t border-gray-200 text-center">
            <Link href="/signup" className="btn-primary">
              I Accept These Terms
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}