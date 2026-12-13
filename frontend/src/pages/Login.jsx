import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { Ticket, Mail, Lock, ArrowRight } from 'lucide-react';
import { apiRequest } from '../config/api';

function Login() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  function handleChange(e) {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();

    setError('');
    setLoading(true);

    try {
      const result = await apiRequest('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify(formData),
      });

      // Save authentication token
      localStorage.setItem('stagepass_token', result.token);

      // Save user details
      localStorage.setItem(
        'stagepass_user',
        JSON.stringify(result.user)
      );

      // Redirect to homepage
      navigate('/');

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#faf9f6] px-5 py-10">

      <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-xl">

        <Link to="/" className="mb-8 flex items-center gap-2">
          <div className="rounded-xl bg-violet-600 p-3 text-white">
            <Ticket size={24} />
          </div>

          <span className="text-2xl font-extrabold">
            Stage<span className="text-violet-600">Pass.</span>
          </span>
        </Link>

        <h1 className="text-3xl font-extrabold">
          Welcome Back!
        </h1>

        <p className="mt-2 text-gray-500">
          Login to discover amazing events.
        </p>

        {error && (
          <div className="mt-5 rounded-xl bg-red-50 p-3 text-sm text-red-600">
            {error}
          </div>
        )}

        <form
          className="mt-8 space-y-5"
          onSubmit={handleSubmit}
        >

          <div>
            <label htmlFor="email" className="mb-2 block font-semibold">
              Email Address
            </label>

            <div className="flex items-center rounded-xl border border-gray-200 px-4 focus-within:border-violet-600">
              <Mail size={19} className="text-gray-400" />

              <input
                id="email"
                name="email"
                type="email"
                placeholder="Enter your email"
                value={formData.email}
                onChange={handleChange}
                required
                className="w-full bg-transparent px-3 py-3 outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="password" className="mb-2 block font-semibold">
              Password
            </label>

            <div className="flex items-center rounded-xl border border-gray-200 px-4 focus-within:border-violet-600">
              <Lock size={19} className="text-gray-400" />

              <input
                id="password"
                name="password"
                type="password"
                placeholder="Enter your password"
                value={formData.password}
                onChange={handleChange}
                required
                className="w-full bg-transparent px-3 py-3 outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 py-4 font-bold text-white transition hover:bg-violet-700 disabled:opacity-60"
          >
            {loading ? 'Logging in...' : 'Login'}
            {!loading && <ArrowRight size={19} />}
          </button>

        </form>

        <p className="mt-6 text-center text-gray-500">
          Don't have an account?{' '}
          <Link
            to="/register"
            className="font-bold text-violet-600 hover:underline"
          >
            Register
          </Link>
        </p>

        <Link
          to="/"
          className="mt-6 block text-center text-sm text-gray-400 hover:text-violet-600"
        >
          Back to Home
        </Link>

      </div>
    </div>
  );
}

export default Login;