export default function NotFound() {
  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-pink-200 via-red-100 to-purple-200">
      <div className="text-center">
        <h1 className="text-6xl font-bold text-pink-600 mb-4">404</h1>
        <p className="text-2xl text-gray-700 mb-8">Page not found</p>
        <a href="/" className="px-6 py-3 bg-pink-500 hover:bg-pink-600 text-white font-bold rounded-lg">
          Back to proposal
        </a>
      </div>
    </div>
  );
}
