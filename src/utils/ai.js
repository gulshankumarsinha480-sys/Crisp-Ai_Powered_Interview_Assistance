import OpenAI from "openai";

const client = new OpenAI({
  apiKey: import.meta.env.VITE_OPENAI_API_KEY,
  dangerouslyAllowBrowser: true, // Not safe for production
});

//50 EASY Questions
const easyQuestions = [
  "What is React?",
  "Explain useState hook.",
  "What is JSX?",
  "Difference between props and state?",
  "What are functional components?",
  "What is a component in React?",
  "What is a hook?",
  "How do you pass data between components?",
  "What is the purpose of useEffect?",
  "How do you conditionally render components?",
  "What is a key in React lists?",
  "What is a controlled component?",
  "What is an uncontrolled component?",
  "How do you handle events in React?",
  "What is the difference between class and functional components?",
  "What is the purpose of defaultProps?",
  "What is prop drilling?",
  "How do you prevent re-renders?",
  "What is memoization in React?",
  "How to create a custom hook?",
  "What is ReactDOM used for?",
  "What are fragments in React?",
  "What is React Router?",
  "What is the difference between BrowserRouter and HashRouter?",
  "What is the role of index.js?",
  "What is a pure component?",
  "What is reconciliation?",
  "What is the difference between useMemo and useCallback?",
  "How to handle forms in React?",
  "What is Context API?",
  "What is a React key warning?",
  "What is strict mode?",
  "How do you use conditional CSS classes?",
  "What are refs in React?",
  "How to use forwardRef?",
  "What is the difference between mount and render?",
  "What is hydration in React?",
  "How do you optimize rendering?",
  "What is an error boundary?",
  "What is React.lazy?",
  "What is suspense?",
  "What are portals?",
  "What is useRef?",
  "What is the difference between useLayoutEffect and useEffect?",
  "What is the purpose of React.memo?",
  "What is the purpose of keys in React?",
  "What is the difference between props and children?",
  "What is a stateful component?",
  "What is the role of React Developer Tools?",
  "How do you debug a React app?",
  "What is hot reloading?",
];

// 50 MEDIUM Questions
const mediumQuestions = [
  "What is Redux and why is it useful?",
  "Explain virtual DOM.",
  "How does Node.js handle async requests?",
  "What are middlewares in Node.js?",
  "What are React hooks and why are they useful?",
  "What is event delegation?",
  "What is the difference between Context API and Redux?",
  "What is state management?",
  "Explain REST APIs.",
  "How do you handle authentication in Node.js?",
  "What is JWT and how does it work?",
  "Explain how React reconciles changes.",
  "What is CORS and how to enable it?",
  "What is Express.js?",
  "How do you deploy a React app?",
  "What is the difference between PUT and PATCH?",
  "How do you implement pagination in Node.js?",
  "What is middleware chaining?",
  "What is the difference between synchronous and asynchronous code?",
  "How do you connect a React frontend to a Node backend?",
  "What is server-side rendering?",
  "Explain how to use useReducer.",
  "What is the difference between GET and POST?",
  "How do you optimize a React app?",
  "What is React Profiler?",
  "What is a higher-order component?",
  "How do you handle file uploads in Node.js?",
  "What is cluster mode in Node?",
  "How do you handle environment variables?",
  "What is helmet.js?",
  "What is a memory leak?",
  "How to use memoization in React?",
  "How does useCallback improve performance?",
  "How to protect APIs in Express?",
  "What is CSRF?",
  "How do you implement a search filter in React?",
  "What are React error boundaries?",
  "What is rate limiting?",
  "What is load balancing?",
  "How do you structure a Node.js project?",
  "What are WebSockets?",
  "How to implement WebSocket communication?",
  "What is the difference between SQL and NoSQL?",
  "What is Mongoose?",
  "How to use MongoDB with Node?",
  "What is optimistic UI update?",
  "What is debounce and throttle?",
  "What is the difference between SSR and CSR?",
  "How do you handle validation in Node.js?",
  "What is a service layer?",
];

