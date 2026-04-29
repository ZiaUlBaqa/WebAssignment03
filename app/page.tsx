export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 to-blue-800 flex items-center justify-center p-4">
      <div className="text-center text-white">
        <h1 className="text-5xl font-bold mb-4">Property Dealer CRM</h1>
        <p className="text-xl mb-8 opacity-90">
          Professional Real Estate Lead Management System for Pakistan
        </p>
        <div className="space-y-4">
          <p className="text-lg opacity-80">
            Manage leads, assign to agents, track activity, and boost sales
          </p>
          <div className="space-x-4">
            <a
              href="/login"
              className="inline-block px-8 py-3 bg-white text-blue-600 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
            >
              Login
            </a>
            <a
              href="/register"
              className="inline-block px-8 py-3 bg-blue-700 text-white rounded-lg font-semibold hover:bg-blue-800 transition-colors border border-white"
            >
              Sign Up
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
