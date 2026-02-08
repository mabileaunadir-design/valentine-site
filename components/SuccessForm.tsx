'use client';

import { FormEvent, useState } from 'react';

interface SuccessFormProps {
  noCount: number;
  sessionId: string;
}

export default function SuccessForm({ noCount, sessionId }: SuccessFormProps) {
  const [formData, setFormData] = useState({
    fullName: '',
    address: '',
    note: '',
  });
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (!formData.address.trim()) {
      setError('Address is required');
      setLoading(false);
      return;
    }

    try {
      const response = await fetch('/api/valentine', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId,
          noCount,
          fullName: formData.fullName,
          address: formData.address,
          note: formData.note,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to submit');
      }

      setSubmitted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="w-full max-w-sm mx-auto p-8 bg-white rounded-3xl shadow-2xl text-center card-enter">
        <h2 className="text-3xl font-bold text-pink-600 mb-4">Sent! 💝</h2>
        <p className="text-lg text-gray-600">Your gift is on the way!</p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-sm mx-auto p-8 bg-white rounded-3xl shadow-2xl card-enter">
      <div className="text-center mb-6">
        <h2 className="text-3xl font-bold text-pink-600 mb-4">Congratulations, you&apos;re my Valentine! 💖</h2>
        <p className="text-gray-600">Enter your address to receive your gift.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Full Name */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">Full Name (optional)</label>
          <input
            type="text"
            name="fullName"
            value={formData.fullName}
            onChange={handleChange}
            placeholder="Your name"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500"
          />
        </div>

        {/* Address */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Address <span className="text-red-500">&apos;*&apos;</span>
          </label>
          <textarea
            name="address"
            value={formData.address}
            onChange={handleChange}
            placeholder="Your delivery address"
            rows={4}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 resize-none"
            required
          />
        </div>

        {/* Note */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">Note (optional)</label>
          <textarea
            name="note"
            value={formData.note}
            onChange={handleChange}
            placeholder="Any special message?"
            rows={2}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 resize-none"
          />
        </div>

        {/* Error */}
        {error && <p className="text-red-500 text-sm">{error}</p>}

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading || submitted}
          className="w-full py-3 bg-pink-500 hover:bg-pink-600 disabled:bg-gray-400 text-white font-bold rounded-lg transition-all duration-300 active:scale-95"
        >
          {loading ? 'Sending...' : 'Send my address'}
        </button>
      </form>
    </div>
  );
}
