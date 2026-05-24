import React, {
  useState,
  useEffect,
  useRef,
} from "react";
import axios from "axios";
import {
  FaRobot,
  FaUserGraduate,
  FaMicrophone,
  FaBars
} from "react-icons/fa";
import "./App.css";


function App() {
  const [message, setMessage] = useState("");
  const [chat, setChat] = useState(() => {

    const savedChat =
      localStorage.getItem("chat");

    return savedChat
      ? JSON.parse(savedChat)
      : [];
  });

  const [loading, setLoading] = useState(false);
  const [darkMode, setDarkMode] =
    useState(() => {

      const savedTheme =
        localStorage.getItem("theme");

      return savedTheme === "dark";
    });

  const [showSidebar, setShowSidebar] =
    useState(false);

  const [studentName, setStudentName] =
    useState("");

  const [appointmentDate, setAppointmentDate] =
    useState("");

  const [appointmentTime, setAppointmentTime] =
    useState("");

  const [appointments, setAppointments] =
    useState(() => {

      const savedAppointments =
        localStorage.getItem(
          "appointments"
        );

      return savedAppointments
        ? JSON.parse(savedAppointments)
        : [];
    });

  const [student, setStudent] =
    useState(() => {

      return localStorage.getItem(
        "studentName"
      ) || "";
    });

  const [loginInput, setLoginInput] =
    useState("");

  const totalChats = chat.length;

  const totalAppointments =
    appointments.length;

  const recommendationCount =
    chat.filter(
      (msg) =>
        msg.text.includes(
          "Recommended Courses"
        )
    ).length;

  const quickPrompt = async (prompt) => {

    setMessage(prompt);

    const updatedChat = [
      ...chat,
      {
        sender: "student",
        text: prompt,
      },
    ];

    setChat(updatedChat);

    setLoading(true);

    try {

      const response = await axios.post(
         "/.netlify/functions/chat",
        {
          message: prompt,
        }
      );

      setChat([
        ...updatedChat,
        {
          sender: "bot",
          text: response.data.reply,
        },
      ]);

    } catch (error) {

      setChat([
        ...updatedChat,
        {
          sender: "bot",
          text: "Error connecting chatbot.",
        },
      ]);
    }

    setLoading(false);
  };

  const bookAppointment = () => {

    if (
      !studentName ||
      !appointmentDate ||
      !appointmentTime
    ) {
      alert("Please fill all fields");
      return;
    }

    const newAppointment = {
      name: studentName,
      date: appointmentDate,
      time: appointmentTime,
    };

    setAppointments([
      ...appointments,
      newAppointment,
    ]);

    alert("Appointment Booked Successfully");

    setStudentName("");
    setAppointmentDate("");
    setAppointmentTime("");
  };

  const downloadReport = () => {

    let reportContent =
      "AI Academic Counselor Report\n\n";

    chat.forEach((msg) => {

      reportContent +=
        `${msg.sender.toUpperCase()}:\n`;

      reportContent +=
        `${msg.text
          .replace(/<[^>]*>/g, "")}\n\n`;
    });

    const blob = new Blob(
      [reportContent],
      {
        type: "text/plain",
      }
    );

    const url =
      window.URL.createObjectURL(blob);

    const a =
      document.createElement("a");

    a.href = url;

    a.download =
      "Academic_Counseling_Report.txt";

    a.click();

    window.URL.revokeObjectURL(url);
  };

  const handleLogin = () => {

    if (!loginInput) {

      alert("Enter your name");

      return;
    }

    setStudent(loginInput);

    localStorage.setItem(
      "studentName",
      loginInput
    );
  };

  const logout = () => {

    setStudent("");

    localStorage.removeItem(
      "studentName"
    );
  };

  const startVoiceRecognition = () => {

    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition;

    if (!SpeechRecognition) {

      alert(
        "Speech Recognition not supported"
      );

      return;
    }

    const recognition =
      new SpeechRecognition();

    recognition.lang = "en-US";

    recognition.start();

    recognition.onresult = async (
      event
    ) => {

      const transcript =
        event.results[0][0].transcript;

      setMessage(transcript);

      const updatedChat = [
        ...chat,
        {
          sender: "student",
          text: transcript,
        },
      ];

      setChat(updatedChat);

      setLoading(true);

      try {

        const response =
          await axios.post(
            "/.netlify/functions/chat",
            {
              message: transcript,
            }
          );

        setChat([
          ...updatedChat,
          {
            sender: "bot",
            text: response.data.reply,
          },
        ]);

      } catch (error) {

        setChat([
          ...updatedChat,
          {
            sender: "bot",
            text:
              "Error connecting chatbot.",
          },
        ]);
      }

      setLoading(false);
    };
  };

  const chatEndRef = useRef(null);

  useEffect(() => {

    chatEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });

    localStorage.setItem(
      "chat",
      JSON.stringify(chat)
    );

  }, [chat]);

  useEffect(() => {

    localStorage.setItem(
      "appointments",
      JSON.stringify(appointments)
    );

  }, [appointments]);

  useEffect(() => {

    localStorage.setItem(
      "theme",
      darkMode ? "dark" : "light"
    );

  }, [darkMode]);

  const sendMessage = async () => {
    if (!message.trim()) return;

    const updatedChat = [
      ...chat,
      {
        sender: "student",
        text: message,
      },
    ];

    setChat(updatedChat);

    setLoading(true);

    try {
      const response = await axios.post("/.netlify/functions/chat", {
        message: message,
      });

      setChat([
        ...updatedChat,
        {
          sender: "bot",
          text: response.data.reply,
        },
      ]);
    } catch (error) {
      setChat([
        ...updatedChat,
        {
          sender: "bot",
          text: "Error connecting chatbot.",
        },
      ]);
    }

    setMessage("");
    setLoading(false);
  };

  if (!student) {

    return (

      <div className="login-page">

        <div className="login-box">

          <h1>
            🎓 AI Academic Counselor
          </h1>

          <p>
            Student Login Portal
          </p>

          <input
            type="text"
            placeholder="Enter your name"
            value={loginInput}
            onChange={(e) =>
              setLoginInput(
                e.target.value
              )
            }
          />

          <button onClick={handleLogin}>
            Login
          </button>

        </div>

      </div>
    );
  }

  return (


    <div
      className={
        darkMode
          ? "app dark"
          : "app"
      }
    >
      <div className="navbar">

        <div className="logo">

          🎓 AI Academic Counselor

        </div>
        <button
          className="menu-btn"
          onClick={() =>
            setShowSidebar(!showSidebar)
          }
        >
          <FaBars />
        </button>

        <div className="nav-right">

          <span>
            Welcome, {student}
          </span>

        </div>

      </div>

      <div className="main-container">

        <div
  className={
    showSidebar
      ? "sidebar active"
      : "sidebar"
  }
>

          <h2>Features</h2>
          <button
            className="logout-btn"
            onClick={logout}
          >
            🚪 Logout
          </button>

          <button onClick={downloadReport}>
            📄 Download Report
          </button>

          <div className="analytics-section">

            <h3>📊 Analytics</h3>

            <div className="analytics-card">

              <h4>Total Chats</h4>

              <p>{totalChats}</p>

            </div>

            <div className="analytics-card">

              <h4>Appointments</h4>

              <p>{totalAppointments}</p>

            </div>

            <div className="analytics-card">

              <h4>Recommendations</h4>

              <p>{recommendationCount}</p>

            </div>

          </div>

          <button
            onClick={() =>
              setDarkMode(!darkMode)
            }
          >

            {darkMode
              ? "☀️ Light Mode"
              : "🌙 Dark Mode"}

          </button>

          <button
            className="clear-btn"
            onClick={() => {

              setChat([]);

              localStorage.removeItem("chat");

            }}
          >
            🗑 Clear Chat
          </button>

          <button
  onClick={() => {

    quickPrompt(
      "Suggest courses for AI"
    );

    setShowSidebar(false);

  }}
>
  🤖 AI Courses
</button>

          <button
            onClick={() =>{
              quickPrompt(
                "Suggest courses for web development"
              );
              setShowSidebar(false);}
            }
          >
            🌐 Web Development
          </button>

          <button
            onClick={() =>{
              quickPrompt(
                "Suggest courses for data science"
              );
              setShowSidebar(false);
            }}
          >
            📊 Data Science
          </button>

          <button
            onClick={() =>{
              quickPrompt(
                "How can I improve my CGPA?"
              );
              setShowSidebar(false);
            }}
          >
            🎓 Improve CGPA
          </button>

          <div className="appointment-section">

            <h3>📅 Book Appointment</h3>

            <input
              type="text"
              placeholder="Student Name"
              value={studentName}
              onChange={(e) =>
                setStudentName(e.target.value)
              }
            />

            <input
              type="date"
              value={appointmentDate}
              onChange={(e) =>
                setAppointmentDate(e.target.value)
              }
            />

            <input
              type="time"
              value={appointmentTime}
              onChange={(e) =>
                setAppointmentTime(e.target.value)
              }
            />

            <button onClick={bookAppointment}>
              Book Now
            </button>

          </div>
          <button
            className="clear-btn"
            onClick={() => {

              setAppointments([]);

              localStorage.removeItem(
                "appointments"
              );

            }}
          >
            ❌ Clear Appointments
          </button>

        </div>


        <div className="chat-container">

          <div className="header">

            

            <div>
              <h1>AI Academic Counselor</h1>
              <p>
                Welcome {student} 👋
              </p>
              
            </div>
            <FaRobot className="header-icon" />

          </div>

          <div className="chat-box">

            {chat.length === 0 && (
              <div className="welcome">

                <h2>Welcome Student 👋</h2>

                <p>
                  Ask questions about studies, courses,
                  careers and semester planning.
                </p>

              </div>
            )}

            {chat.map((msg, index) => (

              <div
                key={index}
                className={
                  msg.sender === "student"
                    ? "message student"
                    : "message bot"
                }
              >

                <div className="icon">

                  {msg.sender === "student" ? (
                    <FaUserGraduate />
                  ) : (
                    <FaRobot />
                  )}

                </div>

                <div
                  className="text"
                  dangerouslySetInnerHTML={{
                    __html: msg.text,
                  }}
                ></div>

              </div>
            ))}

            {appointments.length > 0 && (

              <div className="appointment-list">

                <h3>📋 Booked Appointments</h3>

                {appointments.map((item, index) => (

                  <div
                    key={index}
                    className="appointment-card"
                  >

                    <p>
                      <strong>Name:</strong> {item.name}
                    </p>

                    <p>
                      <strong>Date:</strong> {item.date}
                    </p>

                    <p>
                      <strong>Time:</strong> {item.time}
                    </p>

                  </div>

                ))}

              </div>
            )}

            {loading && (
              <div className="typing">
                AI Counselor is typing...
              </div>
            )}
            <div ref={chatEndRef}></div>
          </div>

          <div className="input-area">

            <input
              type="text"
              placeholder="Ask your academic question..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  sendMessage();
                }
              }}
            />

            <button
              className="mic-btn"
              onClick={startVoiceRecognition}
            >
              <FaMicrophone />
            </button>

            <button onClick={sendMessage}>
              Send
            </button>

          </div>

        </div>

      </div>
      <div className="footer">

        <p>
          AI Academic Counselor © 2026
        </p>

        <span>
          Developed by Dinesh Ashat
        </span>

      </div>

    </div>

  );
}

export default App;