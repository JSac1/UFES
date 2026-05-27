import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import studentIcon from "../assets/STUDENT ICON.png"; // Import the student icon image
import uniLogo from "../assets/UNILOGO.png"; // Import the student icon image
import notifIcon from "../assets/NOTIF_ICON.png"; // Import the student icon image
import homeIcon from "../assets/HOME ICON.png"; // Import the student icon image
import evalIcon from "../assets/EVALUATE ICON.png"; // Import the student icon image
import logoutBtn from "../assets/LOGOUT BUTTON.png"; // Import the student icon image
import pendingIcon from "../assets/PENDING ICON.png"; // Import the student icon image
import completedIcon from "../assets/COMPLETED ICON.png";
import deadlineIcon from "../assets/DEADLINE ICON.png";
import searchIcon from "../assets/search_icon.png"; // Import the search icon image
import { useApiCall } from "../context/AuthContext";
// This is a simple reusable component!
// You can copy this file whenever you need a new component.
export default function StudentDashboard() {
  const [hoveredId, setHoveredId] = useState(null);
  const navigate = useNavigate();

  const userType = localStorage.getItem("userType");
  const apiCall = useApiCall();
  const [user, setUser] = useState(null);
  const [evaluations, setEvaluations] = useState(null);
  const [filteredEvaluations, setFilteredEvaluations] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const user_id = localStorage.getItem("userId");
  const session_id = localStorage.getItem("sessionID");

  useEffect(() => {
    const fetchUser = async () => {
      try {
        if (!session_id && (!userType || !user_id)) {
          return navigate("/");
        }
        const data = await apiCall(
          `https://ufesapi.devthos.xyz/api/${userType}/${user_id}`,
        );
        setUser(data);

        const evaluations = await apiCall(
          `https://ufesapi.devthos.xyz/api/${userType}/${user_id}/evaluations`,
        );
        setEvaluations(evaluations);
        console.log(evaluations);
      } catch (error) {
        console.error("Error fetching user:", error);
      } finally {
        setLoading(false);
      }
    };

    if (user_id) {
      fetchUser();
    }
  }, [user_id, apiCall, session_id, userType, navigate]);

  // Filter evaluations based on search term and status
  useEffect(() => {
    if (!evaluations) {
      setFilteredEvaluations(null);
      return;
    }

    let filtered = evaluations;

    // Filter by search term (subject code, subject name, or faculty)
    if (searchTerm.trim()) {
      filtered = filtered.filter((evaluation) =>
        evaluation.subject_code?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        evaluation.subject_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        evaluation.faculty_name?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filter by status (pending/completed)
    if (filterStatus) {
      filtered = filtered.filter((evaluation) => evaluation.status === filterStatus);
    }

    setFilteredEvaluations(filtered);
  }, [searchTerm, evaluations, filterStatus]);

  const styles = {
    container: {
      width: "fit-content",
      display: "inline-flex",
      justifyContent: "center",
      alignItems: "center",
      flexDirection: "column",
      gap: "30px",
    },
    title: {
      marginTop: 0,
      color: "#2c3e50",
    },
  };

  const goldBorderedRectStyle = {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    width: "400px",
    height: "250px",
    borderRadius: "15px",
    background: "linear-gradient(to bottom, #2D2C50 0%, #22213C 100%)",
    boxShadow: `
      0 0 0 1px #A66D0D,
      0 0 0 2px #AC730E,
      0 0 0 3px #B37910,
      0 0 0 4px #C68727,
      0 0 0 5px #D79A3D
    `,
    padding: "0",
    opacity: 0.9,
    filter: "drop-shadow(0 15px 30px rgba(0, 0, 0, 0.5))",
  };

  const BarStyle = {
    display: "flex",
    justifyContent: "flex-start",
    alignItems: "center",
    width: "400px",
    height: "250px",
    borderRadius: "8px",
    background: `
      linear-gradient(to bottom, #2D2C50 0%, #2D2C50 100%) padding-box,
      linear-gradient(to bottom, #22213C 0%, #2D2C50 100%) border-box
    `,
    border: "1px solid transparent",
    padding: "0 12px",
    opacity: 0.9,
  };

  const tableHeaderStyle = {
    background: "transparent",
  };

  const tableWrapperStyle = {
    width: "100%",
    borderRadius: "8px",
    overflow: "hidden",
    background: "transparent",
  };

  const tableRowStyle = {
    background: `
      linear-gradient(to bottom, #2B2A49 0%, #24233F 100%) padding-box,
      linear-gradient(to bottom, #1F1E36 0%, #2D2C50 100%) border-box
    `,
    border: "1px solid transparent",
  };

  const tableHeaderRowStyle = {
    background: `
      linear-gradient(to bottom, #313056 0%, #2A294B 100%) padding-box,
      linear-gradient(to bottom, #22213C 0%, #2D2C50 100%) border-box
    `,
    border: "1px solid transparent",
    boxShadow: "0 8px 16px rgba(0, 0, 0, 0.2)",
  };

  const tableCellStyle = {
    padding: "12px 16px",
    lineHeight: "1.2",
    verticalAlign: "middle",
    alignContent: "center",
    justifyContent: "center",
  };

  const goldGradientStyle = {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    borderRadius: "15px",
    background: "linear-gradient(to bottom, #A66D0D 0%, #D79A3D 100%)",
    padding: "0",
    opacity: 0.9,
  };

  const modifyStyle = (baseStyle, overrides) => {
    return { ...baseStyle, ...overrides };
  };

  const transition = {
    duration: 0.3,
    ease: [1, -0.02, 0, 1],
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
  const pendingStyle = {
    fontSize: "35px",
    display: "flex",
    alignContent: "left",
    justifyContent: "flex-start",
    fontFamily: "'TW Cen MT', sans-serif",
    padding: "0",
    margin: "0",
    lineHeight: "0.9",
    background: "linear-gradient(to bottom, #FF0000 0%, #920000 100%)",
    backgroundClip: "text",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
  };
  const completedStyle = {
    fontSize: "35px",
    display: "flex",
    alignContent: "left",
    justifyContent: "flex-start",
    fontFamily: "'TW Cen MT', sans-serif",
    padding: "0",
    margin: "0",
    lineHeight: "0.9",
    background: "linear-gradient(to bottom, #0DA61F 0%, #3DD74C 100%)",
    backgroundClip: "text",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
  };

  const deadlineStyle = {
    fontSize: "35px",
    display: "flex",
    alignContent: "left",
    justifyContent: "flex-start",
    fontFamily: "'TW Cen MT', sans-serif",
    padding: "0",
    margin: "0",
    lineHeight: "0.9",
    background: "linear-gradient(to bottom, #D79A3D 0%, #A66D0D 100%)",
    backgroundClip: "text",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
  };

  const pStyle = {
    color: "#ffffff",
    fontSize: "17px",
    display: "flex",
    alignContent: "center",
    justifyContent: "center",
    fontFamily: "'TW Cen MT', sans-serif",
    fontWeight: "50",
    padding: "0",
    margin: "0",
    lineHeight: "0.8",
  };
    const logout = async () => {
      localStorage.clear();
      navigate("/");
    // Implementation for logout
  };
  const renderEvaluations = () => {
    if (!filteredEvaluations || filteredEvaluations.length === 0) return null;

    return filteredEvaluations.map((evaluation, index) => (
      <tr style={tableRowStyle} key={index}>
        <td
          style={modifyStyle(tableCellStyle, {
            borderRadius: "6px 0 0 6px",
            textAlign: "center",
          })}
        >
          {index + 1}
        </td>
        <td style={modifyStyle(tableCellStyle, { textAlign: "center" })}>
          {evaluation.subject_code} - {evaluation.subject_name}
        </td>
        <td style={modifyStyle(tableCellStyle, { textAlign: "center" })}>
          {evaluation.faculty_name}
        </td>
        <td style={tableCellStyle}>
          <div
            style={{
              background:
                evaluation.status === "Pending"
                  ? "linear-gradient(to right, #FF00009c 0%, #9200009c 100%) padding-box, linear-gradient(to bottom, #9200009c 0%, #FF00009c 100%) border-box"
                  : "linear-gradient(to right, #0DA61F9c 0%, #3DD74C9c 100%) padding-box, linear-gradient(to bottom, #3DD74C9c 0%, #0DA61F9c 100%) border-box",
              border: "4px solid transparent",
              padding: "4px 12px",
              borderRadius: "8px",
              fontSize: "12px",
              display: "flex",
              alignContent: "center",
              justifyContent: "center",
              opacity: 0.8,
            }}
          >
            <p style={modifyStyle(pStyle, { fontSize: "20px" })}>
              {evaluation.status}
            </p>
          </div>
        </td>
        <td
          style={modifyStyle(tableCellStyle, {
            textAlign: "center",
            borderRadius: "0 6px 6px 0",
          })}
        >
          <motion.div
            onClick={async () => {
              if (evaluation.status === "Done") {
                return navigate(`/evaluate/${evaluation.evaluation_id}`);
              } else {
              const facultyId = evaluation.faculty_id;
              const subjectCode = evaluation.subject_code;
              const blockSecCode = evaluation.block_sec_code;
              
              const res = await apiCall(
                `https://ufesapi.devthos.xyz/api/evaluation/create`,
                {method: "POST", 
                  body: JSON.stringify({
                    faculty_id: facultyId,
                    subject_code: subjectCode,
                    block_sec_code: blockSecCode,
                    }
                  )
                }
              );
              
              navigate(`/evaluate/${res.evaluation_id}`);
            }}}
            style={{
              background:
                evaluation.status === "Pending"
                  ? "linear-gradient(to right, #D79A3D 0%, #A66D0D 100%) padding-box, linear-gradient(to bottom, #A66D0D 0%, #D79A3D 100%) border-box"
                  : "linear-gradient(to right, #2D2C50 0%, #22213C 100%) padding-box, linear-gradient(to bottom, #22213C 100%, #22213C 100%) border-box",
              border: "4px solid transparent",
              padding: "4px 12px",
              borderRadius: "8px",
              fontSize: "12px",
              display: "flex",
              alignContent: "center",
              justifyContent: "center",
              opacity: 0.9,
            }}
            onMouseEnter={() => setHoveredId(`view_${index}`)}
            onMouseLeave={() => setHoveredId(null)}
            animate={{
              opacity: hoveredId === `view_${index}` ? 1 : 0.8,
              scale: hoveredId === `view_${index}` ? 1.05 : 1,
            }}
          >
            <p style={modifyStyle(pStyle, { fontSize: "20px" })}>
              {evaluation.status === "Pending" ? "Evaluate" : "View"}
            </p>
          </motion.div>
        </td>
      </tr>
    ));
  };

  return (
    <div
      style={{
        width: "100%",
        height: "100vh",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        gap: "30px", // Add this - gap between the title and the containers
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "row",
          alignItems: "center",
          gap: "30px", // Add this - gap between the two containers
        }}
      >
        <div style={styles.container}>
          <div
            style={modifyStyle(goldBorderedRectStyle, {
              width: "96px",
              height: "96px",
            })}
          >
            <img
              src={uniLogo}
              alt="University Logo"
              style={{ transform: "scale(0.9)", objectFit: "cover" }}
            />
          </div>
          <div
            style={modifyStyle(goldBorderedRectStyle, {
              width: "96px",
              height: "484px",
              flexDirection: "column",
              justifyContent: "space-between",
              alignItems: "center",
              padding: "30px 0px 30px 0px",
              position: "relative",
            })}
          >
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                alignItems: "center",
                gap: "10px",
                width: "100%",
              }}
            >
              <motion.div
                onClick={() => {
                  navigate("/dashboard");
                }}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  width: "100%",
                  height: "60px",
                  gap: "5px",
                }}
                onMouseEnter={() => setHoveredId("home")}
                onMouseLeave={() => setHoveredId(null)}
                animate={{
                  backgroundColor:
                    hoveredId === "home"
                      ? "rgba(255, 255, 255, 0.15)"
                      : "rgba(255, 255, 255, 0.15)",
                }}
                transition={transition}
              >
                <img
                  src={homeIcon}
                  alt="Home Icon"
                  style={{ width: "29px", height: "29px" }}
                />
                <p style={pStyle}>Home</p>
              </motion.div>
              <motion.div
                onClick={() => {
                  navigate("/evaluate");
                }}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  width: "100%",
                  height: "65px",
                  gap: "5px",
                }}
                onMouseEnter={() => setHoveredId("evaluate")}
                onMouseLeave={() => setHoveredId(null)}
                animate={{
                  filter:
                    hoveredId === "evaluate"
                      ? "drop-shadow(0 15px 30px rgba(255, 255, 255, 1))"
                      : "drop-shadow(0 15px 30px rgba(0, 0, 0, 0.2))",
                }}
                transition={transition}
              >
                <img
                  src={evalIcon}
                  alt="Evaluate Icon"
                  style={{ width: "35px", height: "35px" }}
                />
                <p style={pStyle}>Evaluate</p>
              </motion.div>
            </div>
            <motion.div
              onClick={logout}
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                width: "100%",
                height: "fit-content",
                gap: "5px",
              }}
              onMouseEnter={() => setHoveredId("logout")}
              onMouseLeave={() => setHoveredId(null)}
              animate={{
                filter:
                  hoveredId === "logout"
                    ? "drop-shadow(0 5px 30px rgba(215, 61, 61, 0.59))"
                    : "drop-shadow(0 15px 30px rgba(0, 0, 0, 0.2))",
              }}
              transition={transition}
            >
              <img
                src={logoutBtn}
                alt="Logout Button"
                style={{ width: "64px", height: "64px" }}
              />
              <p style={pStyle}>Logout</p>
            </motion.div>
          </div>
        </div>
        <div style={modifyStyle(styles.container, {})}>
          <div
            style={modifyStyle(goldBorderedRectStyle, {
              width: "1290px",
              height: "96px",
            })}
          >
            <div
              style={{
                display: "flex",
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
                width: "100%",
                padding: "0 30px 0 30px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <img
                  src={studentIcon}
                  alt="Student Icon"
                  style={{ width: "64px", height: "64px" }}
                />
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "5px",
                    marginLeft: "10px",
                  }}
                >
                  <h1 style={h1Style}>{user?.name || localStorage.getItem("userName")}</h1>
                  <h1 style={h1Style}> {user?.student_id || localStorage.getItem("userTypeID")}</h1>
                </div>
              </div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  gap: "17px",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "5px",
                    marginLeft: "10px",
                  }}
                >
                  <h1
                    style={modifyStyle(h1Style, { justifyContent: "flex-end" })}
                  >
                    {user?.program || localStorage.getItem("userProgram")}
                  </h1>
                  <h1
                    style={modifyStyle(h1Style, { justifyContent: "flex-end" })}
                  >
                    {user?.block_sec_code || localStorage.getItem("userBlockSection")}
                  </h1>
                </div>
                <div
                  style={modifyStyle(goldGradientStyle, {
                    width: "5px",
                    height: "66px",
                  })}
                ></div>
                <img
                  src={notifIcon}
                  alt="Notification Icon"
                  style={{ width: "39px", height: "48px" }}
                />
              </div>
            </div>
          </div>
          <div
            style={modifyStyle(styles.container, {
              display: "flex",
              flexDirection: "column",
              gap: "30px",
              width: "1290px",
              height: "484px",
              justifyContent: "flex-start",
              alignItems: "center",
            })}
          >
            <div
              style={modifyStyle(styles.container, {
                display: "flex",
                flexDirection: "row",
                gap: "30px",
                justifyContent: "center",
                alignItems: "flex-start",
                width: "fit-content",
                height: "fit-content",
              })}
            >
              <motion.div
                style={modifyStyle(goldBorderedRectStyle, {
                  width: "410px",
                  height: "116px",
                })}
                onMouseEnter={() => setHoveredId("pending")}
                onMouseLeave={() => setHoveredId(null)}
                animate={{
                  filter:
                    hoveredId === "pending"
                      ? "drop-shadow(0 15px 30px rgba(215, 154, 61, 0.25))"
                      : "drop-shadow(0 15px 30px rgba(0, 0, 0, 0.2))",
                }}
                transition={transition}
              >
                <div
                  style={{
                    display: "flex",
                    flexDirection: "row",
                    alignItems: "center",
                    gap: "10px",
                    justifyContent: "space-between",
                    width: "100%",
                    padding: "0  20px",
                  }}
                >
                  <div>
                    <img
                      src={pendingIcon}
                      alt="Pending Icon"
                      style={{ width: "75px", height: "75px" }}
                    />
                  </div>
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "flex-end",
                      alignItems: "flex-end",
                      gap: "5px",
                    }}
                  >
                    <h1 style={modifyStyle(pendingStyle, { fontSize: "56px" })}>
                      {user?.pending || localStorage.getItem("userPendingEvaluations") || 0} PENDING
                    </h1>
                    <h1 style={modifyStyle(pendingStyle, { fontSize: "20px" })}>
                      Evaluation(s)
                    </h1>
                    <h1
                      style={modifyStyle(h1Style, {
                        fontSize: "15px",
                        fontWeight: "500",
                      })}
                    >
                      You have Evaluations to complete.
                    </h1>
                  </div>
                </div>
              </motion.div>
              <motion.div
                style={modifyStyle(goldBorderedRectStyle, {
                  width: "410px",
                  height: "116px",
                })}
                onMouseEnter={() => setHoveredId("completed")}
                onMouseLeave={() => setHoveredId(null)}
                animate={{
                  filter:
                    hoveredId === "completed"
                      ? "drop-shadow(0 15px 30px rgba(215, 154, 61, 0.25))"
                      : "drop-shadow(0 15px 30px rgba(0, 0, 0, 0.2))",
                }}
                transition={transition}
              >
                <div
                  style={{
                    display: "flex",
                    flexDirection: "row",
                    alignItems: "center",
                    gap: "10px",
                    justifyContent: "space-between",
                    width: "100%",
                    padding: "0  20px",
                  }}
                >
                  <div>
                    <img
                      src={completedIcon}
                      alt="Completed Icon"
                      style={{ width: "75px", height: "75px" }}
                    />
                  </div>
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "flex-end",
                      alignItems: "flex-end",
                      gap: "5px",
                    }}
                  >
                    <h1
                      style={modifyStyle(completedStyle, { fontSize: "47px" })}
                    >
                      {user?.done || localStorage.getItem("userDoneEvaluations") || 0} COMPLETED
                    </h1>
                    <h1
                      style={modifyStyle(completedStyle, { fontSize: "20px" })}
                    >
                      Evaluation(s)
                    </h1>
                    <h1
                      style={modifyStyle(h1Style, {
                        fontSize: "15px",
                        fontWeight: "500",
                      })}
                    >
                      Great Job! Keep it up.
                    </h1>
                  </div>
                </div>
              </motion.div>
              <motion.div
                style={modifyStyle(goldBorderedRectStyle, {
                  width: "410px",
                  height: "116px",
                })}
                onMouseEnter={() => setHoveredId("deadline")}
                onMouseLeave={() => setHoveredId(null)}
                animate={{
                  filter:
                    hoveredId === "deadline"
                      ? "drop-shadow(0 15px 30px rgba(215, 154, 61, 0.25))"
                      : "drop-shadow(0 15px 30px rgba(0, 0, 0, 0.2))",
                }}
                transition={transition}
              >
                <div
                  style={{
                    display: "flex",
                    flexDirection: "row",
                    alignItems: "center",
                    gap: "10px",
                    justifyContent: "space-between",
                    width: "100%",
                    padding: "0  20px",
                  }}
                >
                  <div>
                    <img
                      src={deadlineIcon}
                      alt="Deadline Icon"
                      style={{ width: "75px", height: "75px" }}
                    />
                  </div>
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "flex-end",
                      alignItems: "flex-end",
                      gap: "5px",
                    }}
                  >
                    <h1
                      style={modifyStyle(deadlineStyle, { fontSize: "47px" })}
                    >
                      May 25, 2026
                    </h1>
                    <h1
                      style={modifyStyle(deadlineStyle, { fontSize: "20px" })}
                    >
                      Evaluation Deadline
                    </h1>
                    <h1
                      style={modifyStyle(h1Style, {
                        fontSize: "15px",
                        fontWeight: "500",
                      })}
                    >
                      15 days remaining. Evaluate now!
                    </h1>
                  </div>
                </div>
              </motion.div>
            </div>
            <div
              style={modifyStyle(styles.container, {
                display: "flex",
                flexDirection: "row",
                gap: "30px",
                justifyContent: "center",
                alignItems: "flex-start",
                width: "fit-content",
                height: "fit-content",
              })}
            >
              <div
                style={modifyStyle(goldBorderedRectStyle, {
                  width: "1290px",
                  height: "338px",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "flex-start",
                  alignItems: "flex-start",
                  padding: "20px",
                })}
              >
                <div
                  style={{
                    display: "flex",
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "space-between",
                    width: "100%",
                    padding: "0 20px 20px 20px",
                  }}
                >
                  <h1 style={h1Style}>Faculty Evaluations</h1>
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "row",
                      gap: "10px",
                    }}
                  >
                    <div style={{}}>
                      <div
                        style={modifyStyle(BarStyle, {
                          width: "367px",
                          height: "33px",
                          alignItems: "center",
                          justifyContent: "space-between",
                          display: "flex",
                          gap: "10px",
                        })}
                      >
                        <input
                          id="evalSearch"
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                          style={modifyStyle(pStyle, {
                            justifyContent: "flex-start",
                            color: "#ffffff",
                            background: "transparent",
                            border: "none",
                            outline: "none",
                            flex: 1,
                          })}
                          placeholder="Search Subject or instructor..."
                        />
                        <img
                          src={searchIcon}
                          alt="Search Icon"
                          style={{
                            width: "18px",
                            height: "18px",
                            marginLeft: "10px",
                          }}
                        />
                      </div>
                    </div>
                    <div style={{}}>
                      <div
                        style={modifyStyle(BarStyle, {
                          width: "230px",
                          height: "33px",
                          alignItems: "center",
                          justifyContent: "center",
                          display: "flex",
                          gap: "10px",
                        })}
                      >
                        <select
                          id="evalFilter"
                          value={filterStatus}
                          onChange={(e) => setFilterStatus(e.target.value)}
                          style={modifyStyle(pStyle, {
                            justifyContent: "center",
                            textAlign: "center",
                            color: "#ffffff",
                            background: "transparent",
                            border: "none",
                            outline: "none",
                            flex: 1,
                            appearance: "none",
                            WebkitAppearance: "none",
                            MozAppearance: "none",
                          })}
                        >
                          <option
                            value=""
                            style={{
                              color: "#1a1a1a",
                              backgroundColor: "#f2f2f2",
                            }}
                          >
                            All Status
                          </option>
                          <option
                            value="pending"
                            style={{
                              color: "#1a1a1a",
                              backgroundColor: "#f2f2f2",
                            }}
                          >
                            Pending
                          </option>
                          <option
                            value="done"
                            style={{
                              color: "#1a1a1a",
                              backgroundColor: "#f2f2f2",
                            }}
                          >
                            Done
                          </option>
                        </select>
                      </div>
                    </div>
                  </div>
                </div>

                <div style={tableWrapperStyle}>
                  <table
                    style={{
                      width: "100%",
                      borderCollapse: "separate",
                      borderSpacing: "0 10px",
                      color: "#ffffff",
                      fontSize: "14px",
                    }}
                  >
                    <thead style={tableHeaderStyle}>
                      <tr style={tableHeaderRowStyle}>
                        <th
                          style={modifyStyle(tableCellStyle, {
                            textAlign: "center",
                            fontWeight: "100",
                            fontFamily: "'TW Cen MT', sans-serif",
                            borderRadius: "6px 0 0 6px",
                          })}
                        >
                          #
                        </th>
                        <th
                          style={modifyStyle(tableCellStyle, {
                            textAlign: "center",
                            fontWeight: "100",
                            fontFamily: "'TW Cen MT', sans-serif",
                          })}
                        >
                          Subject
                        </th>
                        <th
                          style={modifyStyle(tableCellStyle, {
                            textAlign: "center",
                            fontWeight: "100",
                            fontFamily: "'TW Cen MT', sans-serif",
                          })}
                        >
                          Instructor
                        </th>
                        <th
                          style={modifyStyle(tableCellStyle, {
                            textAlign: "center",
                            fontWeight: "100",
                            fontFamily: "'TW Cen MT', sans-serif",
                          })}
                        >
                          Status
                        </th>
                        <th
                          style={modifyStyle(tableCellStyle, {
                            textAlign: "center",
                            fontWeight: "100",
                            fontFamily: "'TW Cen MT', sans-serif",
                            borderRadius: "0 6px 6px 0",
                          })}
                        >
                          Action
                        </th>
                      </tr>
                    </thead>
                    <tbody
                      style={{
                        fontWeight: "100",
                        fontFamily: "'TW Cen MT', sans-serif",
                      }}
                    >
                      {renderEvaluations()}
                      
                    </tbody>
                  </table>
                </div>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "row",
                    justifyContent: "space-between",
                    alignItems: "center",
                    width: "100%",
                    padding: "0 20px 0 20px",
                    fontWeight: "100",
                    fontFamily: "'TW Cen MT', sans-serif",
                    color: "#cccccc",
                  }}
                >
                  <p style={{}}>
                    Showing 2 out of {user?.total_evaluations || 0}{" "}
                    Subjects{" "}
                  </p>
                  <a
                    href="/evaluate"
                    style={{ color: "#D79A3D", textDecoration: "none" }}
                  >
                    View All
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
