import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { LogIn, Loader2, Users, Database, Shield } from 'lucide-react';
import { setupMockData, TEST_USERS } from '../../scripts/setupMockData';
import { createAdminUser, ADMIN_CREDENTIALS } from '../../scripts/createAdmin';

export default function LoginPage() {
  const { signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showSignUp, setShowSignUp] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [creatingAdmin, setCreatingAdmin] = useState(false);

  useEffect(() => {
    const initAdmin = async () => {
      try {
        await createAdminUser();
      } catch (err) {
        console.error('Failed to initialize admin user:', err);
      }
    };
    initAdmin();
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const { error } = await signIn(email, password);

    if (error) {
      setError(error.message);
    }
    setLoading(false);
  };

  const handleSeedDatabase = async () => {
    setSeeding(true);
    setError('');
    try {
      await setupMockData();
      alert('Database seeded successfully! You can now log in with the test credentials.');
    } catch (err: any) {
      setError(err.message || 'Failed to seed database');
    } finally {
      setSeeding(false);
    }
  };

  const handleCreateAdmin = async () => {
    setCreatingAdmin(true);
    setError('');
    try {
      const result = await createAdminUser();
      if (result.existed) {
        alert('Admin user already exists. You can log in with the credentials shown.');
      } else {
        alert('Admin user created successfully! You can now log in.');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to create admin user');
    } finally {
      setCreatingAdmin(false);
    }
  };

  const handleQuickLogin = (userEmail: string, userPassword: string) => {
    setEmail(userEmail);
    setPassword(userPassword);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-blue-50 p-4">
      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-8 rounded-2xl shadow-xl border border-gray-100">
          <div className="flex items-center justify-center mb-8">
            <div className="bg-blue-600 p-3 rounded-xl">
              <LogIn className="w-8 h-8 text-white" />
            </div>
          </div>

          <h1 className="text-3xl font-bold text-center mb-2 text-gray-900">
            {showSignUp ? 'Create Account' : 'Welcome Back'}
          </h1>
          <p className="text-center text-gray-600 mb-8">
            {showSignUp
              ? 'Sign up to start managing projects'
              : 'Sign in to your project management account'}
          </p>

          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
              {error}
            </div>
          )}

          {showSignUp ? (
            <SignUpForm onBack={() => setShowSignUp(false)} />
          ) : (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                  placeholder="you@example.com"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Password
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                  placeholder="Enter your password"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 rounded-lg transition flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Signing in...
                  </>
                ) : (
                  'Sign In'
                )}
              </button>
            </form>
          )}

          <div className="mt-6 text-center">
            <button
              onClick={() => setShowSignUp(!showSignUp)}
              className="text-blue-600 hover:text-blue-700 text-sm font-medium"
            >
              {showSignUp ? 'Already have an account? Sign In' : "Don't have an account? Sign Up"}
            </button>
          </div>
        </div>

        <div className="bg-gradient-to-br from-blue-600 to-blue-700 p-8 rounded-2xl shadow-xl text-white">
          <div className="flex items-center gap-3 mb-6">
            <Shield className="w-8 h-8" />
            <h2 className="text-2xl font-bold">Admin Credentials</h2>
          </div>

          <div className="bg-white/10 backdrop-blur-sm rounded-lg p-5 mb-6 border-2 border-white/30">
            <div className="flex items-start justify-between mb-3">
              <div>
                <p className="font-bold text-xl">System Administrator</p>
                <p className="text-blue-100 text-sm">Full Access</p>
              </div>
              <span className="bg-green-500 text-white text-xs px-3 py-1 rounded-full font-semibold">ADMIN</span>
            </div>
            <div className="space-y-2 text-sm bg-black/20 rounded-lg p-4">
              <p className="flex items-center justify-between">
                <span className="text-blue-200">Email:</span>
                <span className="font-mono font-semibold text-lg">{ADMIN_CREDENTIALS.email}</span>
              </p>
              <p className="flex items-center justify-between">
                <span className="text-blue-200">Password:</span>
                <span className="font-mono font-semibold text-lg">{ADMIN_CREDENTIALS.password}</span>
              </p>
            </div>
            <button
              onClick={() => handleQuickLogin(ADMIN_CREDENTIALS.email, ADMIN_CREDENTIALS.password)}
              className="w-full mt-4 bg-white text-blue-600 hover:bg-blue-50 font-semibold py-2.5 rounded-lg transition"
            >
              Use Admin Credentials
            </button>
          </div>

          <div className="border-t border-white/20 pt-6 mb-6">
            <button
              onClick={handleCreateAdmin}
              disabled={creatingAdmin}
              className="w-full bg-white/20 hover:bg-white/30 backdrop-blur-sm text-white font-medium py-3 rounded-lg transition flex items-center justify-center gap-2 disabled:opacity-50 mb-2"
            >
              {creatingAdmin ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Creating Admin...
                </>
              ) : (
                <>
                  <Shield className="w-5 h-5" />
                  Create Admin User
                </>
              )}
            </button>
            <p className="text-blue-100 text-xs text-center">
              Click to ensure admin user exists in the database
            </p>
          </div>

          <div className="flex items-center gap-3 mb-4">
            <Users className="w-6 h-6" />
            <h3 className="text-xl font-bold">Test Credentials</h3>
          </div>

          <p className="text-blue-100 mb-4 text-sm">
            Additional demo accounts to explore different user roles.
          </p>

          <div className="space-y-2 mb-6 max-h-64 overflow-y-auto">
            {TEST_USERS.map((user, index) => (
              <div
                key={index}
                className="bg-white/10 backdrop-blur-sm rounded-lg p-3 hover:bg-white/20 transition cursor-pointer"
                onClick={() => handleQuickLogin(user.email, user.password)}
              >
                <div className="flex items-start justify-between mb-1">
                  <div>
                    <p className="font-semibold">{user.full_name}</p>
                    <p className="text-blue-100 text-xs capitalize">{user.role.replace('_', ' ')}</p>
                  </div>
                  <span className="text-xs bg-white/20 px-2 py-1 rounded">Click</span>
                </div>
                <div className="space-y-1 text-xs">
                  <p className="flex items-center gap-2">
                    <span className="text-blue-200">Email:</span>
                    <span className="font-mono">{user.email}</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <span className="text-blue-200">Password:</span>
                    <span className="font-mono">{user.password}</span>
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="border-t border-white/20 pt-6">
            <button
              onClick={handleSeedDatabase}
              disabled={seeding}
              className="w-full bg-white/20 hover:bg-white/30 backdrop-blur-sm text-white font-medium py-3 rounded-lg transition flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {seeding ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Seeding Database...
                </>
              ) : (
                <>
                  <Database className="w-5 h-5" />
                  Seed Database with Mock Data
                </>
              )}
            </button>
            <p className="text-blue-100 text-xs mt-3 text-center">
              Creates projects, tasks, vendors, and sample data for testing
            </p>
          </div>

          <div className="mt-6 p-4 bg-white/10 rounded-lg">
            <h3 className="font-semibold mb-2">Role Permissions:</h3>
            <ul className="text-sm space-y-1 text-blue-100">
              <li>• <strong>Admin:</strong> Full system access</li>
              <li>• <strong>Project Manager:</strong> Create/manage projects & tasks</li>
              <li>• <strong>Task Owner:</strong> Update assigned tasks</li>
              <li>• <strong>Vendor:</strong> View & update vendor tasks</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

function SignUpForm({ onBack }: { onBack: () => void }) {
  const { signUp } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const { error } = await signUp(email, password, fullName);

    if (error) {
      setError(error.message);
    } else {
      setSuccess(true);
    }
    setLoading(false);
  };

  if (success) {
    return (
      <div className="text-center py-8">
        <div className="bg-green-50 border border-green-200 text-green-700 rounded-lg p-4 mb-4">
          Account created successfully! You can now sign in.
        </div>
        <button
          onClick={onBack}
          className="text-blue-600 hover:text-blue-700 font-medium"
        >
          Back to Sign In
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSignUp} className="space-y-4">
      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
          {error}
        </div>
      )}

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Full Name
        </label>
        <input
          type="text"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
          placeholder="John Doe"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Email Address
        </label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
          placeholder="you@example.com"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Password
        </label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
          placeholder="Minimum 6 characters"
          required
          minLength={6}
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 rounded-lg transition flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loading ? (
          <>
            <Loader2 className="w-5 h-5 mr-2 animate-spin" />
            Creating account...
          </>
        ) : (
          'Sign Up'
        )}
      </button>
    </form>
  );
}
