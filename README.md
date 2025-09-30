🤖 AI Interview Assistant

An AI-powered interview automation platform built with React, Redux, and Node.js, designed to streamline candidate interviews, evaluate responses, and provide real-time insights. The system allows interviewees to upload resumes and complete interviews interactively, while interviewers can manage candidates, review results, and export reports — all in one intuitive dashboard.

🚀 Features
👨‍💼 For Interviewee (Candidate)

📤 Resume Upload & Parsing – Upload a resume to auto-fill candidate information.

💬 AI-Powered Interview Chat – Interactive interview chat simulating a real interviewer.

📊 Progress Tracking – See real-time interview progress and completion status.

🧠 Resume or Start New – Continue an unfinished interview or start over fresh.

🔄 Local Storage Reset – Old interview data is cleared automatically when starting new.

🧑‍💻 For Interviewer (Dashboard)

📈 Overview Dashboard – View total candidates, average score, completed, and in-progress interviews.

🔍 Search & Sort – Quickly find candidates by name, email, score, or date.

📑 Candidate Detail View – Inspect complete chat history, interview score, and summary.

📤 Export Options – Download results as PDF or CSV.

🗑️ Permanent Candidate Deletion – Remove a candidate and all their persisted data.

🔁 Real-time State Sync – Automatically reflects updates with Redux-Persist.


## 🚀 Features

- Upload and parse resumes
- Interactive AI-driven chat for interviews
- Dashboard with candidate details and progress
- Timer and progress tracking
- Clean, responsive UI with shadcn/ui components

---

## 🛠 Tech Stack

- **Frontend:** React + Vite  
- **Styling:** Tailwind CSS + shadcn/ui  
- **AI Integration:** OpenAI API  
- **State Management:** Redux Toolkit  

---

## 🔑 Environment Setup

This project uses the **OpenAI API**, so you need an API key for it to work.

1. Clone the repository:
   ```bash
   git clone https://github.com/gulshankumarsinha480-sys/Crisp-Ai_Powered_Interview_Assistance.git
   cd Crisp-Ai_Powered_Interview_Assistance
Install dependencies:

bash
Copy code
npm install
Copy .env.example to .env:

bash
Copy code
cp .env.example .env
Open .env and add your OpenAI API key:

env
Copy code
VITE_OPENAI_API_KEY=sk-xxxxxxxxxxxxxxxx
⚠️ Important: Do NOT commit your real API key. Keep it only in .env.
Use .env.example to show required variables to other developers.




// To get VITE_OPENAI_API_KEY --->follow bellow steps
 
 1.Go to this link to generate VITE_OPENAI_API_KEY : https://platform.openai.com/account/api-keys
 2.Signin there then you get a generate VITE_OPENAI_API_KEY option 
 3. generate it and paste in .env file.

if it not works then go to chatgp and ask how to generate VITE_OPENAI_API_KEY . it will definately give you answwer for key generation.





⚡ Run the project
bash
Copy code
npm run dev
The app will be available at http://localhost:5173 or the next free port.

