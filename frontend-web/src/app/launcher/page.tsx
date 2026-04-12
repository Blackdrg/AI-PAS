"use client";

export default function LauncherPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-sky-50 to-white">
      <div className="bg-white rounded-2xl shadow-2xl p-10 w-full max-w-2xl">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">AI-Powered Automation — Launcher</h1>
            <p className="text-sm text-gray-600 mt-1">Access dashboards, admin panel and monitoring tools quickly.</p>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-4">
          <a href="/" className="block p-6 rounded-lg border hover:shadow-md">
            <h3 className="font-semibold text-lg">User Dashboard</h3>
            <p className="text-sm text-gray-500 mt-1">Open the main web app dashboard.</p>
          </a>
          <a href="http://localhost:3002" target="_blank" rel="noreferrer" className="block p-6 rounded-lg border hover:shadow-md">
            <h3 className="font-semibold text-lg">Admin Dashboard</h3>
            <p className="text-sm text-gray-500 mt-1">Open the admin control panel.</p>
          </a>
          <a href="http://localhost:8501" target="_blank" rel="noreferrer" className="block p-6 rounded-lg border hover:shadow-md">
            <h3 className="font-semibold text-lg">Streamlit Dashboard</h3>
            <p className="text-sm text-gray-500 mt-1">Open analytics and demos.</p>
          </a>
          <a href="http://localhost:5000" target="_blank" rel="noreferrer" className="block p-6 rounded-lg border hover:shadow-md">
            <h3 className="font-semibold text-lg">Backend API</h3>
            <p className="text-sm text-gray-500 mt-1">Open the API root for quick checks.</p>
          </a>
        </div>

        <div className="mt-6 text-sm text-gray-500">Ensure services are running. Use the `start-all.bat` script to start everything.</div>
      </div>
    </div>
  );
}
