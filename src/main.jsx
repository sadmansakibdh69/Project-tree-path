import React, { useState, useRef, useEffect } from "react";
import { createRoot } from "react-dom/client";
import "./style.css";
import colleges from "./data/colleges";
import resources from "./data/resources";
import { questions } from "./data/questions";
import { recommendColleges } from "./logic/recommendColleges";

const APP_NAME = "CUNY Tree Path";

// ── CUNY college → official website ──────────────────────────────────────────
const COLLEGE_URLS = {
  "Borough of Manhattan Community College": "https://www.bmcc.cuny.edu",
  "BMCC": "https://www.bmcc.cuny.edu",
  "Hunter College": "https://www.hunter.cuny.edu",
  "Baruch College": "https://www.baruch.cuny.edu",
  "Brooklyn College": "https://www.brooklyn.cuny.edu",
  "Queens College": "https://www.qc.cuny.edu",
  "City College": "https://www.ccny.cuny.edu",
  "City College of New York": "https://www.ccny.cuny.edu",
  "CCNY": "https://www.ccny.cuny.edu",
  "LaGuardia Community College": "https://www.laguardia.edu",
  "Bronx Community College": "https://www.bcc.cuny.edu",
  "Lehman College": "https://www.lehman.cuny.edu",
  "John Jay College": "https://www.jjay.cuny.edu",
  "John Jay College of Criminal Justice": "https://www.jjay.cuny.edu",
  "Hostos Community College": "https://www.hostos.cuny.edu",
  "Kingsborough Community College": "https://www.kbcc.cuny.edu",
  "Queensborough Community College": "https://www.qcc.cuny.edu",
  "College of Staten Island": "https://www.csi.cuny.edu",
  "York College": "https://www.york.cuny.edu",
  "Medgar Evers College": "https://www.mec.cuny.edu",
  "New York City College of Technology": "https://www.citytech.cuny.edu",
  "NYC College of Technology": "https://www.citytech.cuny.edu",
  "New York City College of Technology (City Tech)": "https://www.citytech.cuny.edu",
};
function getCollegeUrl(name) {
  if (!name) return "https://www.cuny.edu";
  for (const [key, url] of Object.entries(COLLEGE_URLS)) {
    if (name.toLowerCase().includes(key.toLowerCase()) || key.toLowerCase().includes(name.toLowerCase())) return url;
  }
  return "https://www.cuny.edu";
}

