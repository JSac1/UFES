import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import studentIcon from "../assets/STUDENT ICON.png"; // Import the student icon image
import facultyIcon from "../assets/FACULTY ICON.png"; // Import the student icon image
import adminIcon from "../assets/ADMIN ICON.png"; // Import the student icon image

// This is a simple reusable component!
// You can copy this file whenever you need a new component.
export default function Login() {
  const [hoveredId, setHoveredId] = useState("student");
  const [selectedId, setSelectedId] = useState(null);
  const [showStudentPassword, setShowStudentPassword] = useState(false);
  const [showFacultyPassword, setShowFacultyPassword] = useState(false);
  const [showAdminPassword, setShowAdminPassword] = useState(false);
  const navigate = useNavigate();

  // Function to get size and position for each variant
  const getVariantStyle = (variantId) => {
    const variantStyles = {
      faculty: {
        scale: 0.8,
        x: 0,
        y: 0,
      },
      facultyDisabled: {
        scale: 0.8,
        x: 0,
        y: 0,
        width: "420px",
        height: "680px",
      },
      student: {
        scale: 1,
        x: 0,
        y: 0,
      },
      admin: {
        scale: 0.8,
        x: 0,
        y: 0,
      },
    };
    return variantStyles[variantId];
  };

  const styles = {
    container: {
      padding: "0px",
      display: "flex",
      flexDirection: "row",
      alignItems: "center",
      gap: "20px",
    },
    title: {
      marginTop: 0,
      color: "#2c3e50",
    },
  };

  // To create a perfectly merged shape in CSS, we drop the "borders"
  // and instead layer two shapes on top of each other!

  // 1. The bottom layer is the Gold gradient (acting as the border edge)
  const outerShapeStyle = {
    position: "relative",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    width: "580px",
    height: "720px",
    borderRadius: "30px",
    background: "linear-gradient(to bottom, #D79A3D 0%, #A66D0D 100%)",
    opacity: 1,
  };

  const outerCircleStyle = {
    position: "absolute",
    top: "-105px", // Sit outside the top (half of 210px)
    left: "50%",
    transform: "translateX(-50%)",
    width: "210px", // Inner circle is 200, so outer is 210 to have a 5px border on all sides
    height: "210px",
    borderRadius: "50%",
    background: "linear-gradient(to bottom, #D79A3D 0%, #A66D0D 100%)",
  };

  // 2. The top layer is the Blue gradient (acting as the fill).
  // It is 5px smaller on all sides, revealing 5px of the Gold layer behind it!
  const innerShapeStyle = {
    position: "absolute",
    top: "5px",
    left: "5px",
    right: "5px",
    bottom: "5px",
    borderRadius: "25px", // Slightly smaller curve for the inside
    background: "linear-gradient(to bottom, #2D2C50 0%, #22213C 100%)",
    display: "flex",
    flexDirection: "column",
    alignItems: "top",
    justifyContent: "flex-start",
    opacity: 1,
  };

  const innerCircleStyle = {
    position: "absolute",
    // It sits exactly where the outer circle is, but is 5px smaller
    top: "-105px",
    left: "50%",
    transform: "translateX(-50%)",
    width: "200px", // Adjusted to 200px
    height: "200px", // Adjusted to 200px
    borderRadius: "50%",
    // Fill the circle with just the 0% solid color from the gradient
    background: "#2D2C50",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
  };

  const panelContentStyle = {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    padding: "0px 0px",
    justifyContent: "flex-start",
    zIndex: "1", // Ensure content is above the inner circle
    paddingTop: "100px", // Add spacing from the top (below the circle)
    gap: "66.5px",
  };

  const fieldParentStyle = {
    display: "flex",
    flexDirection: "column",
    justifyContent: "flex-start",
    alignItems: "center",
    gap: "40px",
  };

  const buttonParentStyle = {
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    gap: "34px",
  };

  const inputStyle = {
    width: "100%", // Take full width of the parent container
    minHeight: "50px", // Minimum height so it doesn't collapse, but can grow if needed
    padding: "12px 15px",
    borderRadius: "100px",
    border: "none", // Remove default border
    backgroundColor: "#ffffff",
    color: "#000000",
    fontSize: "30px",
    fontWeight: "normal",
    fontStyle: "italic",
    fontFamily: "'TW Cen MT', sans-serif",
    outline: "none",
    resize: "vertical", // Allow user to resize if needed
    // Use box-shadow to create the gradient border effect
    boxShadow: `
        inset 0 0 0 0px #ffffff,
        inset 0 0 0px 0px rgba(0, 0, 0, 0.5),
        0 0 0 5px transparent,
        0 0 0 5px #D79A3D
      `,
  };

  const SignUpButtonStyle = {
    width: "477px",
    minHeight: "50px",
    padding: "12px 15px",
    borderRadius: "100px",
    border: "none",
    backgroundColor: "#ffffff",
    color: "#ffffff",
    fontSize: "35px",
    fontStyle: "italic",
    fontFamily: "'TW Cen MT', sans-serif",
    outline: "none",
    cursor: "pointer",
    // Gradient fill from right to left (reversed)
    background: `
        linear-gradient(to left, #2D2C50 0%, #22213C 100%)
      `, // Gradient border using layered box-shadow (respects border-radius)
    boxShadow: `
        0 0 0 1px #2D2C50,
        0 0 0 2px #2B2A4F,
        0 0 0 3px #2A284E,
        0 0 0 4px #24214D,
        0 0 0 5px #22213C,
        inset 0 0 5px 5px rgba(0, 0, 0, 0.2)
      `,
    transition: "all 0.2s ease",
  };

  const LoginButtonStyle = {
    width: "477px",
    minHeight: "50px",
    padding: "12px 15px",
    borderRadius: "100px",
    border: "none",
    backgroundColor: "#ffffff",
    color: "#ffffff",
    fontSize: "35px",
    fontStyle: "italic",
    fontFamily: "'TW Cen MT', sans-serif",
    outline: "none",
    cursor: "pointer",
    // Gradient fill from right to left
    background: `
        linear-gradient(to left, #A66D0D 0%, #D79A3D 100%)
      `, // Gradient border using layered box-shadow (respects border-radius)
    boxShadow: `
        0 0 0 1px #A66D0D,
        0 0 0 2px #AC730E,
        0 0 0 3px #B37910,
        0 0 0 4px #C68727,
        0 0 0 5px #D79A3D,
        inset 0 0 0px 0px rgba(0, 0, 0, 0.5)
      `,
    transition: "all 0.2s ease",
  };

  const labelStyle = {
    color: "#ffffff",
    fontSize: "40px",
    marginBottom: "8px",
    display: "flex",
    alignContent: "center",
    justifyContent: "center",
    fontFamily: "'TW Cen MT', sans-serif",
    fontStyle: "italic",
  };

  const smalllabelStyle = {
    color: "#ffffff",
    fontSize: "20px",
    marginBottom: "8px",
    display: "flex",
    alignContent: "center",
    justifyContent: "center",
    fontFamily: "'TW Cen MT', sans-serif",
    fontStyle: "italic",
  };

  const passwordFieldWrapperStyle = {
    position: "relative",
    display: "flex",
    alignItems: "center",
  };

  const checkboxStyle = {
    position: "absolute",
    right: "15px",
    width: "24px",
    height: "24px",
    cursor: "pointer",
    accentColor: "#D79A3D",
    background: "transparent",
    border: "none",
    padding: "0",
  };

  const authenticate = async () => {
    try {
      const userType = hoveredId; // 'student', 'faculty', or 'admin' based on hovered panel
      let username = "";
      let password = "";

      console.log("Authenticating user type:", userType);

      // Extract email and password based on user type
      if (userType === "student") {
        const usernameEl = document.querySelector('input[id="studentEmail"]');
        const passwordEl = document.querySelector(
          'input[id="studentPassword"]',
        );

        if (!usernameEl || !passwordEl) {
          throw new Error("Student input fields not found");
        }

        username = usernameEl.value;
        password = passwordEl.value;
      } else if (userType === "faculty") {
        const usernameEl = document.querySelector('input[id="facultyEmail"]');
        const passwordEl = document.querySelector(
          'input[id="facultyPassword"]',
        );

        if (!usernameEl || !passwordEl) {
          throw new Error("Faculty input fields not found");
        }

        username = usernameEl.value;
        password = passwordEl.value;
      } else if (userType === "admin") {
        const usernameEl = document.querySelector('input[id="adminEmail"]');
        const passwordEl = document.querySelector('input[id="adminPassword"]');

        if (!usernameEl || !passwordEl) {
          throw new Error("Admin input fields not found");
        }

        username = usernameEl.value;
        password = passwordEl.value;
      } else {
        throw new Error("Unknown user type");
      }

      // Validate inputs
      if (!username || !password) {
        alert("Please enter both username and password");
        return;
      }

      console.log("Attempting login with:", { username, password, userType });

      const response = await fetch("https://ufesapi.devthos.xyz/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: username,
          password: password,
          user_type: userType,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || "Login failed");
      }

      const data = await response.json();

      localStorage.setItem("sessionID", data.session_id);
      localStorage.setItem("userType", data.type);
      localStorage.setItem("username", data.name);
      localStorage.setItem("userId", data.id);

      console.log("Login successful:", data);

      // Navigate to dashboard after successful login
      navigate("/dashboard");
    } catch (error) {
      console.error("Error during login:", error);
      alert("Login failed: " + error.message);
    }
  };

  const handlePanelClick = (panelId) => {
    if (selectedId === panelId) {
      // If clicking the selected panel, deselect it
      setSelectedId(null);
    } else if (selectedId && selectedId !== panelId) {
      // If clicking a different panel while one is selected,
      // briefly unlock animations then lock the new panel
      setHoveredId(null);
      setSelectedId(null);
      setTimeout(() => setSelectedId(panelId), 50);
      setHoveredId(panelId);
    } else {
      // If no panel is selected, select this one
      setSelectedId(panelId);
    }
  };

  const transition = {
    duration: 0.3,
    ease: [0, 1.5, 1.3, 1],
  };
  const modifyStyle = (baseStyle, overrides) => {
    return { ...baseStyle, ...overrides };
  };

  const h1Style = {
    color: "#ffffff",
    fontSize: "33px",
    display: "flex",
    alignContent: "left",
    justifyContent: "flex-start",
    fontFamily: "'TW Cen MT', sans-serif",
    fontWeight: "100",
    padding: "0",
    margin: "0",
    lineHeight: "0.8",
  };
  const renderStudentLogin = () => (
    <motion.div
      style={outerShapeStyle}
      animate={{
        width: hoveredId === "student" ? "580px" : "420px",
        height: hoveredId === "student" ? "720px" : "720px",
      }}
      transition={{ duration: 0.15, ease: "easeOut" }}
    >
      <div style={outerCircleStyle}></div>
      <div style={innerShapeStyle}>
        <div style={innerCircleStyle}>
          <img
            src={studentIcon}
            alt="Student Icon"
            style={{ width: "185px", height: "185px", zindex: 1 }}
          />
        </div>

        <div style={panelContentStyle}>
          <motion.div style={fieldParentStyle}>
            <div>
              <h1
                style={modifyStyle(h1Style, {
                  fontSize: "48px",
                  display: "flex",
                  alignContent: "center",
                  justifyContent: "center",
                  fontWeight: "bold",
                  padding: "0 0 20px 0",
                })}
              >
                Student
              </h1>
              <label style={labelStyle}>Email:</label>
              <motion.input
                id="studentEmail"
                type="text"
                style={inputStyle}
                animate={{ width: hoveredId === "student" ? "477px" : "336px" }}
                transition={{ duration: 0.15, ease: "easeOut" }}
              />
            </div>
            <div>
              <label style={labelStyle}>Password:</label>
              <div style={passwordFieldWrapperStyle}>
                <motion.input
                  id="studentPassword"
                  type={showStudentPassword ? "text" : "password"}
                  style={inputStyle}
                  animate={{ width: hoveredId === "student" ? "477px" : "336px" }}
                  transition={{ duration: 0.15, ease: "easeOut" }}
                  placeholder=" "
                />
                <input
                  type="checkbox"
                  checked={showStudentPassword}
                  onChange={() => setShowStudentPassword(!showStudentPassword)}
                  style={checkboxStyle}
                  title="Show/Hide Password"
                />
              </div>
            </div>
            {/* Your inputs and texts will eventually go inside here! */}
          </motion.div>
          <div style={buttonParentStyle}>
            <div
              id="signup"
              style={{ display: "flex", flexDirection: "column", gap: "13px" }}
            >
              <label style={smalllabelStyle}>No account yet?</label>
              <motion.button
                style={SignUpButtonStyle}
                animate={{ width: hoveredId === "student" ? "477px" : "336px" }}
                transition={{ duration: 0.001, ease: "easeOut" }}
              >
                Sign Up
              </motion.button>
            </div>
            <motion.button
              onClick={authenticate}
              style={LoginButtonStyle}
              animate={{ width: hoveredId === "student" ? "477px" : "336px" }}
              transition={{ duration: 0.001, ease: "easeOut" }}
            >
              Login
            </motion.button>
          </div>
        </div>
      </div>
    </motion.div>
  );
  const renderFacultyLogin = () => (
    <motion.div
      style={outerShapeStyle}
      animate={{
        width: hoveredId === "faculty" ? "580px" : "420px",
        height: hoveredId === "faculty" ? "720px" : "720px",
      }}
      transition={{ duration: 0.15, ease: "easeOut" }}
    >
      <div style={outerCircleStyle}></div>
      <div style={innerShapeStyle}>
        <div style={innerCircleStyle}>
          <img
            src={facultyIcon}
            alt="Faculty Icon"
            style={{ width: "185px", height: "185px", zindex: 1 }}
          />
        </div>
        <div style={panelContentStyle}>
          <motion.div style={fieldParentStyle}>
            <div>
              <h1
                style={modifyStyle(h1Style, {
                  fontSize: "48px",
                  display: "flex",
                  alignContent: "center",
                  justifyContent: "center",
                  fontWeight: "bold",
                  padding: "0 0 20px 0",
                })}
              >
                Faculty
              </h1>

              <label style={labelStyle}>Email:</label>
              <motion.input
                id="facultyEmail"
                type="text"
                style={inputStyle}
                animate={{ width: hoveredId === "faculty" ? "477px" : "336px" }}
                transition={{ duration: 0.15, ease: "easeOut" }}
              />
            </div>
            <div>
              <label style={labelStyle}>Password:</label>
              <div style={passwordFieldWrapperStyle}>
                <motion.input
                  id="facultyPassword"
                  type={showFacultyPassword ? "text" : "password"}
                  style={inputStyle}
                  animate={{ width: hoveredId === "faculty" ? "477px" : "336px" }}
                  transition={{ duration: 0.15, ease: "easeOut" }}
                  placeholder=" "
                />
                <input
                  type="checkbox"
                  checked={showFacultyPassword}
                  onChange={() => setShowFacultyPassword(!showFacultyPassword)}
                  style={checkboxStyle}
                  title="Show/Hide Password"
                />
              </div>
            </div>
            {/* Your inputs and texts will eventually go inside here! */}
          </motion.div>
          <div style={buttonParentStyle}>
            <div
              id="signup"
              style={{ display: "flex", flexDirection: "column", gap: "13px" }}
            >
              <label style={smalllabelStyle}>No account yet?</label>
              <motion.button
                style={SignUpButtonStyle}
                animate={{ width: hoveredId === "faculty" ? "477px" : "336px" }}
                transition={{ duration: 0.001, ease: "easeOut" }}
              >
                Sign Up
              </motion.button>
            </div>
            <motion.button
              onClick={authenticate}
              style={LoginButtonStyle}
              animate={{ width: hoveredId === "faculty" ? "477px" : "336px" }}
              transition={{ duration: 0.001, ease: "easeOut" }}
            >
              Login
            </motion.button>
          </div>
        </div>
      </div>
    </motion.div>
  );
  const renderAdminLogin = () => (
    <motion.div
      style={outerShapeStyle}
      animate={{
        width: hoveredId === "admin" ? "580px" : "420px",
        height: hoveredId === "admin" ? "720px" : "720px",
      }}
      transition={{ duration: 0.15, ease: "easeOut" }}
    >
      <div style={outerCircleStyle}></div>
      <div style={innerShapeStyle}>
        <div style={innerCircleStyle}>
          <img
            src={adminIcon}
            alt="Admin Icon"
            style={{ width: "185px", height: "185px", zindex: 1 }}
          />
        </div>
        <div style={panelContentStyle}>
          <motion.div style={fieldParentStyle}>
            <div>
              <h1
                style={modifyStyle(h1Style, {
                  fontSize: "48px",
                  display: "flex",
                  alignContent: "center",
                  justifyContent: "center",
                  fontWeight: "bold",
                  padding: "0 0 20px 0",
                })}
              >
                Admin
              </h1>
              <label style={labelStyle}>Email:</label>
              <motion.input
                id="adminEmail"
                type="text"
                style={inputStyle}
                animate={{ width: hoveredId === "admin" ? "477px" : "336px" }}
                transition={{ duration: 0.15, ease: "easeOut" }}
              />
            </div>
            <div>
              <label style={labelStyle}>Password:</label>
              <div style={passwordFieldWrapperStyle}>
                <motion.input
                  id="adminPassword"
                  type={showAdminPassword ? "text" : "password"}
                  style={inputStyle}
                  animate={{ width: hoveredId === "admin" ? "477px" : "336px" }}
                  transition={{ duration: 0.15, ease: "easeOut" }}
                  placeholder=" "
                />
                <input
                  type="checkbox"
                  checked={showAdminPassword}
                  onChange={() => setShowAdminPassword(!showAdminPassword)}
                  style={checkboxStyle}
                  title="Show/Hide Password"
                />
              </div>
            </div>
            {/* Your inputs and texts will eventually go inside here! */}
          </motion.div>
          <div style={buttonParentStyle}>
            <div
              id="signup"
              style={{ display: "flex", flexDirection: "column", gap: "13px" }}
            >
              <label style={smalllabelStyle}>No account yet?</label>
              <motion.button
                style={SignUpButtonStyle}
                animate={{ width: hoveredId === "admin" ? "477px" : "336px" }}
                transition={{ duration: 0.001, ease: "easeOut" }}
              >
                Sign Up
              </motion.button>
            </div>
            <motion.button
              id="loginBtn"
              onClick={authenticate}
              style={LoginButtonStyle}
              animate={{ width: hoveredId === "admin" ? "477px" : "336px" }}
              transition={{ duration: 0.001, ease: "easeOut" }}
            >
              Login
            </motion.button>
          </div>
        </div>
      </div>
    </motion.div>
  );

  return (
    <div style={styles.container}>
      <motion.div
        onMouseEnter={() => !selectedId && setHoveredId("faculty")}
        onMouseLeave={() => !selectedId && setHoveredId("student")}
        onClick={() => handlePanelClick("faculty")}
        style={{ cursor: selectedId && selectedId !== "faculty" ? "not-allowed" : "pointer" }}
        animate={{
          opacity: selectedId && selectedId !== "faculty" ? 0.3 : (hoveredId === "faculty" || selectedId === "faculty" ? 0.9 : 0.5),
          scale: selectedId && selectedId !== "faculty" ? 0.88 : (hoveredId === "faculty" || selectedId === "faculty" ? 1.05 : 0.9),
          x: getVariantStyle("faculty").x,
          y: getVariantStyle("faculty").y,
          filter:
            selectedId && selectedId !== "faculty"
              ? "none"
              : hoveredId === "faculty" || selectedId === "faculty"
              ? "drop-shadow(0 15px 30px rgba(0, 0, 0, 0.5))"
              : "none",
        }}
        transition={transition}
      >
        {renderFacultyLogin()}
      </motion.div>

      <motion.div
        onMouseEnter={() => !selectedId && setHoveredId("student")}
        onMouseLeave={() => !selectedId && setHoveredId("student")}
        onClick={() => handlePanelClick("student")}
        style={{ cursor: selectedId && selectedId !== "student" ? "not-allowed" : "pointer" }}
        animate={{
          opacity: selectedId && selectedId !== "student" ? 0.3 : (hoveredId === "student" || selectedId === "student" ? 0.9 : 0.5),
          scale: selectedId && selectedId !== "student" ? 0.88 : (hoveredId === "student" || selectedId === "student" ? 1.05 : 0.9),
          x: getVariantStyle("student").x,
          y: getVariantStyle("student").y,
          filter:
            selectedId && selectedId !== "student"
              ? "none"
              : hoveredId === "student" || selectedId === "student"
              ? "drop-shadow(0 15px 30px rgba(0, 0, 0, 0.5))"
              : "none",
        }}
        transition={transition}
      >
        {renderStudentLogin()}
      </motion.div>

      <motion.div
        onMouseEnter={() => !selectedId && setHoveredId("admin")}
        onMouseLeave={() => !selectedId && setHoveredId("student")}
        onClick={() => handlePanelClick("admin")}
        style={{ cursor: selectedId && selectedId !== "admin" ? "not-allowed" : "pointer" }}
        animate={{
          opacity: selectedId && selectedId !== "admin" ? 0.3 : (hoveredId === "admin" || selectedId === "admin" ? 0.9 : 0.5),
          scale: selectedId && selectedId !== "admin" ? 0.88 : (hoveredId === "admin" || selectedId === "admin" ? 1.05 : 0.9),
          x: getVariantStyle("admin").x,
          y: getVariantStyle("admin").y,
          filter:
            selectedId && selectedId !== "admin"
              ? "none"
              : hoveredId === "admin" || selectedId === "admin"
              ? "drop-shadow(0 15px 30px rgba(0, 0, 0, 0.5))"
              : "none",
        }}
        transition={transition}
      >
        {renderAdminLogin()}
      </motion.div>
    </div>
  );
}
