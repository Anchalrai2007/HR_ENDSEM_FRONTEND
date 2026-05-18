import { useEffect, useState } from "react";
import API from "./api";
import "./App.css";

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isSignup, setIsSignup] = useState(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [employees, setEmployees] = useState([]);
  const [analytics, setAnalytics] = useState([]);
  const [aiRecommendation, setAiRecommendation] = useState("");
  const [questions, setQuestions] = useState("");
  const [searchDept, setSearchDept] = useState("");

  const [form, setForm] = useState({
    name: "",
    email: "",
    department: "",
    skills: "",
    performanceScore: "",
    experience: ""
  });

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (token) {
      setIsLoggedIn(true);
      fetchEmployees();
    }
  }, []);

  const signup = async () => {
    try {
      await API.post("/signup", { email, password });
      alert("Signup Successful. Now Login.");
      setIsSignup(false);
      setEmail("");
      setPassword("");
    } catch (err) {
      alert(err.response?.data?.message || "Signup Failed");
    }
  };

  const login = async () => {
    try {
      const res = await API.post("/login", { email, password });

      localStorage.setItem("token", res.data.token);
      setIsLoggedIn(true);
      fetchEmployees();

      alert("Login Successful");
    } catch (err) {
      alert(err.response?.data?.message || "Login Failed");
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    setIsLoggedIn(false);
    setEmployees([]);
  };

  const fetchEmployees = async () => {
    try {
      const res = await API.get("/employees");
      setEmployees(res.data.employees);
    } catch {
      alert("Cannot fetch employees");
    }
  };

  const addEmployee = async () => {
    try {
      await API.post("/employees", {
        ...form,
        skills: form.skills.split(",").map((s) => s.trim()),
        performanceScore: Number(form.performanceScore),
        experience: Number(form.experience)
      });

      alert("Employee Added");

      setForm({
        name: "",
        email: "",
        department: "",
        skills: "",
        performanceScore: "",
        experience: ""
      });

      fetchEmployees();
    } catch (err) {
      alert(err.response?.data?.message || "Add Failed");
    }
  };

  const deleteEmployee = async (id) => {
    try {
      await API.delete(`/employees/${id}`);
      fetchEmployees();
    } catch {
      alert("Delete Failed");
    }
  };

  const searchEmployee = async () => {
    try {
      const res = await API.get(`/employees/search?department=${searchDept}`);
      setEmployees(res.data.employees);
    } catch {
      alert("Search Failed");
    }
  };

  const getAnalytics = async () => {
    try {
      const res = await API.get("/analytics");
      setAnalytics(res.data.employees);
    } catch {
      alert("Analytics Failed");
    }
  };

  const getAIRecommendation = async () => {
    try {
      const res = await API.post("/ai/recommend");
      setAiRecommendation(res.data.recommendation);
    } catch {
      alert("AI Recommendation Failed");
    }
  };

  const getInterviewQuestions = async () => {
    try {
      const res = await API.post("/ai/interview", {
        skills: ["React", "Node.js", "MongoDB"]
      });

      setQuestions(res.data.questions);
    } catch {
      alert("Interview Questions Failed");
    }
  };

  if (!isLoggedIn) {
    return (
      <div className="auth-container">
        <h1>AI Employee Performance System</h1>

        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        {isSignup ? (
          <>
            <button onClick={signup}>Signup</button>
            <p onClick={() => setIsSignup(false)}>Already have account? Login</p>
          </>
        ) : (
          <>
            <button onClick={login}>Login</button>
            <p onClick={() => setIsSignup(true)}>No account? Signup</p>
          </>
        )}
      </div>
    );
  }

  return (
    <div className="dashboard">
      <h1>AI Employee Performance Dashboard</h1>
      <button onClick={logout}>Logout</button>

      <div className="box">
        <h2>Add Employee</h2>

        <input
          placeholder="Name"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
        />

        <input
          placeholder="Employee Email"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
        />

        <input
          placeholder="Department"
          value={form.department}
          onChange={(e) => setForm({ ...form, department: e.target.value })}
        />

        <input
          placeholder="Skills (comma separated)"
          value={form.skills}
          onChange={(e) => setForm({ ...form, skills: e.target.value })}
        />

        <input
          placeholder="Performance Score"
          value={form.performanceScore}
          onChange={(e) =>
            setForm({ ...form, performanceScore: e.target.value })
          }
        />

        <input
          placeholder="Experience"
          value={form.experience}
          onChange={(e) => setForm({ ...form, experience: e.target.value })}
        />

        <button onClick={addEmployee}>Add Employee</button>
      </div>

      <div className="box">
        <h2>Search Employee</h2>

        <input
          placeholder="Department"
          value={searchDept}
          onChange={(e) => setSearchDept(e.target.value)}
        />

        <button onClick={searchEmployee}>Search</button>
        <button onClick={fetchEmployees}>Reset</button>
      </div>

      <div className="box">
        <h2>Employees</h2>

        {employees.map((emp) => (
          <div key={emp._id} className="card">
            <h3>{emp.name}</h3>
            <p>{emp.email}</p>
            <p>{emp.department}</p>
            <p>{emp.skills.join(", ")}</p>
            <p>Performance Score: {emp.performanceScore}</p>
            <p>Experience: {emp.experience} years</p>

            <button onClick={() => deleteEmployee(emp._id)}>Delete</button>
          </div>
        ))}
      </div>

      <div className="box">
        <button onClick={getAnalytics}>Get Analytics</button>

        {analytics.map((emp, index) => (
          <div key={index} className="card">
            <h3>{emp.name}</h3>
            <p>Ranking: {emp.ranking}</p>
          </div>
        ))}
      </div>

      <div className="box">
        <button onClick={getAIRecommendation}>AI Recommendation</button>
        <pre>{aiRecommendation}</pre>
      </div>

      <div className="box">
        <button onClick={getInterviewQuestions}>Interview Questions</button>
        <pre>{questions}</pre>
      </div>
    </div>
  );
}

export default App;