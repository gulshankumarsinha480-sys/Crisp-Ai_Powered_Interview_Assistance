import { Link, useLocation } from "react-router-dom"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"

export default function Header() {
  const location = useLocation()
  const currentTab =
    location.pathname === "/dashboard" ? "interviewer" : "interviewee"

  return (
    <header className="w-full border-b bg-white shadow-sm mb-6">
      <div className="max-w-6xl mx-auto px-4 py-3 flex flex-col sm:flex-row items-center justify-between gap-4 sm:gap-0">
        
        {/* Logo / Brand */}
        <h1 className="text-2xl sm:text-xl font-bold text-blue-600 text-center sm:text-left">
          AI Interview Assistant
        </h1>

        {/* Navigation Tabs */}
        <Tabs value={currentTab} className="w-full sm:w-auto">
          <TabsList className="flex w-full sm:w-auto justify-center sm:justify-start">
            <TabsTrigger 
              value="interviewee" 
              asChild 
              className="flex-1 sm:flex-none text-sm sm:text-base"
            >
              <Link to="/">Interviewee</Link>
            </TabsTrigger>
            <TabsTrigger 
              value="interviewer" 
              asChild 
              className="flex-1 sm:flex-none text-sm sm:text-base"
            >
              <Link to="/dashboard">Interviewer</Link>
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>
    </header>
  )
}
