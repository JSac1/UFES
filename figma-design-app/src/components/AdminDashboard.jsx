import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import adminIcon from "../assets/ADMIN ICON.png"; // Import the student icon image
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
import studentsIcon from "../assets/STUDENTS ICON.png"; // Import the student icon image
import facultiesIcon from "../assets/FACULTIES ICON.png"; // Import the student icon image
import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
);

// This is a simple reusable component!
// You can copy this file whenever you need a new component.
export default function AdminDashboard() {
  const [hoveredId, setHoveredId] = useState(null);
  const navigate = useNavigate();

  const userType = localStorage.getItem("userType");
  const apiCall = useApiCall();
  const [user, setUser] = useState(null);
  const [evaluations, setEvaluations] = useState(null);
  const [chartData, setChartData] = useState(null);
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
        
        const chartSummary = await apiCall(
          "https://ufesapi.devthos.xyz/api/admin/evaluations/summary"
        );
        setChartData(chartSummary);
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

  const logout = async () => {
    localStorage.clear();
    navigate("/");
    // Implementation for logout
  };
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

  const statusEllipseStyle = {
    width: "89px",
    height: "89px",
    borderRadius: "50%",
    background: `linear-gradient(to bottom, rgba(61, 215, 76, 0.3) 0%, rgba(13, 166, 31, 0.3) 100%)`,
    border: "4px solid #0DA61F",
    boxShadow: `0 -50px 0 -47px rgba(61, 215, 76, 0.7), inset 0 50px 0 -47px rgba(61, 215, 76, 0.7)`,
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
    background: "linear-gradient(to bottom, #D79A3D 30%, #A66D0D 100%)",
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

  const goldButtonStyle = {
                      background: "linear-gradient(to right, #D79A3D 0%, #A66D0D 100%) padding-box, linear-gradient(to bottom, #A66D0D 0%, #D79A3D 100%) border-box",
                      border: "4px solid transparent",
                      padding: "4px 12px",
                      borderRadius: "8px",
                      fontSize: "12px",
                      display: "flex",
                      alignContent: "center",
                      justifyContent: "center",
                      opacity: 0.9,
                      width: "100%",
                    }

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
                  navigate("/admin/db");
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
                <p style={pStyle}>Database</p>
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
                  src={adminIcon}
                  alt="Admin Icon"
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
                  <h1 style={h1Style}>
                    {user?.name || localStorage.getItem("userName")}
                  </h1>
                  <h1 style={h1Style}>
                    {" "}
                    {user?.faculty_id || localStorage.getItem("userTypeID")}
                  </h1>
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
                    {user?.id ||
                      localStorage.getItem("userTypeID") ||
                      "N/A"}
                  </h1>
                  <h1
                    style={modifyStyle(h1Style, { justifyContent: "flex-end" })}
                  >
                    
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
              flexDirection: "row",
              gap: "30px",
              width: "1290px",
              height: "484px",
              justifyContent: "flex-start",
              alignItems: "flex-start",
            })} //1290px
          >
            <div
              style={modifyStyle(styles.container, {
                display: "flex",
                flexDirection: "column",
                gap: "30px",
                width: "850px",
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
                  onMouseEnter={() => setHoveredId("students")}
                  onMouseLeave={() => setHoveredId(null)}
                  animate={{
                    filter:
                      hoveredId === "students"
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
                      <div>
                        <img
                          src={studentsIcon}
                          alt="Students Icon"
                          style={{
                            width: "95px",
                            height: "95px",
                          }}
                        />
                      </div>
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
                        style={modifyStyle(deadlineStyle, {
                          fontSize: "45px",
                        })}
                      >
                        6767 Students
                      </h1>
                      <h1
                        style={modifyStyle(h1Style, {
                          fontSize: "20px",
                          fontWeight: "500",
                        })}
                      >
                        Total of Active Student Account.
                      </h1>
                    </div>
                  </div>
                </motion.div>
                <motion.div
                  style={modifyStyle(goldBorderedRectStyle, {
                    width: "410px",
                    height: "116px",
                  })}
                  onMouseEnter={() => setHoveredId("faculties")}
                  onMouseLeave={() => setHoveredId(null)}
                  animate={{
                    filter:
                      hoveredId === "faculties"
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
                      <div>
                        <img
                          src={facultiesIcon}
                          alt="Faculties Icon"
                          style={{
                            width: "95px",
                            height: "95px",
                          }}
                        />
                      </div>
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
                        style={modifyStyle(deadlineStyle, {
                          fontSize: "45px",
                        })}
                      >
                        676 Faculty
                      </h1>
                      <h1
                        style={modifyStyle(h1Style, {
                          fontSize: "20px",
                          fontWeight: "500",
                        })}
                      >
                        Total of Active Faculty Account.
                      </h1>
                    </div>
                  </div>
                </motion.div>
                {/* DEADLINE */}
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
                    width: "850px",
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
                    <h1 style={modifyStyle(h1Style, { fontSize: "40px", fontWeight: "bold" })}>Department Evaluations</h1>
                  </div>
                  <div
                    style={{
                      width: "100%",
                      height: "250px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "#fff",
                    }}
                  >
                    {chartData && <Bar data={chartData} />}
                  </div>
                </div>
              </div>
            </div>
            <div
              style={modifyStyle(styles.container, {
                display: "flex",
                flexDirection: "column",
                gap: "30px",
                width: "440px",
                height: "484px",
                justifyContent: "flex-start",
                alignItems: "flex-start",
              })}
            >
              <motion.div
                style={modifyStyle(goldBorderedRectStyle, {
                  width: "410px",
                  height: "296px",
                })}
                onMouseEnter={() => setHoveredId("overview")}
                onMouseLeave={() => setHoveredId(null)}
                animate={{
                  filter:
                    hoveredId === "overview"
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
                    gap: "",
                    justifyContent: "space-between",
                    width: "100%",
                    height: "100%",
                    padding: "20px 0 0 0 ",
                  }}
                >
                  {/* container for system overview type shit */}
                  <div
                    style={{
                      width: "100%",
                      height: "100%",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "flex-start",
                      flexDirection: "column",
                      gap: "10px",
                    }}
                  >
                    <p
                      style={modifyStyle(pStyle, {
                        fontSize: "50px",
                        fontWeight: "bold",
                      })}
                    >
                      System Overview
                    </p>
                    <table
                      style={{
                        width: "fit-content",
                        borderCollapse: "separate",
                        borderSpacing: "10px 20px",
                        margin: "0 auto",
                      }}
                    >
                      <tbody>
                        <tr>
                          <td>
                            <p
                              style={modifyStyle(pStyle, {
                                fontSize: "26px",
                                justifyContent: "flex-end",
                              })}
                            >
                              Total Evaluations:
                            </p>
                          </td>
                          <td
                            style={{
                              flexDirection: "row",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "flex-start",
                              gap: "7px",
                            }}
                          >
                            <p
                              style={modifyStyle(deadlineStyle, {
                                fontSize: "26px",
                                justifyContent: "flex-start",
                                fontWeight: "bold",
                              })}
                            >
                              6767
                            </p>
                            <p
                              style={modifyStyle(pStyle, {
                                fontSize: "26px",
                                justifyContent: "flex-start",
                              })}
                            >
                              {/* {" "} */}
                              Student(s)
                            </p>
                          </td>
                        </tr>
                        <tr>
                          <td>
                            <p
                              style={modifyStyle(pStyle, {
                                fontSize: "26px",
                                justifyContent: "flex-end",
                              })}
                            >
                              Departments:
                            </p>
                          </td>
                          <td
                            style={{
                              flexDirection: "row",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "flex-start",
                              gap: "7px",
                            }}
                          >
                            <p
                              style={modifyStyle(deadlineStyle, {
                                fontSize: "26px",
                                justifyContent: "flex-start",
                                fontWeight: "bold",
                              })}
                            >
                              12
                            </p>
                            <p
                              style={modifyStyle(pStyle, {
                                fontSize: "26px",
                                justifyContent: "flex-start",
                              })}
                            >
                              {" "}
                              Department(s)
                            </p>
                          </td>
                        </tr>
                        <tr>
                          <td>
                            <p
                              style={modifyStyle(pStyle, {
                                fontSize: "26px",
                                justifyContent: "flex-end",
                              })}
                            >
                              Academic Year:
                            </p>
                          </td>
                          <td
                            style={{
                              flexDirection: "row",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "flex-start",
                              gap: "7px",
                            }}
                          >
                            <p
                              style={modifyStyle(deadlineStyle, {
                                fontSize: "26px",
                                justifyContent: "flex-start",
                                fontWeight: "bold",
                              })}
                            >
                              2025-2026
                            </p>
                          </td>
                        </tr>
                        <tr>
                          <td>
                            <p
                              style={modifyStyle(pStyle, {
                                fontSize: "26px",
                                justifyContent: "flex-end",
                              })}
                            >
                              Current Semester:
                            </p>
                          </td>
                          <td
                            style={{
                              flexDirection: "row",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "flex-start",
                              gap: "7px",
                            }}
                          >
                            <p
                              style={modifyStyle(deadlineStyle, {
                                fontSize: "26px",
                                justifyContent: "flex-start",
                                fontWeight: "bold",
                              })}
                            >
                              2nd Sem
                            </p>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              </motion.div>
              {/* QUICK ACTION */}
              <motion.div
                style={modifyStyle(goldBorderedRectStyle, {
                  width: "410px",
                  height: "161px",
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
                    flexDirection: "column",
                    alignItems: "flex-start",
                    gap: "8px",
                    justifyContent: "center",
                    width: "100%",
                    height: "100%",
                    padding: "8px",
                  }}
                >
                  <p
                    style={modifyStyle(pStyle, {
                      fontSize: "35px",
                      fontWeight: "bold",
                      width: "100%",
                      justifyContent: "flex-start",
                    })}
                  >
                    Quick Actions
                  </p>
                  <div
                    style={{
                      width: "100%",
                      display: "flex",
                      alignItems: "center",
                    }}
                  >
                    <motion.div
                      style={goldButtonStyle}
                      onMouseEnter={() => setHoveredId("btn1")}
                      onMouseLeave={() => setHoveredId(null)}
                      animate={{
                        scale: hoveredId === "btn1" ? 1.03 : 1,
                      }}
                    >
                      <p style={modifyStyle(pStyle, { fontSize: "25px" })}>
                        + Create Evaluation 
                      </p>
                    </motion.div>
                  </div>
                  <div
                    style={{
                      width: "100%",
                      display: "flex",
                      alignItems: "center",
                      gap: "10px",
                    }}
                  >
                    <motion.div
                      style={modifyStyle(goldButtonStyle, {
                        width: "50%",
                      })}
                      onMouseEnter={() => setHoveredId("btn2")}
                      onMouseLeave={() => setHoveredId(null)}
                      animate={{
                        scale: hoveredId === "btn2" ? 1.03 : 1,
                      }}
                    >
                      <p style={modifyStyle(pStyle, { fontSize: "25px" })}>
                        Import Data 
                      </p>
                    </motion.div>
                    <motion.div
                      style={modifyStyle(goldButtonStyle, {
                        width: "50%",
                      })}
                      onMouseEnter={() => setHoveredId("btn3")}
                      onMouseLeave={() => setHoveredId(null)}
                      animate={{
                        scale: hoveredId === "btn3" ? 1.03 : 1,
                      }}
                    >
                      <p style={modifyStyle(pStyle, { fontSize: "25px" })}>
                        End Evaluation 
                      </p>
                    </motion.div>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
