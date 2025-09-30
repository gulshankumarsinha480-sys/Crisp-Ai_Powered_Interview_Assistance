import { Link, useLocation } from "react-router-dom"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"

export default function Header() {
  const location = useLocation()
  const currentTab =
    location.pathname === "/dashboard" ? "interviewer" : "interviewee"

  return (
    <header className="w-full border-b bg-white shadow-sm mb-6">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        {/* Logo / Brand */}
        <h1 className="text-xl font-bold text-blue-600">AI Interview Assistant</h1>

        {/* Navigation Tabs (shadcn) */}
        <Tabs value={currentTab} className="w-auto">
          <TabsList>
            <TabsTrigger value="interviewee" asChild>
              <Link to="/">Interviewee</Link>
            </TabsTrigger>
            <TabsTrigger value="interviewer" asChild>
              <Link to="/dashboard">Interviewer</Link>
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>
    </header>
  )
}
