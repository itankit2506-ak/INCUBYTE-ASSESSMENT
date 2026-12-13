import { useState } from 'react';
import { Link } from 'react-router';
import { Ticket } from 'lucide-react';
import { apiRequest } from '../config/api';

function Register() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  function handleChange(e) {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();

    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const result = await apiRequest('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify(formData),
      });

      setSuccess(result.message || 'Account created successfully.');

      setFormData({
        name: '',
        email: '',
        password: '',
      });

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
          Create Account
        </h1>

        <p className="mt-2 text-gray-500">
          Join StagePass and discover amazing experiences.
        </p>

        {error && (
          <div className="mt-5 rounded-xl bg-red-50 p-3 text-sm text-red-600">
            {error}
          </div>
        )}

        {success && (
          <div className="mt-5 rounded-xl bg-green-50 p-3 text-sm text-green-700">
            {success}
            <p className="mt-2">
              You can now <Link to="/login" className="font-bold underline">login</Link>.
            </p>
          </div>
        )}

        <form
          className="mt-8 space-y-5"
          onSubmit={handleSubmit}
        >

          <div>
            <label htmlFor="name" className="mb-2 block font-semibold">
              Full Name
            </label>

            <input
              id="name"
              name="name"
              type="text"
              placeholder="Enter your name"
              value={formData.name}
              onChange={handleChange}
              required
              className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-violet-600"
            />
          </div>

          <div>
            <label htmlFor="email" className="mb-2 block font-semibold">
              Email Address
            </label>

            <input
              id="email"
              name="email"
              type="email"
              placeholder="Enter your email"
              value={formData.email}
              onChange={handleChange}
              required
              className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-violet-600"
            />
          </div>

          <div>
            <label htmlFor="password" className="mb-2 block font-semibold">
              Password
            </label>

            <input
              id="password"
              name="password"
              type="password"
              placeholder="Create a password"
              value={formData.password}
              onChange={handleChange}
              minLength={8}
              required
              className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-violet-600"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-violet-600 py-4 font-bold text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>

        </form>

        <p className="mt-6 text-center text-gray-500">
          Already have an account?{' '}
          <Link to="/login" className="font-bold text-violet-600">
            Login
          </Link>
        </p>

      </div>
    </div>
  );
}

export default Register;