// ── ROADMAP DATA ──────────────────────────────────────────────────────────────
const ROADMAP_STEPS = [
  {
    id: 1, label: "First Semester", icon: "🎓", color: "#233dff",
    generalInfo: {
      title: "Getting Into CUNY — Basic Requirements",
      steps: [
        { heading: "High School GPA", body: "Most CUNY colleges require a minimum 75–80 average. Competitive schools like Hunter or Baruch expect 85+. Focus on Regents exams and core subjects." },
        { heading: "SAT / ACT (Optional)", body: "CUNY has been test-optional since 2020. However, submitting strong SAT/ACT scores (1000+ SAT, 21+ ACT) can strengthen your application and may exempt you from placement tests." },
        { heading: "CUNY Application (CUNYfirst)", body: "Apply at www.cuny.edu. The deadline is February 1 for fall admission. You can apply to up to 6 CUNY schools in one application for $65." },
        { heading: "Financial Aid — FAFSA", body: "Complete your FAFSA at studentaid.gov as early as October 1. NY residents should also apply for TAP (Tuition Assistance Program) via HESC." },
        { heading: "High School Transcript", body: "Send your official transcript directly from your high school counselor. Make sure grades are up to date through junior year." },
        { heading: "Immunization Records", body: "New York State law requires proof of measles, mumps, rubella (MMR) and meningococcal vaccines before enrollment." },
      ]
    },
    customInfo: (college) => ({
      title: `Your First Semester at ${college}`,
      steps: [
        { heading: "Orientation", body: `Attend New Student Orientation at ${college}. You'll meet your academic advisor, get your student ID, and register for classes.` },
        { heading: "Meet Your Advisor", body: "Book a meeting with your assigned academic advisor. Bring your high school transcript and any AP/IB scores. Discuss your major pathway." },
        { heading: "Register for Classes", body: "Use CUNYfirst to register. Take 12–15 credits your first semester. Include English Composition and a math course to fulfill Pathways requirements." },
        { heading: "Campus Resources", body: `Find the tutoring center, library, and writing lab at ${college}. Sign up for free tutoring in your first week.` },
        { heading: "Financial Aid Check-In", body: "Confirm your financial aid package in CUNYfirst. Make sure TAP and Pell Grant are applied. Ask about work-study opportunities." },
        { heading: "Set Study Habits", body: "College is different from high school. Use a planner, attend every class, and visit professors during office hours. Aim for a 3.0+ GPA." },
      ]
    })
  },
  {
    id: 2, label: "Major Pathway", icon: "📚", color: "#6c3dff",
    generalInfo: {
      title: "Choosing & Declaring Your Major",
      steps: [
        { heading: "Explore Before Declaring", body: "CUNY's Pathways curriculum gives you 30 credits of general education before you must declare. Use this time to take intro courses in fields you're curious about." },
        { heading: "Research Your Major's Requirements", body: "Every major has a specific list of required courses. Check your college's academic catalog online. Some majors (Nursing, Engineering) have competitive admission." },
        { heading: "Talk to Students & Professors", body: "Attend department info sessions and club fairs. Talk to students in your intended major about their experience. Email professors whose research interests you." },
        { heading: "Consider Transfer Opportunities", body: "If you start at a CUNY community college, plan your courses to align with the Transfer Pathways program for a smooth 2+2 transfer to a CUNY senior college." },
        { heading: "Internships & Hands-On Learning", body: "Many majors require internships. Start looking in sophomore year. CUNY's Career Services and Handshake platform list opportunities." },
        { heading: "Double Majors & Minors", body: "You can double major or add a minor. Common combinations: Business + CS, Psychology + Criminal Justice, Biology + Public Health." },
      ]
    },
    customInfo: (college) => ({
      title: `Major Pathway at ${college}`,
      steps: [
        { heading: "Declare by Sophomore Year", body: `At ${college}, you should declare your major by the time you've completed 45 credits. Visit the Registrar's office or use CUNYfirst.` },
        { heading: "Meet with Department Advisor", body: `${college} has dedicated advisors for each department. Schedule a meeting to map out your 4-year plan and ensure you stay on track.` },
        { heading: "Required Gateway Courses", body: "Complete required gateway courses (usually 100-200 level) early. These determine if you can proceed in the major and give you a taste of the field." },
        { heading: "Join the Department Club", body: `Look for the club or student organization linked to your major at ${college}. Networking with peers leads to research opportunities and internships.` },
        { heading: "Research Opportunities", body: "Ask professors about undergraduate research. Many CUNY colleges have URPD (Undergraduate Research Programs) with stipends for students." },
        { heading: "Plan Your Senior Year", body: "Map out capstone projects, thesis requirements, or exit exams for your major at least one year before graduation." },
      ]
    })
  },
  {
    id: 3, label: "Career Growth", icon: "💼", color: "#3dafff",
    generalInfo: {
      title: "Building Your Career While in College",
      steps: [
        { heading: "Career Services Center", body: "Every CUNY campus has a free Career Services office. They help with resume writing, interview prep, and job fairs. Visit by your second semester." },
        { heading: "Internships", body: "Apply for internships starting sophomore year. NYC is the best city for internships — finance, tech, healthcare, media. CUNY's location is your advantage." },
        { heading: "Build Your Resume Early", body: "Include coursework, campus clubs, volunteer work, and part-time jobs. Use ACTION VERBS. Career Services will review your resume for free." },
        { heading: "LinkedIn Profile", body: "Create a professional LinkedIn profile. Connect with professors, alumni, and professionals in your field. Join CUNY Alumni groups." },
        { heading: "CUNY Internship Programs", body: "Apply to CUNY's NYC Semester, the Macaulay Honors program, or SEEK/CD programs which offer funded internship placements." },
        { heading: "Networking Events", body: "Attend CUNY career fairs (spring and fall). Companies like Goldman Sachs, Google, NYC Health + Hospitals recruit directly from CUNY campuses." },
      ]
    },
    customInfo: (college) => ({
      title: `Career Growth at ${college}`,
      steps: [
        { heading: "Visit Career Services", body: `${college} Career Services is free for all students. Book an appointment in your first semester to start planning early.` },
        { heading: "Campus Job Board", body: `Check ${college}'s Handshake portal and bulletin boards for on-campus jobs, work-study positions, and local internships.` },
        { heading: "Alumni Network", body: `${college} has a strong alumni network in NYC. Reach out to alumni on LinkedIn. Many are willing to mentor or refer current students.` },
        { heading: "Clubs & Leadership", body: "Join at least one club by semester 2. Leadership roles (club president, treasurer) look great on a resume and build real skills." },
        { heading: "NYC Industry Events", body: "Use Eventbrite and Meetup.com to find free industry events in NYC related to your field. Many employers recruit informally at these." },
        { heading: "Certifications & Skills", body: "Add free certifications: Google Analytics, AWS Cloud, Coursera, Bloomberg Market Concepts. These differentiate you from other applicants." },
      ]
    })
  },
  {
    id: 4, label: "Graduation", icon: "🏆", color: "#ff3d77",
    generalInfo: {
      title: "Planning Your Path to Graduation",
      steps: [
        { heading: "Credit Requirements", body: "Most CUNY bachelor's degrees require 120 credits. Associate degrees require 60 credits. Track your credits every semester in DegreeWorks." },
        { heading: "Pathways General Education", body: "Complete the 30-credit CUNY Pathways curriculum: English Composition, Math, Life/Physical Sciences, World Cultures, US Experience, Creative Expression, and more." },
        { heading: "Apply for Graduation Early", body: "File your graduation application in CUNYfirst at least one semester before you plan to finish. There are deadlines — missing them can delay your diploma by a semester." },
        { heading: "Residency Requirements", body: "Most CUNY schools require you to complete at least 30 of your last 45 credits at that institution. Transfer students should verify this with their registrar." },
        { heading: "Clear All Holds", body: "Check CUNYfirst for any financial, academic, or administrative holds that could block graduation clearance. Resolve them early." },
        { heading: "Commencement Ceremony", body: "Register for commencement separately from your graduation application. Order your cap and gown through the bookstore. Invite your family!" },
      ]
    },
    customInfo: (college) => ({
      title: `Graduation Checklist at ${college}`,
      steps: [
        { heading: "Use DegreeWorks", body: `Log into CUNYfirst and open DegreeWorks to see your degree audit at ${college}. It shows exactly what you still need to complete.` },
        { heading: "Meet with Your Advisor", body: `Book a graduation audit meeting with your ${college} advisor 2 semesters before your expected finish. Catch any missing requirements early.` },
        { heading: "Graduation Application Deadline", body: `At ${college}, the graduation application is usually due in October for May graduation and March for December graduation. Check the registrar's website.` },
        { heading: "Financial Aid Exit", body: "Before graduating, complete a federal student loan exit counseling session if you took loans. This is required and explains repayment plans." },
        { heading: "Final Transcript", body: "After graduation, order your official transcript from CUNYfirst for job applications and graduate school. Allow 2–3 weeks for processing." },
        { heading: "Alumni Benefits", body: `As a ${college} graduate, you retain access to the library, career services, and alumni events. Update your LinkedIn and join the CUNY alumni network.` },
      ]
    })
  }
];

