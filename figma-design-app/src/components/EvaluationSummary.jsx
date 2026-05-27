import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import facultyIcon from "../assets/FACULTY ICON.png"; // Import the student icon image
import uniLogo from "../assets/UNILOGO.png"; // Import the student icon image
import notifIcon from "../assets/NOTIF_ICON.png"; // Import the student icon imae
import homeIcon from "../assets/HOME ICON.png"; // Import the student icon image
import evalIcon from "../assets/EVALUATE ICON.png"; // Import the student icon image
import logoutBtn from "../assets/LOGOUT BUTTON.png"; // Import the student icon image
import { useApiCall } from "../context/AuthContext";
// This is a simple reusable component!
// You can copy this file whenever you need a new component.
export default function EvalSummary() {
  const [hoveredId, setHoveredId] = useState(null);
  const navigate = useNavigate();

  const userType = localStorage.getItem("userType");
  const apiCall = useApiCall();
  const [user, setUser] = useState(null);
  const [questions, setQuestions] = useState(null);
  const [comments, setComments] = useState(null);
  const [loading, setLoading] = useState(true);
  const user_id = localStorage.getItem("userId");
  const session_id = localStorage.getItem("sessionID");
  const eval_id = useParams();
  const [ans, setAnswers] = useState({});
  const { subject_code, block_sec_code } = useParams();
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
  // TODO: HANDLE SUMBIT AND POSTING OF DATA

  useEffect(() => {
    const fetchUser = async () => {
      console.log(eval_id);
      try {
        if (!session_id && (!userType || !user_id)) {
          return navigate("/");
        }
        const data = await apiCall(
          `https://ufesapi.devthos.xyz/api/${userType}/${user_id}`,
        );
        setUser(data);
        if (data == null) {
          return navigate("/");
        }
        const questions = await apiCall(
          `https://ufesapi.devthos.xyz/api/${userType}/${user_id}/${subject_code}/evaluation/${block_sec_code}`,
        );
        setQuestions(questions);
        console.log("Fetched questions:", questions);
        if (Object.hasOwn(questions, "Comments")) {
          setComments(questions.Comments);
          delete questions.Comments;
        }
        console.log("Fetched comments:", comments);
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

  const handleChoice = (categoryIndex, questionIndex, value) => {
    setAnswers((prev) => ({
      ...prev,
      [`cat${categoryIndex}-q${questionIndex}`]: value,
    }));
  };

  const anyQuestionAnswered = () => {
    if (!questions) return false;
    return Object.values(questions).some((categoryQuestions) =>
      categoryQuestions.some((q) => q.value != null),
    );
  };

  const getAverageCategoryScore = () => {
    if (!questions || Object.keys(questions).length === 0) return 0;
    const categoryScores = Object.values(questions).map(cat => cat.avg_score);
    return Math.round(categoryScores.reduce((sum, score) => sum + score, 0) / categoryScores.length);
  };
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
  const goldBorderedRectRowStyle = {
    display: "flex",
    flexDirection: "row",
    justifyContent: "flex-start",
    alignItems: "center",
    width: "400px",
    height: "auto",
    borderRadius: "15px",
    background: "linear-gradient(to bottom, #2D2C50 0%, #22213C 100%)",
    boxShadow: `
      0 0 0 1px #A66D0D9c,
      0 0 0 1.5px #AC730E9c,
      0 0 0 2px #B379109c,
      0 0 0 3px #C687279c,
      0 0 0 4px #D79A3D9c
    `,
    padding: "0",
    opacity: 0.9,
  };

  const tableWrapperStyle = {
    width: "100%",
    flex: 1,
    minHeight: 0,
    borderRadius: "8px",
    overflowY: "auto",
    overflowX: "hidden",
    background: "transparent",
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
  const statusEllipseStyle = {
    width: "89px",
    height: "89px",
    borderRadius: "50%",
    background: `linear-gradient(to bottom, rgba(61, 215, 76, 0.3) 0%, rgba(13, 166, 31, 0.3) 100%)`,
    border: "4px solid #0DA61F",
    boxShadow: `0 -50px 0 -47px rgba(61, 215, 76, 0.7), inset 0 50px 0 -47px rgba(61, 215, 76, 0.7)`,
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

  const SubmitButtonStyle = {
    width: "477px",
    padding: "",
    borderRadius: "100px",
    border: "none",
    backgroundColor: "#ffffff",
    color: "#ffffff",
    fontSize: "30px",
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

  const renderQuestions = () => {
    try {
      if (!questions || Object.keys(questions).length === 0) {
        return null;
      }
      return Object.entries(questions).map(([category, qs], categoryIndex) => {
        return (
          <table
            key={category ?? categoryIndex}
            style={{
              borderCollapse: "separate",
              borderSpacing: "0 15px",
            }}
          >
            <thead style={{}}>
              <tr style={{}}>
                <th style={{ padding: "0" }}>
                  <div
                    style={modifyStyle(goldBorderedRectRowStyle, {
                      width: "816px",
                      height: "47px",
                      borderRadius: "6px",
                      filter: "none",
                      justifyContent: "flex-start",
                      alignItems: "center",
                      padding: "0 20px",
                    })}
                  >
                    <p
                      style={modifyStyle(pStyle, {
                        fontSize: "30px",
                        textAlign: "left",
                        width: "100%",
                        justifyContent: "flex-start",
                        alignContent: "flex-start",
                      })}
                    >
                      {category}
                    </p>
                  </div>
                </th>
                <th style={{ padding: "0 10px" }}>
                  <div
                    style={modifyStyle(goldBorderedRectRowStyle, {
                      width: "400px",
                      height: "47px",
                      borderRadius: "6px",
                      filter: "none",
                      justifyContent: "space-between",
                      alignItems: "center",
                      padding: "20px 20px",
                    })}
                  >
                    <p style={modifyStyle(pStyle, {fontSize: '24px'})}>Average Score: {qs.avg_score}%</p>
                  </div>
                </th>
              </tr>
            </thead>
            <tbody style={{}}>
              {qs.questions.map((q, questionIndex) => (
                <tr key={q.id ?? questionIndex} style={{}}>
                  <td
                    style={{
                      padding: "0",
                      justifyContent: "flex-end",
                      alignItems: "center",
                      display: "flex",
                    }}
                  >
                    <div
                      style={modifyStyle(goldBorderedRectRowStyle, {
                        width: "800px",
                        height: "fit-content",
                        borderRadius: "6px",
                        filter: "none",
                        justifyContent: "flex-start",
                        alignItems: "center",
                        padding: "10px",
                      })}
                    >
                      <p
                        style={modifyStyle(pStyle, {
                          display: "block",
                          whiteSpace: "normal",
                          overflowWrap: "break-word",
                          wordBreak: "break-word",
                          width: "100%",
                          fontSize: "18px",
                          textAlign: "left",
                        })}
                      >
                        {q.question}.{" "}
                      </p>
                    </div>
                  </td>
                  <td style={{ padding: "0 10px" }}>
                    <div
                      style={modifyStyle(goldBorderedRectRowStyle, {
                        width: "400px",
                        height: "100%",
                        minHeight: "30px",
                        borderRadius: "6px",
                        filter: "none",
                        justifyContent: "space-between",
                        alignItems: "center",
                        padding: "0 20px",
                      })}
                    >
                      <form
                        id={`question-${questionIndex + 1}`}
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          width: "100%",
                          height: "100%",
                        }}
                      >
                        <div>
                          <input
                            style={modifyStyle(pStyle, {
                              fontSize: "18px",
                            })}
                            onChange={() => handleChoice(q.category, q.id, "1")}
                            type="radio"
                            name={"q" + (questionIndex + 1)}
                            value="1"
                            checked={Math.round(q.avg_rating) === 1? true : false}
                            disabled={Math.round(q.avg_rating) === 1? false : true}
                          ></input>
                        </div>
                        <div>
                          <input
                            style={modifyStyle(pStyle, {
                              fontSize: "18px",
                            })}
                            onChange={() => handleChoice(q.category, q.id, "2")}
                            type="radio"
                            name={"q" + (questionIndex + 1)}
                            value="2"
                            checked={Math.round(q.avg_rating) === 2? true : false}
                            disabled={Math.round(q.avg_rating) === 2? false : true}
                          ></input>
                        </div>
                        <div>
                          <input
                            style={modifyStyle(pStyle, {
                              fontSize: "18px",
                            })}
                            onChange={() => handleChoice(q.category, q.id, "3")}
                            type="radio"
                            name={"q" + (questionIndex + 1)}
                            value="3"
                            checked={Math.round(q.avg_rating) === 3? true : false}
                            disabled={Math.round(q.avg_rating) === 3? false : true}
                          ></input>
                        </div>
                        <div>
                          <input
                            style={modifyStyle(pStyle, {
                              fontSize: "18px",
                            })}
                            onChange={() => handleChoice(q.category, q.id, "4")}
                            type="radio"
                            name={"q" + (questionIndex + 1)}
                            value="4"
                            checked={Math.round(q.avg_rating) === 4? true : false}
                            disabled={Math.round(q.avg_rating) === 4? false : true}
                          ></input>
                        </div>
                        <div>
                          <input
                            style={modifyStyle(pStyle, {
                              fontSize: "18px",
                            })}
                            onChange={() => handleChoice(q.category, q.id, "5")}
                            type="radio"
                            name={"q" + (questionIndex + 1)}
                            value="5"
                            checked={Math.round(q.avg_rating) === 5? true : false}
                            disabled={Math.round(q.avg_rating) === 5? false : true}
                          ></input>
                        </div>
                      </form>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        );
      });
    } catch (error) {
      console.error("Error rendering questions:", error);
      return null;
    }
  };

  const renderComments = () => {
    try {
      if (!comments || comments.length === 0) {
        return null;
      }

      return (
        <>
          <div
            style={modifyStyle(goldBorderedRectRowStyle, {
              width: "100%",
              height: "47px",
              padding: "0 20px",
              borderRadius: "6px",
              justifyContent: "flex-start",
              alignItems: "center",
            })}
          >
            <p style={modifyStyle(pStyle, { fontSize: "30px" })}>Comments:</p>
          </div>

          {comments.questions.map((q, index) => (
            <div
              key={q.id ?? index}
              style={{
                justifyContent: "flex-start",
                alignItems: "flex-start",
                width: "100%",
                display: "flex",
                padding: "10px 20px",
                flexDirection: "column",
                gap: "12px",
              }}
            >
              <p style={modifyStyle(pStyle, { fontSize: "25px" })}>
                {q.question}
              </p>
              <textarea
                value={q.remarks.split("| ").join("\n") || null}
                type="text"
                style={modifyStyle(inputStyle, {
                  width: "100%",
                  borderRadius: "6px",
                  fontSize: "18px",
                  height: "100px",
                })}
              />
            </div>
          ))}
        </>
      );
    } catch (error) {
      console.error("Error rendering comments:", error);
      return null;
    }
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
      <style>{`
        *::-webkit-scrollbar {
          width: 12px;
        }
        *::-webkit-scrollbar-track {
          background: transparent;
        }
        *::-webkit-scrollbar-thumb {
          background: linear-gradient(180deg, #A66D0D 0%, #D79A3D 100%);
          border-radius: 6px;
          border: 2px solid transparent;
          background-clip: padding-box;
        }
        *::-webkit-scrollbar-thumb:hover {
          background: linear-gradient(180deg, #D79A3D 0%, #A66D0D 100%);
          background-clip: padding-box;
        }
        input[type="radio"] {
          transform: scale(1.35);
          transform-origin: center;
          accent-color: #D79A3D;
          margin: 0;
        }
      `}</style>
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
                  filter:
                    hoveredId === "home"
                      ? "drop-shadow(0 15px 30px rgba(255, 255, 255, 1))"
                      : "drop-shadow(0 15px 30px rgba(0, 0, 0, 0.2))",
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
                  navigate("/evaluation");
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
                  backgroundColor:
                    hoveredId === "evaluate"
                      ? "rgba(255, 255, 255, 0.15)"
                      : "rgba(255, 255, 255, 0.15)",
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
                  src={facultyIcon}
                  alt="Faculty Icon"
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
                    {user?.department ||
                      localStorage.getItem("userDepartment") ||
                      "N/A"}
                  </h1>
                  <h1
                    style={modifyStyle(h1Style, { justifyContent: "flex-end" })}
                  >
                    Faculty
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
              <div
                style={modifyStyle(goldBorderedRectStyle, {
                  width: "1290px",
                  height: "484px",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "flex-start",
                  alignItems: "flex-start",
                  padding: "20px",
                  gap: "10px",
                  overflow: "hidden",
                })}
              >
                <div
                  style={{
                    display: "flex",
                    flexDirection: "row",
                    padding: "0 10px",
                    justifyContent: "space-between",
                    alignItems: "center",
                    width: "100%",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      width: "410px",
                      height: "fit-content",
                      justifyContent: "flex-start",
                      alignItems: "flex-start",
                    }}
                  >
                    <p
                      style={modifyStyle(pStyle, {
                        fontSize: "40px",
                        justifyContent: "flex-start",
                      })}
                    >
                      Block CEIT - 03 - 401A
                    </p>
                    <p
                      style={modifyStyle(pStyle, {
                        fontSize: "40px",
                        justifyContent: "flex-start",
                      })}
                    >
                      Total Students: 45
                    </p>
                  </div>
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
                        <div
                          style={modifyStyle(statusEllipseStyle, {
                            display: "flex",
                            justifyContent: "center",
                            alignItems: "center",
                          })}
                        >
                          <p
                            style={modifyStyle(pStyle, {
                              fontSize: "32px",
                              fontWeight: "900",
                              background:
                                "linear-gradient(to bottom, #3DD74C 0%, #0DA61F 100%)",
                              backgroundClip: "text",
                              WebkitBackgroundClip: "text",
                              WebkitTextFillColor: "transparent",
                            })}
                          >
                            {getAverageCategoryScore()}%
                          </p>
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
                          style={modifyStyle(completedStyle, {
                            fontSize: "45px",
                          })}
                        >
                          Average
                        </h1>
                        <h1
                          style={modifyStyle(completedStyle, {
                            fontSize: "35px",
                            height: "  ",
                          })}
                        >
                          Score
                        </h1>
                        <h1
                          style={modifyStyle(h1Style, {
                            fontSize: "20px",
                            fontWeight: "500",
                          })}
                        >
                          Overall Performance.
                        </h1>
                      </div>
                    </div>
                  </motion.div>
                </div>
                <div
                  style={modifyStyle(tableWrapperStyle, {
                    width: "100%",
                    height: "100%",
                    padding: "5px 5px 5px 5px",
                  })}
                >
                  {/* PER CATEGORY QUESTIONS */}
                  {renderQuestions()}
                  {/* THIS IS WHERE THE COMMENTS WILL BE */}
                  <div style={{ padding: "0px 0 0 0 " }}>
                    {renderComments()}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
