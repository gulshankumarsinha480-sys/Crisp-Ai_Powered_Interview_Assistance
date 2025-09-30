export default function Hero({ onGetStarted }) {
  return (
    <div className="text-center bg-blue-50 rounded-lg p-10">
      <h1 className="text-3xl font-bold mb-2">
        Welcome to the <span className="text-blue-600">AI Interview Assistant</span>
      </h1>
      <p className="text-gray-600 max-w-xl mx-auto mb-6">
        Upload your resume and practice real-time AI-powered interviews for Full-Stack (React + Node.js) roles.
      </p>
      <button
        onClick={onGetStarted} // ✅ calls scroll function
        className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
      >
        Get Started
      </button>
    </div>
  )
}