// ── TERMS MODAL — highest z-index, always on top ─────────────────────────────
function TermsModal({ onAccept }) {
  const [agreed, setAgreed] = useState(false);
  return (
    <div className="terms-overlay">
      <div className="modal-box">
        <div className="modal-header">
          <span className="modal-logo">🌳</span>
          <h2>Welcome to {APP_NAME}</h2>
          <p className="modal-sub">Your personalized guide to finding the right CUNY college.</p>
        </div>
        <div className="modal-body">
          <h3>Terms & Conditions</h3>
          <div className="terms-scroll">
            <p><strong>1. Data Use</strong><br/>Your answers are used solely to generate college match recommendations. We do not sell or share your personal information with third parties.</p>
            <p><strong>2. AI Recommendations</strong><br/>Recommendations are generated by AI and are for informational purposes only. Always verify requirements directly with CUNY admissions offices.</p>
            <p><strong>3. Account Security</strong><br/>You are responsible for keeping your login credentials secure. Do not share your password with others.</p>
            <p><strong>4. Accuracy Disclaimer</strong><br/>{APP_NAME} strives to provide accurate, up-to-date information but cannot guarantee that all data reflects the latest CUNY policies. Always check cuny.edu for official information.</p>
            <p><strong>5. Emergency Services</strong><br/>{APP_NAME} is not a crisis service. If you are in an emergency, please use the resources available in our Emergency Hotlines page.</p>
            <p><strong>6. Local Storage</strong><br/>We use local storage to save your account so you stay logged in. You can clear this anytime in your browser settings.</p>
            <p><strong>7. Age Requirement</strong><br/>This service is intended for students 13 years of age and older. By creating an account, you confirm you meet this requirement.</p>
          </div>
          <label className="terms-check">
            <input type="checkbox" checked={agreed} onChange={e => setAgreed(e.target.checked)} />
            <span>I have read and agree to the Terms & Conditions</span>
          </label>
        </div>
        <button className="terms-accept" disabled={!agreed} onClick={onAccept}>
          Accept & Continue →
        </button>
      </div>
    </div>
  );
}

