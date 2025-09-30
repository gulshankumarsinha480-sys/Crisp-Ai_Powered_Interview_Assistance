export default function Hero({ onGetStarted }) {
  return (
    <div className="text-center bg-blue-50 rounded-lg px-4 py-10 sm:px-6 md:px-10 lg:px-16">
      <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-4 leading-snug">
        Welcome to the{" "}
        <span className="text-blue-600 block sm:inline">
          AI Interview Assistant
        </span>
      </h1>

      <p className="text-gray-600 text-sm sm:text-base md:text-lg max-w-md sm:max-w-lg md:max-w-2xl mx-auto mb-8 px-2">
        Upload your resume and practice real-time AI-powered interviews for
        <span className="font-semibold"> Full-Stack (React + Node.js)</span> roles.
      </p>

      <button
        onClick={onGetStarted}
        className="bg-blue-600 text-white text-sm sm:text-base md:text-lg px-6 sm:px-8 py-2 sm:py-3 rounded-lg hover:bg-blue-700 transition-all duration-200 shadow-md hover:shadow-lg"
      >
        🚀 Get Started
      </button>
    </div>
  );
}
