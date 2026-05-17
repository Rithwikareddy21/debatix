import { createContext, useContext, useState, useEffect } from "react";
import axios from "axios";
import { useUser } from "@clerk/clerk-react";

const DebateContext = createContext();
export const useDebate = () => useContext(DebateContext);

export const DebateProvider = ({ children }) => {
  const { user,isLoaded } = useUser();
  const [topic, setTopic] = useState("");
  const [rounds, setRounds] = useState(3);
  const [messages, setMessages] = useState([]);
  const [debateHistory, setDebateHistory] = useState([]);
  const [report, setReport] = useState(null);
  const [isDebateActive, setIsDebateActive] = useState(false);
  const [time, setTime] = useState(90);

   useEffect(() => {
    const fetchDebates = async () => {
      if (!isLoaded || !user?.id) return;

      try {
        const res = await axios.get(`http://localhost:5000/api/debates/${user.id}`);
        setDebateHistory(res.data);
      } catch (err) {
        console.error("Fetch Error ❌", err);
      }
    };
    fetchDebates();
  }, [user?.id, isLoaded]);

  const startDebate = (data) => {
    setTopic(data.topic);
    setRounds(data.rounds);
    setTime(data.time);
    setMessages([{ sender: "ai", text: "Welcome! I will take the opposing stance. Please begin." }]);
    setReport(null);
    setIsDebateActive(true);
  };

  const addMessage = (msg) => setMessages((prev) => [...prev, msg]);

const endDebate = async () => {
  try {
    console.log("🚀 [FRONTEND]: Initiating End Debate process...");
    
    const formData = new FormData();
    formData.append("topic", topic);
    formData.append("userId", user?.id);

    // Filter only user messages
    const userMessages = messages.filter((msg) => msg.sender === "user");
    console.log(`🔍 [FRONTEND]: Found ${userMessages.length} user arguments.`);

    userMessages.forEach((msg, i) => {
      // Append text with index
      formData.append(`text_${i}`, msg.text);
      
      // Check if audio exists
      if (msg.audioBlob) {
        console.log(`✅ [FRONTEND]: Attaching audio for argument ${i} (Size: ${msg.audioBlob.size} bytes)`);
        formData.append("audio", msg.audioBlob, `audio_${i}.wav`);
      } else {
        console.warn(`⚠️ [FRONTEND]: Argument ${i} has NO audio blob (Text-only).`);
      }
    });

    console.log("📤 [FRONTEND]: Sending payload to Node.js server...");

    const res = await fetch("http://localhost:5000/api/debates/evaluate", {
      method: "POST",
      body: formData,
    });

    if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.details || "Server error during evaluation");
    }

    const data = await res.json();
    console.log("📊 [FRONTEND]: Report received successfully:", data);

    setReport(data);
    setDebateHistory((prev) => [data, ...prev]);
    setIsDebateActive(false);

    return data;
  } catch (err) {
    console.error("❌ [FRONTEND ERROR]:", err.message);
    alert("Evaluation failed: " + err.message);
    return null;
  }
};

  const resetDebate = () => {
    setTopic(""); setRounds(3); setMessages([]); setReport(null); setIsDebateActive(false);
  };

  
const deleteDebate = async (id) => {
  if (!window.confirm("Are you sure you want to delete this debate?")) return;

  try {
    const res = await fetch(`http://localhost:5000/api/debates/${id}`, {
      method: "DELETE",
    });

    if (res.ok) {
      // Remove it from the local state so the UI updates immediately
      setDebateHistory((prev) => prev.filter((debate) => debate._id !== id));
    } else {
      alert("Failed to delete debate");
    }
  } catch (err) {
    console.error("Delete Error:", err);
  }
};

  // ... inside DebateProvider component ...

  return (
    <DebateContext.Provider
      value={{
        topic,
        rounds,
        messages,
        debateHistory,
        setDebateHistory, // Added
        report,
        setReport,        // ✅ CRITICAL FIX: Export this so History.jsx can use it
        isDebateActive,
        startDebate,
        addMessage,
        endDebate,
        resetDebate,
        deleteDebate,     // Export the delete function
      }}
    >
      {children}
    </DebateContext.Provider>
  );
};