// ── AUTH MODAL — shown ONLY after finishing all questions ─────────────────────
function AuthModal({ onClose, onLogin }) {
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [showTerms, setShowTerms] = useState(false);
  const [pendingUser, setPendingUser] = useState(null);

  function handleSubmit(e) {
    e.preventDefault();
    setError("");
    if (!email || !password) { setError("Please fill in all fields."); return; }
    if (mode === "signup" && !name) { setError("Please enter your name."); return; }

    const storedUsers = JSON.parse(localStorage.getItem("cuny_users") || "[]");

    if (mode === "login") {
      const found = storedUsers.find(u => u.email === email.trim().toLowerCase() && u.password === password);
      if (!found) { setError("No account found. Please check your details or sign up."); return; }
      setPendingUser(found);
      setShowTerms(true);
    } else {
      if (storedUsers.find(u => u.email === email.trim().toLowerCase())) {
        setError("An account with this email already exists. Try logging in.");
        return;
      }
      const newUser = { name: name.trim(), email: email.trim().toLowerCase(), password };
      storedUsers.push(newUser);
      localStorage.setItem("cuny_users", JSON.stringify(storedUsers));
      setPendingUser(newUser);
      setShowTerms(true);
    }
  }

  function handleGmail() {
    const mockName = prompt("Enter your name to continue with Google:");
    if (!mockName || !mockName.trim()) return;
    const mockUser = { name: mockName.trim(), email: `${mockName.trim().toLowerCase().replace(/\s+/g,".")}@gmail.com`, provider: "google" };
    setPendingUser(mockUser);
    setShowTerms(true);
  }

  function handleTermsAccept() {
    setShowTerms(false);
    onLogin(pendingUser);
  }

  // Terms renders ON TOP of the auth modal (higher z-index via .terms-overlay)
  return (
    <>
      {showTerms && <TermsModal onAccept={handleTermsAccept} />}

      <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
        <div className="modal-box auth-modal-box">
          <button className="modal-close-x" onClick={onClose}>✕</button>

          <div className="modal-header">
            <span className="modal-logo">🌳</span>
            <h2>{mode === "login" ? "Welcome Back!" : "Create Account"}</h2>
            <p className="modal-sub">{APP_NAME} — Sign in to see your results</p>
          </div>

          <div className="modal-body">
            <div className="auth-tabs">
              <button className={mode === "login" ? "auth-tab active" : "auth-tab"} onClick={() => { setMode("login"); setError(""); }}>Log In</button>
              <button className={mode === "signup" ? "auth-tab active" : "auth-tab"} onClick={() => { setMode("signup"); setError(""); }}>Sign Up</button>
            </div>

            <form onSubmit={handleSubmit} className="auth-form">
              {mode === "signup" && (
                <div className="field">
                  <label>Full Name</label>
                  <input type="text" placeholder="Your full name" value={name} onChange={e => setName(e.target.value)} />
                </div>
              )}
              <div className="field">
                <label>Email</label>
                <input type="email" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} />
              </div>
              <div className="field">
                <label>Password</label>
                <input type="password" placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} />
              </div>
              {error && <p className="auth-error">⚠️ {error}</p>}
              <button type="submit" className="auth-submit">
                {mode === "login" ? "Log In →" : "Create Account →"}
              </button>
            </form>

            <div className="auth-divider"><span>or</span></div>

            <button className="gmail-btn" onClick={handleGmail}>
              <span className="gmail-icon">G</span>
              Continue with Google
            </button>

            <p className="terms-note">By continuing, you agree to our Terms & Conditions.</p>
          </div>
        </div>
      </div>
    </>
  );
}

// ── ROADMAP DETAIL PAGE ───────────────────────────────────────────────────────
function RoadmapDetailPage({ step, selectedCollege, onBack }) {
  const [showCustom, setShowCustom] = useState(false);
  const info = showCustom && selectedCollege ? step.customInfo(selectedCollege) : step.generalInfo;
  return (
    <main className="container">
      <header className="hero">
        <button className="back-hero-btn" onClick={onBack}>← Back to Report</button>
        <div style={{ fontSize: 48, marginBottom: 8 }}>{step.icon}</div>
        <h1>{step.label}</h1>
        <p style={{ color: "rgba(255,255,255,0.85)" }}>
          {showCustom && selectedCollege ? `Personalized for ${selectedCollege}` : "General CUNY Process"}
        </p>
      </header>
      <div className="roadmap-toggle-row">
        <button className={!showCustom ? "toggle-btn active-toggle" : "toggle-btn"} onClick={() => setShowCustom(false)}>📋 General Process</button>
        {selectedCollege && <button className={showCustom ? "toggle-btn active-toggle" : "toggle-btn"} onClick={() => setShowCustom(true)}>✨ My College Plan</button>}
      </div>
      {!selectedCollege && <div className="card info-banner"><p>💡 <strong>Tip:</strong> Select a college from your results to unlock a personalized plan!</p></div>}
      <div className="card">
        <h2 style={{ color: step.color, marginTop: 0 }}>{info.title}</h2>
        <div className="detail-steps">
          {info.steps.map((s, i) => (
            <div className="detail-step" key={i}>
              <div className="detail-step-num" style={{ background: step.color }}>{i + 1}</div>
              <div className="detail-step-body"><h4>{s.heading}</h4><p>{s.body}</p></div>
            </div>
          ))}
        </div>
        {!showCustom && selectedCollege && <button className="custom-plan-btn" style={{ background: step.color }} onClick={() => setShowCustom(true)}>🎯 Show My Custom Plan for {selectedCollege}</button>}
        {showCustom && <button className="custom-plan-btn" style={{ background: "#555" }} onClick={() => setShowCustom(false)}>📋 Back to General Process</button>}
      </div>
      <button className="back-btn-bottom" onClick={onBack}>← Back to Report</button>
    </main>
  );
}