//50 HARD Questions
const hardQuestions = [
  "How would you scale a React+Node app for millions of users?",
  "Explain the event loop in depth.",
  "What is React Fiber and how does it improve rendering?",
  "How would you design a caching layer?",
  "Explain microservices architecture.",
  "How do you handle race conditions?",
  "How do you detect and fix memory leaks in Node?",
  "What is the difference between cluster and worker threads?",
  "How do you optimize a large scale Node API?",
  "Explain load balancing strategies.",
  "How would you design a chat system?",
  "Explain how to implement SSR with Next.js.",
  "How to secure APIs at scale?",
  "How would you handle rate limiting globally?",
  "Explain event-driven architecture.",
  "How do you handle distributed transactions?",
  "What is eventual consistency?",
  "How do you design a high-availability system?",
  "Explain CQRS and its use cases.",
  "How do you implement caching strategies in Node?",
  "How would you architect a SaaS product?",
  "What is containerization and why use it?",
  "How would you implement CI/CD?",
  "How do you debug performance bottlenecks?",
  "What is backpressure in Node streams?",
  "How do you use worker threads?",
  "Explain message queues and how to use them.",
  "How to handle concurrency in Node?",
  "How to implement zero-downtime deployments?",
  "Explain WebSockets scaling.",
  "How to implement OAuth2 in Node?",
  "How would you implement feature flags?",
  "How would you secure microservices communication?",
  "What is GraphQL and when would you use it?",
  "How do you optimize large frontend bundles?",
  "Explain lazy loading in depth.",
  "How would you design a global CDN?",
  "What is reverse proxy and how does it help?",
  "How do you design an API gateway?",
  "Explain database sharding.",
  "How do you achieve horizontal scaling?",
  "Explain serverless and when to use it.",
  "How would you implement multi-tenancy?",
  "Explain distributed caching.",
  "How do you ensure data consistency?",
  "What is chaos engineering?",
  "How would you implement failover?",
  "Explain Saga pattern.",
  "What is backoff retry strategy?",
  "Explain Domain-Driven Design (DDD).",
];

// Utility to randomly pick N
function pickRandom(arr, n) {
  return [...arr].sort(() => 0.5 - Math.random()).slice(0, n);
}

// Generate 6 questions (2 each)
export async function generateQuestions() {
  try {
    const res = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: `You are an interviewer. Return exactly 6 interview questions for a Full-Stack (React + Node.js) developer:
- 2 Easy
- 2 Medium
- 2 Hard
⚠️ Return plain questions only, one per line.`,
        },
      ],
      max_tokens: 300,
    });

    const text = res.choices[0]?.message?.content || "";
    const rawQs = text
      .split("\n")
      .map((line) => line.replace(/^\d+[\).\s-]*/, "").trim())
      .filter((line) => line.length > 5);

    if (rawQs.length < 6) throw new Error("AI returned too few questions");

    return rawQs.map((q, i) => ({
      q,
      level: i < 2 ? "easy" : i < 4 ? "medium" : "hard",
      time: i < 2 ? 20 : i < 4 ? 60 : 120,
    }));
  } catch (err) {
    console.warn("⚠️ AI failed, using fallback questions:", err.message);
    return [
      ...pickRandom(easyQuestions, 2).map((q) => ({ q, level: "easy", time: 20 })),
      ...pickRandom(mediumQuestions, 2).map((q) => ({ q, level: "medium", time: 60 })),
      ...pickRandom(hardQuestions, 2).map((q) => ({ q, level: "hard", time: 120 })),
    ];
  }
}

// (Optional) Score answers
export async function scoreAnswer(question, answer) {
  try {
    const res = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content:
            "You are an interviewer. Score the candidate’s answer from 0 to 100 based on correctness, completeness, and clarity. Return only the number.",
        },
        { role: "user", content: `Question: ${question}\nAnswer: ${answer}\nScore (0-100):` },
      ],
      max_tokens: 20,
    });

    const text = res.choices[0]?.message?.content?.trim() || "0";
    return Math.min(Math.max(parseInt(text.match(/\d+/)?.[0] || "0", 10), 0), 100);
  } catch (err) {
    console.error("❌ Scoring failed:", err.message);
    return 0;
  }
}