// ── EMERGENCY PAGE ────────────────────────────────────────────────────────────
function EmergencyPage({ onBack }) {
  const hotlines = [
    { name: "988 Suicide & Crisis Lifeline", number: "988", desc: "Call or text 988. Free, confidential support 24/7.", color: "#d93025", icon: "🆘" },
    { name: "Crisis Text Line", number: "Text HOME to 741741", desc: "Text with a trained crisis counselor 24/7. Free and confidential.", color: "#e67e22", icon: "💬" },
    { name: "NYC Well", number: "1-888-NYC-WELL", desc: "NYC's free mental health support line. 24/7, 200+ languages.", color: "#233dff", icon: "🏙️" },
    { name: "CUNY COPE", number: "212-237-8111", desc: "CUNY Counseling & Psychological Services for all CUNY students.", color: "#6c3dff", icon: "🎓" },
    { name: "National Domestic Violence Hotline", number: "1-800-799-7233", desc: "Confidential support for those affected by domestic violence.", color: "#c0392b", icon: "🛡️" },
    { name: "RAINN Sexual Assault Hotline", number: "1-800-656-4673", desc: "Free confidential support from RAINN's trained staff, 24/7.", color: "#8e44ad", icon: "💜" },
    { name: "Trevor Project (LGBTQ+ Youth)", number: "1-866-488-7386", desc: "Crisis intervention for LGBTQ+ young people.", color: "#ff6b9d", icon: "🌈" },
    { name: "NYC 911", number: "911", desc: "For any immediate life-threatening emergency.", color: "#c0392b", icon: "🚨" },
    { name: "SAMHSA Helpline", number: "1-800-662-4357", desc: "Substance abuse and mental health referrals. Free, 24/7.", color: "#27ae60", icon: "🌿" },
    { name: "Childhelp Hotline", number: "1-800-422-4453", desc: "Crisis support for children in abusive situations.", color: "#e67e22", icon: "👶" },
  ];
  return (
    <main className="container">
      <header className="hero">
        <button className="back-hero-btn" onClick={onBack}>← Back</button>
        <div style={{ fontSize: 48, marginBottom: 8 }}>🆘</div>
        <h1>Emergency Hotlines</h1>
        <p style={{ color: "rgba(255,255,255,0.9)" }}>You are not alone. Help is always available — free and confidential.</p>
      </header>
      <div className="card" style={{ borderLeft: "5px solid #d93025", marginBottom: 24 }}>
        <p style={{ margin: 0, fontWeight: 600, color: "#d93025" }}>⚠️ If you are in immediate danger, call <strong>911</strong> right now.</p>
      </div>
      <div className="hotlines-grid">
        {hotlines.map((h, i) => (
          <div className="hotline-card" key={i} style={{ borderTop: `4px solid ${h.color}` }}>
            <div className="hotline-icon">{h.icon}</div>
            <h3 style={{ color: h.color }}>{h.name}</h3>
            <div className="hotline-number">{h.number}</div>
            <p>{h.desc}</p>
          </div>
        ))}
      </div>
      <button className="back-btn-bottom" onClick={onBack}>← Back</button>
    </main>
  );
}

// ── CHAT BOX ──────────────────────────────────────────────────────────────────
function ChatBox({ user }) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    { from: "bot", text: `Hi ${user?.name || "there"}! 👋 I'm your CUNY Assistant. Ask me anything about CUNY admissions, financial aid, or campus life!` }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    if (open && bottomRef.current) bottomRef.current.scrollIntoView({ behavior: "smooth" });
  }, [messages, open]);

  const FAQ = {
    "financial aid": "CUNY students can apply for FAFSA (federal), TAP (NY State), and college-specific scholarships. Visit studentaid.gov and hesc.ny.gov.",
    "fafsa": "File your FAFSA at studentaid.gov. Opens October 1st each year.",
    "tap": "TAP is NY State's Tuition Assistance Program. Apply at hesc.ny.gov after FAFSA. Up to $5,165/year.",
    "apply": "Apply to CUNY at cuny.edu/apply. $65 fee, apply to up to 6 schools. Fall deadline: February 1st.",
    "sat": "CUNY is test-optional. Strong SAT/ACT scores (1000+ SAT) can help with placement.",
    "gpa": "Most CUNY schools require 75–80 average. Baruch, Hunter, City College expect 85+.",
    "transfer": "CUNY has Transfer Pathways. Community college → 2.5 GPA → transfer to senior college.",
    "housing": "Most CUNY campuses are commuter schools. Hunter and City College have limited on-campus housing.",
    "cuny": "CUNY is the largest urban public university in the US. 25 colleges across NYC. ~$7,340/year in-state.",
    "scholarships": "Macaulay Honors (full tuition), SEEK/CD programs, departmental scholarships. Check cuny.edu/scholarships.",
    "nursing": "Nursing at BMCC, Bronx CC, Lehman, Hunter, York College. GPA 3.0+ recommended.",
    "computer science": "Strong CS programs: City College (CCNY), Brooklyn, Queens, Hunter.",
    "business": "Baruch College is top-ranked for business. Also Queens and Brooklyn College.",
    "majors": "CUNY offers 1,600+ programs. Visit cuny.edu/academics.",
    "hello": "Hello! Ask me about CUNY admissions, financial aid, majors, or campus life!",
    "hi": "Hi there! What can I help you with?",
    "help": "I can help with: applying to CUNY, FAFSA/TAP, majors, transfer options, scholarships.",
    "emergency": "For emergencies call 911. Mental health crises: call 988. Check the Emergency Hotlines page.",
    "mental health": "CUNY provides free counseling at every campus. Use the Emergency Hotlines page for crisis resources.",
  };

  function getResponse(msg) {
    const lower = msg.toLowerCase();
    for (const [key, val] of Object.entries(FAQ)) {
      if (lower.includes(key)) return val;
    }
    return "For the most accurate info, visit cuny.edu or contact your college's admissions office. Anything else I can help with?";
  }

  function sendMessage() {
    if (!input.trim()) return;
    setMessages(prev => [...prev, { from: "user", text: input }]);
    setInput("");
    setLoading(true);
    setTimeout(() => {
      setMessages(prev => [...prev, { from: "bot", text: getResponse(input) }]);
      setLoading(false);
    }, 700);
  }

  return (
    <>
      <button className="chat-fab" onClick={() => setOpen(!open)}>
        {open ? "✕" : "💬"}
      </button>
      {open && (
        <div className="chat-box">
          <div className="chat-header">
            <span>🌳 {APP_NAME} Assistant</span>
            <button className="chat-close" onClick={() => setOpen(false)}>✕</button>
          </div>
          <div className="chat-messages">
            {messages.map((m, i) => (
              <div key={i} className={m.from === "user" ? "chat-msg user-msg" : "chat-msg bot-msg"}>{m.text}</div>
            ))}
            {loading && <div className="chat-msg bot-msg chat-typing">Typing…</div>}
            <div ref={bottomRef} />
          </div>
          <div className="chat-input-row">
            <input className="chat-input" placeholder="Ask about CUNY…" value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); sendMessage(); } }} />
            <button className="chat-send" onClick={sendMessage}>➤</button>
          </div>
        </div>
      )}
    </>
  );
}

// ── MAIN APP ──────────────────────────────────────────────────────────────────
function App() {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem("cuny_current_user")) || null; } catch { return null; }
  });

  // authModal: null = hidden, "results" = shown after quiz completion
  const [authModal, setAuthModal] = useState(null);
  const [pendingAnswers, setPendingAnswers] = useState(null); // hold answers while user logs in

  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({});
  const [finished, setFinished] = useState(false);
  const [aiReport, setAiReport] = useState(null);
  const [loadingAi, setLoadingAi] = useState(false);
  const [aiError, setAiError] = useState("");
  const [page, setPage] = useState("quiz");
  const [roadmapStep, setRoadmapStep] = useState(null);
  const [selectedCollege, setSelectedCollege] = useState(null);

  function handleLogin(u) {
    localStorage.setItem("cuny_current_user", JSON.stringify(u));
    setUser(u);
    setAuthModal(null);
    // After login, proceed to results with saved answers
    if (pendingAnswers) {
      setFinished(true);
      setPage("results");
      getAiRecommendation(pendingAnswers);
      setPendingAnswers(null);
    }
  }

  function handleLogout() {
    localStorage.removeItem("cuny_current_user");
    setUser(null);
    setFinished(false);
    setStep(0);
    setAnswers({});
    setAiReport(null);
    setPage("quiz");
  }

  // Emergency
  if (page === "emergency") {
    return (
      <>
        <EmergencyPage onBack={() => setPage(finished ? "results" : "quiz")} />
        {user && <ChatBox user={user} />}
      </>
    );
  }

  // Roadmap detail
  if (page === "roadmap-detail" && roadmapStep) {
    return (
      <>
        <RoadmapDetailPage step={roadmapStep} selectedCollege={selectedCollege} onBack={() => setPage("results")} />
        {user && <ChatBox user={user} />}
      </>
    );
  }

  const current = questions[step];
  const currentSelections = answers[current?.id] || [];
  const hasSelection = currentSelections.length > 0;

  function toggleAnswer(value) {
    if (currentSelections.includes(value)) {
      setAnswers({ ...answers, [current.id]: currentSelections.filter(v => v !== value) });
    } else {
      setAnswers({ ...answers, [current.id]: [...currentSelections, value] });
    }
  }

  async function getAiRecommendation(finalAnswers) {
    setLoadingAi(true);
    setAiError("");
    try {
      const res = await fetch("http://localhost:3001/api/recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers: finalAnswers, colleges, resources })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "AI request failed");
      setAiReport(data);
      if (data.bestOverallChoice?.college) setSelectedCollege(data.bestOverallChoice.college);
    } catch (err) {
      setAiError(err.message);
    } finally {
      setLoadingAi(false);
    }
  }

  // Login is fully optional — always go straight through
  function handleNext() {
    if (step < questions.length - 1) {
      setStep(step + 1);
    } else {
      setFinished(true);
      setPage("results");
      getAiRecommendation({ ...answers });
    }
  }

  function restart() {
    setStep(0);
    setAnswers({});
    setFinished(false);
    setAiReport(null);
    setAiError("");
    setPage("quiz");
    setSelectedCollege(null);
  }

  // ── RESULTS PAGE ────────────────────────────────────────────────────────────
  if (finished && page === "results") {
    const backup = recommendColleges(answers, colleges);
    return (
      <>
        <main className="container">
          <div className="top-nav">
            <span className="user-tag">👤 {user?.name}</span>
            <div style={{ display: "flex", gap: 8 }}>
              <button className="emergency-nav-btn" onClick={() => setPage("emergency")}>🆘 Emergency</button>
              <button className="logout-btn" onClick={handleLogout}>Log Out</button>
            </div>
          </div>

          <header className="hero">
            <h1>🌳 Your Match Report</h1>
            <p>Hi {user?.name}! Here are your AI-powered CUNY college recommendations.</p>
          </header>

          {loadingAi && <section className="card"><h2>Analyzing your answers…</h2><p>Groq AI is finding your best CUNY match.</p></section>}

          {aiError && (
            <section className="card error">
              <h2>Groq API Error</h2>
              <p>{aiError}</p>
              <p>Make sure your <code>.env</code> has <code>GROQ_API_KEY</code> and both servers are running (<code>npm run dev</code>).</p>
            </section>
          )}

          {aiReport && (
            <>
              <section className="card highlight">
                <div className="college-card-header">
                  <div>
                    <p style={{ margin: "0 0 4px", color: "#5b6478", fontWeight: 600, fontSize: 13 }}>PERSONALIZED MATCH REPORT</p>
                    <h2 style={{ margin: "0 0 4px" }}>Best Overall Choice</h2>
                    <h3 style={{ margin: "0 0 8px", color: "#233dff" }}>{aiReport.bestOverallChoice?.college}</h3>
                    <p><strong>Match Score:</strong> {aiReport.bestOverallChoice?.matchScore}%</p>
                    <p>{aiReport.bestOverallChoice?.reason}</p>
                  </div>
                  <a href={getCollegeUrl(aiReport.bestOverallChoice?.college)} target="_blank" rel="noopener noreferrer" className="visit-btn">Visit Official Site →</a>
                </div>
              </section>

              <section>
                <h2 style={{ color: "white" }}>Top 3 Best-Fit CUNY Colleges</h2>
                <div className="grid">
                  {aiReport.topColleges?.map((college) => (
                    <div className="card college-result-card" key={college.rank}>
                      <div className="college-rank-badge">#{college.rank}</div>
                      <h3>{college.college}</h3>
                      <p><strong>Match Score:</strong> {college.matchScore}%</p>
                      <p><strong>Why it fits:</strong> {college.whyItFits}</p>
                      <p><strong>Best Majors:</strong> {college.bestMajors?.join(", ")}</p>
                      <h4>Key Advantages</h4>
                      <ul>{college.keyAdvantages?.map((item) => <li key={item}>{item}</li>)}</ul>
                      <a href={getCollegeUrl(college.college)} target="_blank" rel="noopener noreferrer" className="visit-btn visit-btn-small">🌐 Visit {college.college} →</a>
                    </div>
                  ))}
                </div>
              </section>

              <section className="card">
                <h2>Student Readiness Score</h2>
                <div className="score">{aiReport.studentScore?.score}/100</div>
                <p><strong>Label:</strong> {aiReport.studentScore?.label}</p>
                <h3>Strengths</h3>
                <ul>{aiReport.strengths?.map((s) => <li key={s}>{s}</li>)}</ul>
                <h3>Gaps</h3>
                <ul>{aiReport.gaps?.map((g) => <li key={g}>{g}</li>)}</ul>
                <h3>Action Steps</h3>
                <ol>{aiReport.actionSteps?.map((a) => <li key={a}>{a}</li>)}</ol>
              </section>

              <section>
                <h2 style={{ color: "white" }}>Recommended Free Resources</h2>
                <div className="grid">
                  {aiReport.recommendedResources?.map((r) => (
                    <div className="card" key={r.name}><h3>{r.name}</h3><p>{r.whyUseIt}</p></div>
                  ))}
                </div>
              </section>
            </>
          )}

          {!aiReport && !loadingAi && (
            <section className="card">
              <h2>Local Recommendation</h2>
              <h3>{backup[0]?.name}</h3>
              <p><strong>Score:</strong> {backup[0]?.score}%</p>
              <p>{backup[0]?.reason}</p>
              <a href={getCollegeUrl(backup[0]?.name)} target="_blank" rel="noopener noreferrer" className="visit-btn">Visit Official Site →</a>
            </section>
          )}

          {/* ROADMAP */}
          <section className="card roadmap-section">
            <h2>🗺️ Your Roadmap Preview</h2>
            <p className="roadmap-subtitle">Click any step to see the full process and your custom plan.</p>
            {(aiReport?.topColleges || backup) && (
              <div className="college-selector">
                <label><strong>Select your college for a personalized plan:</strong></label>
                <select value={selectedCollege || ""} onChange={e => setSelectedCollege(e.target.value)}>
                  <option value="">— Choose a college —</option>
                  {(aiReport?.topColleges || backup).map((c) => (
                    <option key={c.rank || c.name} value={c.college || c.name}>{c.college || c.name}</option>
                  ))}
                </select>
              </div>
            )}
            <div className="roadmap-track">
              {ROADMAP_STEPS.map((rs, i) => (
                <React.Fragment key={rs.id}>
                  <div className="roadmap-node" onClick={() => { setRoadmapStep(rs); setPage("roadmap-detail"); }}>
                    <div className="roadmap-circle" style={{ background: rs.color }}><span className="roadmap-num">{rs.id}</span></div>
                    <div className="roadmap-icon-big">{rs.icon}</div>
                    <div className="roadmap-label">{rs.label}</div>
                    <div className="roadmap-tap">Tap to explore →</div>
                  </div>
                  {i < ROADMAP_STEPS.length - 1 && <div className="roadmap-connector" />}
                </React.Fragment>
              ))}
            </div>
          </section>

          <div className="results-actions">
            <button onClick={restart}>🔄 Start Again</button>
            <button className="emergency-btn" onClick={() => setPage("emergency")}>🆘 Emergency Hotlines</button>
          </div>
        </main>
        <ChatBox user={user} />
      </>
    );
  }

  // ── QUIZ PAGE ────────────────────────────────────────────────────────────────
  return (
    <>
      {/* Auth modal ONLY appears after last question if not logged in */}
      {authModal && (
        <AuthModal
          onClose={() => { setAuthModal(null); setPendingAnswers(null); }}
          onLogin={handleLogin}
        />
      )}

      <main className="container">
        <div className="top-nav">
          <button className="emergency-nav-btn" onClick={() => setPage("emergency")}>🆘 Emergency</button>
          {user ? (
            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <span className="user-tag">👤 {user.name}</span>
              <button className="logout-btn" onClick={handleLogout}>Log Out</button>
            </div>
          ) : (
            <div style={{ display: "flex", gap: 8 }}>
              <button className="nav-login-btn" onClick={() => { setPendingAnswers(null); setAuthModal("results"); }}>Log In</button>
              <button className="nav-signup-btn" onClick={() => { setPendingAnswers(null); setAuthModal("results"); }}>Sign Up</button>
            </div>
          )}
        </div>

        <header className="hero">
          <div className="welcome-badge">🌳 Welcome!</div>
          <h1>{APP_NAME}</h1>
          <p>Answer a few questions and discover your perfect CUNY college match.</p>
          <div className="welcome-pills">
            <span>🎓 25 CUNY Campuses</span>
            <span>🤖 AI-Powered</span>
            <span>📍 Free to Use</span>
          </div>
        </header>

        <section className="card">
          <div className="progress">
            <div style={{ width: `${((step + 1) / questions.length) * 100}%` }}></div>
          </div>

          <p className="step">Question {step + 1} of {questions.length}</p>
          <h2>{current.question}</h2>
          <p className="multi-hint">Select all that apply</p>

          <div className="options">
            {current.options.map((option) => (
              <button
                key={option.value}
                className={currentSelections.includes(option.value) ? "selected" : ""}
                onClick={() => toggleAnswer(option.value)}
              >
                {currentSelections.includes(option.value) && <span className="check-icon">✓ </span>}
                {option.label}
              </button>
            ))}
          </div>

          <div className="nav-buttons">
            {step > 0 && <button className="back-btn" onClick={() => setStep(step - 1)}>← Back</button>}
            <button className="next" disabled={!hasSelection} onClick={handleNext}>
              {step === questions.length - 1 ? "See My Results 🎓" : "Next →"}

            </button>
          </div>
        </section>
      </main>

      {user && <ChatBox user={user} />}
    </>
  );
}

createRoot(document.getElementById("root")).render(<App />);
