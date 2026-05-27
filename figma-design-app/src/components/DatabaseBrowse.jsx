import { motion } from "framer-motion";
import { useState, useEffect, useMemo } from "react";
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
export default function DatabaseBrowse() {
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

  // Database browsing state
  const [dbData, setDbData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [allTables, setAllTables] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedTable, setSelectedTable] = useState(null);
  const [dbLoading, setDbLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedRow, setSelectedRow] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [showInsertModal, setShowInsertModal] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [insertData, setInsertData] = useState({});
  const [tableFields, setTableFields] = useState([]);
  const itemsPerPage = 10;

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
          "https://ufesapi.devthos.xyz/api/admin/evaluations/summary",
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

  // Fetch all available tables
  useEffect(() => {
    const fetchTables = async () => {
      try {
        const data = await apiCall("https://ufesapi.devthos.xyz/api/database/tables");
        if (!data) {
          setError("Unauthorized - please log in again");
          navigate("/");
          return;
        }
        setAllTables(data.tables || []);
        // Set default to first table
        if (data.tables && data.tables.length > 0) {
          setSelectedTable(data.tables[0]);
        }
      } catch (error) {
        console.error("Error fetching tables:", error);
        setError("Failed to load database tables");
      }
    };

    fetchTables();
  }, [apiCall, navigate]);

  // Fetch database records for selected table
  useEffect(() => {
    const fetchDbData = async () => {
      if (!selectedTable) return;
      
      try {
        setDbLoading(true);
        setError(null);
        
        const endpoint = `https://ufesapi.devthos.xyz/api/database/${selectedTable}`;
        const data = await apiCall(endpoint);
        if (!data) {
          setError("Unauthorized - please log in again");
          navigate("/");
          return;
        }
        setDbData(Array.isArray(data) ? data : [data]);
        
        // Extract field names from first record
        if (Array.isArray(data) && data.length > 0) {
          setTableFields(Object.keys(data[0]));
        } else if (data && typeof data === "object") {
          setTableFields(Object.keys(data));
        }
      } catch (error) {
        console.error("Error fetching database:", error);
        setError(error.message || "Failed to fetch records");
        setDbData([]);
      } finally {
        setDbLoading(false);
      }
    };

    fetchDbData();
  }, [selectedTable, apiCall, navigate]);

  // Filter and search logic
  useEffect(() => {
    let result = dbData;

    if (searchTerm) {
      result = result.filter(item => {
        // Search across all object properties
        return Object.values(item).some(value =>
          String(value).toLowerCase().includes(searchTerm.toLowerCase())
        );
      });
    }

    setFilteredData(result);
    setCurrentPage(1); // Reset to first page when filtering
  }, [searchTerm, dbData]);

  // Pagination logic
  const paginatedData = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredData.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredData, currentPage]);

  const totalPages = Math.ceil(filteredData.length / itemsPerPage);

  const logout = async () => {
    localStorage.clear();
    navigate("/");
  };

  // Handler functions
  const handleViewDetails = (row) => {
    setSelectedRow(row);
    setShowModal(true);
  };

  const handleDelete = async (rowData) => {
    if (!rowData.id) return;
    
    try {
      setDbLoading(true);
      const endpoint = `https://ufesapi.devthos.xyz/api/database/${selectedTable}/${rowData.id}`;
      
      const response = await apiCall(endpoint, { method: "DELETE" });
      if (!response) {
        setError("Unauthorized - please log in again");
        navigate("/");
        return;
      }
      // Refresh data
      setDbData(dbData.filter(item => item.id !== rowData.id));
      setDeleteConfirm(null);
      setError(null);
    } catch (error) {
      console.error("Error deleting record:", error);
      setError("Failed to delete record");
    } finally {
      setDbLoading(false);
    }
  };

  const handleInsert = async () => {
    try {
      setDbLoading(true);
      const endpoint = `https://ufesapi.devthos.xyz/api/database/${selectedTable}`;
      
      // Convert data types before sending
      const convertedData = convertInsertData(insertData);
      
      const response = await apiCall(endpoint, {
        method: "POST",
        body: JSON.stringify(convertedData),
      });
      
      if (!response) {
        setError("Unauthorized - please log in again");
        navigate("/");
        return;
      }
      
      // Add new record to table
      setDbData([...dbData, response]);
      setShowInsertModal(false);
      setInsertData({});
      setError(null);
    } catch (error) {
      console.error("Error inserting record:", error);
      setError("Failed to insert record: " + error.message);
    } finally {
      setDbLoading(false);
    }
  };

  // Helper function to detect field type from sample data
  const getFieldType = (fieldName) => {
    if (!dbData || dbData.length === 0) return "string";
    
    const sampleValue = dbData[0][fieldName];
    if (typeof sampleValue === "boolean") return "boolean";
    if (typeof sampleValue === "number") return "number";
    if (fieldName.includes("email")) return "email";
    if (fieldName.includes("_id") || fieldName.endsWith("_id")) return "number";
    if (fieldName.includes("password")) return "password";
    return "string";
  };

  // Helper function to convert string input to proper type
  const convertInsertData = (data) => {
    const converted = {};
    
    Object.keys(data).forEach((key) => {
      const value = data[key];
      const fieldType = getFieldType(key);
      
      if (value === "" || value === null || value === undefined) {
        converted[key] = null;
      } else if (fieldType === "boolean") {
        converted[key] = value === true || value === "true" || value === "yes" || value === "1";
      } else if (fieldType === "number") {
        converted[key] = Number(value);
      } else {
        converted[key] = String(value);
      }
    });
    
    return converted;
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
    background:
      "linear-gradient(to right, #D79A3D 0%, #A66D0D 100%) padding-box, linear-gradient(to bottom, #A66D0D 0%, #D79A3D 100%) border-box",
    border: "4px solid transparent",
    padding: "4px 12px",
    borderRadius: "8px",
    fontSize: "12px",
    display: "flex",
    alignContent: "center",
    justifyContent: "center",
    opacity: 0.9,
    width: "100%",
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
                    {user?.id || localStorage.getItem("userTypeID") || "N/A"}
                  </h1>
                  <h1
                    style={modifyStyle(h1Style, { justifyContent: "flex-end" })}
                  ></h1>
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
                width: "1290px",
                height: "484px",
                justifyContent: "flex-start",
                alignItems: "center",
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
                {/* Table Selector */}
                <div style={{ display: "flex", gap: "10px", width: "100%", marginBottom: "15px", flexWrap: "wrap" }}>
                  {allTables.map((table) => (
                    <button
                      key={table}
                      onClick={() => {
                        setSelectedTable(table);
                        setCurrentPage(1);
                        setSearchTerm("");
                      }}
                      style={{
                        padding: "8px 16px",
                        borderRadius: "6px",
                        border: selectedTable === table ? "2px solid #D79A3D" : "1px solid #555",
                        background: selectedTable === table ? "rgba(215, 154, 61, 0.2)" : "transparent",
                        color: "#fff",
                        cursor: "pointer",
                        fontSize: "12px",
                        fontFamily: "'TW Cen MT', sans-serif",
                        textTransform: "capitalize",
                      }}
                    >
                      {table}
                    </button>
                  ))}
                </div>

                {/* Search Bar and Insert Button */}
                <div style={{ display: "flex", gap: "10px", width: "100%", marginBottom: "15px" }}>
                  <div style={{
                    display: "flex",
                    alignItems: "center",
                    flex: 1,
                    background: "rgba(0, 0, 0, 0.3)",
                    borderRadius: "6px",
                    padding: "8px 12px",
                    border: "1px solid #555",
                  }}>
                    <img src={searchIcon} alt="search" style={{ width: "16px", height: "16px", marginRight: "8px" }} />
                    <input
                      type="text"
                      placeholder="Search records..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      style={{
                        flex: 1,
                        background: "transparent",
                        border: "none",
                        color: "#fff",
                        outline: "none",
                        fontFamily: "'TW Cen MT', sans-serif",
                        fontSize: "14px",
                      }}
                    />
                  </div>
                  <button
                    onClick={() => {
                      setInsertData({});
                      setShowInsertModal(true);
                    }}
                    style={{
                      padding: "8px 16px",
                      borderRadius: "6px",
                      border: "1px solid #4CAF50",
                      background: "rgba(76, 175, 80, 0.2)",
                      color: "#4CAF50",
                      cursor: "pointer",
                      fontSize: "13px",
                      fontFamily: "'TW Cen MT', sans-serif",
                      fontWeight: "bold",
                    }}
                  >
                    + Insert
                  </button>
                  <span style={{ color: "#D79A3D", fontSize: "12px", alignSelf: "center", whiteSpace: "nowrap" }}>
                    {filteredData.length} records
                  </span>
                </div>

                {/* Error Message */}
                {error && (
                  <div style={{
                    width: "100%",
                    padding: "12px",
                    background: "rgba(255, 0, 0, 0.2)",
                    border: "1px solid #ff6b6b",
                    borderRadius: "6px",
                    color: "#ff6b6b",
                    fontSize: "12px",
                    marginBottom: "15px",
                  }}>
                    {error}
                  </div>
                )}

                {/* Table */}
                <div style={{ width: "100%", overflowX: "auto", flex: 1 }}>
                  {dbLoading ? (
                    <div style={{ color: "#fff", textAlign: "center", padding: "20px" }}>Loading...</div>
                  ) : paginatedData.length === 0 ? (
                    <div style={{ color: "#999", textAlign: "center", padding: "20px" }}>No records found</div>
                  ) : (
                    <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "12px" }}>
                      <thead>
                        <tr style={{
                          background: "rgba(215, 154, 61, 0.15)",
                          borderBottom: "2px solid #D79A3D",
                        }}>
                          {Object.keys(paginatedData[0] || {}).map((key) => (
                            <th
                              key={key}
                              style={{
                                padding: "10px 12px",
                                textAlign: "left",
                                color: "#D79A3D",
                                fontWeight: "bold",
                                fontFamily: "'TW Cen MT', sans-serif",
                                maxWidth: "120px",
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                                whiteSpace: "nowrap",
                              }}
                            >
                              {key}
                            </th>
                          ))}
                          <th
                            style={{
                              padding: "10px 12px",
                              textAlign: "center",
                              color: "#D79A3D",
                              fontWeight: "bold",
                              fontFamily: "'TW Cen MT', sans-serif",
                            }}
                          >
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {paginatedData.map((row, idx) => (
                          <tr
                            key={idx}
                            style={{
                              background: idx % 2 === 0 ? "rgba(0, 0, 0, 0.2)" : "rgba(0, 0, 0, 0.1)",
                              borderBottom: "1px solid rgba(215, 154, 61, 0.2)",
                              transition: "background 0.2s",
                            }}
                            onMouseEnter={(e) => e.currentTarget.style.background = "rgba(215, 154, 61, 0.1)"}
                            onMouseLeave={(e) => e.currentTarget.style.background = idx % 2 === 0 ? "rgba(0, 0, 0, 0.2)" : "rgba(0, 0, 0, 0.1)"}
                          >
                            {Object.values(row).map((value, cellIdx) => (
                              <td
                                key={cellIdx}
                                style={{
                                  padding: "10px 12px",
                                  color: "#fff",
                                  maxWidth: "120px",
                                  overflow: "hidden",
                                  textOverflow: "ellipsis",
                                  whiteSpace: "nowrap",
                                }}
                              >
                                {String(value).substring(0, 50)}
                              </td>
                            ))}
                            <td
                              style={{
                                padding: "10px 12px",
                                textAlign: "center",
                                display: "flex",
                                gap: "8px",
                                justifyContent: "center",
                              }}
                            >
                              <button
                                onClick={() => handleViewDetails(row)}
                                style={{
                                  padding: "4px 10px",
                                  borderRadius: "4px",
                                  border: "1px solid #4CAF50",
                                  background: "rgba(76, 175, 80, 0.2)",
                                  color: "#4CAF50",
                                  cursor: "pointer",
                                  fontSize: "11px",
                                  fontFamily: "'TW Cen MT', sans-serif",
                                }}
                              >
                                View
                              </button>
                              <button
                                onClick={() => setDeleteConfirm(row)}
                                style={{
                                  padding: "4px 10px",
                                  borderRadius: "4px",
                                  border: "1px solid #f44336",
                                  background: "rgba(244, 67, 54, 0.2)",
                                  color: "#f44336",
                                  cursor: "pointer",
                                  fontSize: "11px",
                                  fontFamily: "'TW Cen MT', sans-serif",
                                }}
                              >
                                Delete
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div style={{ display: "flex", gap: "10px", justifyContent: "center", width: "100%", marginTop: "15px" }}>
                    <button
                      onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                      disabled={currentPage === 1}
                      style={{
                        padding: "6px 12px",
                        borderRadius: "4px",
                        border: "1px solid #D79A3D",
                        background: currentPage === 1 ? "rgba(215, 154, 61, 0.1)" : "rgba(215, 154, 61, 0.2)",
                        color: currentPage === 1 ? "#999" : "#D79A3D",
                        cursor: currentPage === 1 ? "not-allowed" : "pointer",
                        fontSize: "12px",
                      }}
                    >
                      Previous
                    </button>
                    <span style={{ color: "#D79A3D", alignSelf: "center", fontSize: "12px" }}>
                      Page {currentPage} of {totalPages}
                    </span>
                    <button
                      onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                      disabled={currentPage === totalPages}
                      style={{
                        padding: "6px 12px",
                        borderRadius: "4px",
                        border: "1px solid #D79A3D",
                        background: currentPage === totalPages ? "rgba(215, 154, 61, 0.1)" : "rgba(215, 154, 61, 0.2)",
                        color: currentPage === totalPages ? "#999" : "#D79A3D",
                        cursor: currentPage === totalPages ? "not-allowed" : "pointer",
                        fontSize: "12px",
                      }}
                    >
                      Next
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* View Details Modal */}
      {showModal && selectedRow && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: "rgba(0, 0, 0, 0.6)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 1000,
          }}
          onClick={() => setShowModal(false)}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            style={{
              background: "linear-gradient(to bottom, #2D2C50 0%, #22213C 100%)",
              border: "2px solid #D79A3D",
              borderRadius: "12px",
              padding: "30px",
              maxWidth: "600px",
              maxHeight: "80vh",
              overflowY: "auto",
              boxShadow: "0 20px 60px rgba(0, 0, 0, 0.5)",
            }}
          >
            <h2 style={{ color: "#D79A3D", marginBottom: "20px", fontFamily: "'TW Cen MT', sans-serif" }}>
              Record Details
            </h2>
            <div style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
              {Object.entries(selectedRow).map(([key, value]) => (
                <div
                  key={key}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    paddingBottom: "10px",
                    borderBottom: "1px solid rgba(215, 154, 61, 0.3)",
                  }}
                >
                  <span style={{ color: "#D79A3D", fontWeight: "bold" }}>{key}:</span>
                  <span style={{ color: "#fff" }}>{String(value)}</span>
                </div>
              ))}
            </div>
            <button
              onClick={() => setShowModal(false)}
              style={{
                marginTop: "20px",
                padding: "10px 20px",
                borderRadius: "6px",
                border: "1px solid #D79A3D",
                background: "rgba(215, 154, 61, 0.2)",
                color: "#D79A3D",
                cursor: "pointer",
                fontSize: "14px",
                fontFamily: "'TW Cen MT', sans-serif",
                width: "100%",
              }}
            >
              Close
            </button>
          </motion.div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirm && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: "rgba(0, 0, 0, 0.6)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 1001,
          }}
          onClick={() => setDeleteConfirm(null)}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            style={{
              background: "linear-gradient(to bottom, #2D2C50 0%, #22213C 100%)",
              border: "2px solid #f44336",
              borderRadius: "12px",
              padding: "30px",
              maxWidth: "400px",
              boxShadow: "0 20px 60px rgba(0, 0, 0, 0.5)",
            }}
          >
            <h2 style={{ color: "#f44336", marginBottom: "15px", fontFamily: "'TW Cen MT', sans-serif" }}>
              Confirm Delete
            </h2>
            <p style={{ color: "#fff", marginBottom: "20px" }}>
              Are you sure you want to delete this record? This action cannot be undone.
            </p>
            <div style={{ display: "flex", gap: "10px" }}>
              <button
                onClick={() => handleDelete(deleteConfirm)}
                disabled={dbLoading}
                style={{
                  flex: 1,
                  padding: "10px",
                  borderRadius: "6px",
                  border: "1px solid #f44336",
                  background: "rgba(244, 67, 54, 0.2)",
                  color: "#f44336",
                  cursor: dbLoading ? "not-allowed" : "pointer",
                  fontSize: "14px",
                  fontFamily: "'TW Cen MT', sans-serif",
                  opacity: dbLoading ? 0.5 : 1,
                }}
              >
                {dbLoading ? "Deleting..." : "Delete"}
              </button>
              <button
                onClick={() => setDeleteConfirm(null)}
                disabled={dbLoading}
                style={{
                  flex: 1,
                  padding: "10px",
                  borderRadius: "6px",
                  border: "1px solid #D79A3D",
                  background: "rgba(215, 154, 61, 0.2)",
                  color: "#D79A3D",
                  cursor: dbLoading ? "not-allowed" : "pointer",
                  fontSize: "14px",
                  fontFamily: "'TW Cen MT', sans-serif",
                  opacity: dbLoading ? 0.5 : 1,
                }}
              >
                Cancel
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Insert Record Modal */}
      {showInsertModal && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: "rgba(0, 0, 0, 0.6)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 1002,
          }}
          onClick={() => setShowInsertModal(false)}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            style={{
              background: "linear-gradient(to bottom, #2D2C50 0%, #22213C 100%)",
              border: "2px solid #4CAF50",
              borderRadius: "12px",
              padding: "30px",
              maxWidth: "600px",
              maxHeight: "80vh",
              overflowY: "auto",
              boxShadow: "0 20px 60px rgba(0, 0, 0, 0.5)",
              width: "90%",
            }}
          >
            <h2 style={{ color: "#4CAF50", marginBottom: "20px", fontFamily: "'TW Cen MT', sans-serif" }}>
              Insert New {selectedTable} Record
            </h2>
            <div style={{ display: "flex", flexDirection: "column", gap: "15px", marginBottom: "20px" }}>
              {tableFields.map((field) => {
                if (field === "id") return null;
                
                const fieldType = getFieldType(field);
                const isPassword = field.includes("password");
                const isEmail = field.includes("email");
                const isBoolean = fieldType === "boolean";
                const isNumber = fieldType === "number";
                const isId = field.includes("_id");
                
                return (
                  <div key={field}>
                    <label style={{
                      display: "block",
                      color: "#D79A3D",
                      fontSize: "12px",
                      marginBottom: "8px",
                      textTransform: "capitalize",
                      fontWeight: "bold",
                    }}>
                      {field}
                      {isBoolean && <span style={{ color: "#999", fontSize: "10px" }}> (boolean)</span>}
                      {isNumber && !isId && <span style={{ color: "#999", fontSize: "10px" }}> (number)</span>}
                      {isId && <span style={{ color: "#999", fontSize: "10px" }}> (ID)</span>}
                      {isEmail && <span style={{ color: "#999", fontSize: "10px" }}> (email)</span>}
                    </label>
                    
                    {isBoolean ? (
                      <div style={{ display: "flex", gap: "10px" }}>
                        <button
                          onClick={() => setInsertData({ ...insertData, [field]: true })}
                          style={{
                            flex: 1,
                            padding: "10px",
                            borderRadius: "6px",
                            border: insertData[field] === true ? "2px solid #4CAF50" : "1px solid #555",
                            background: insertData[field] === true ? "rgba(76, 175, 80, 0.3)" : "rgba(0, 0, 0, 0.3)",
                            color: insertData[field] === true ? "#4CAF50" : "#fff",
                            cursor: "pointer",
                            fontSize: "13px",
                            fontFamily: "'TW Cen MT', sans-serif",
                            fontWeight: insertData[field] === true ? "bold" : "normal",
                          }}
                        >
                          True
                        </button>
                        <button
                          onClick={() => setInsertData({ ...insertData, [field]: false })}
                          style={{
                            flex: 1,
                            padding: "10px",
                            borderRadius: "6px",
                            border: insertData[field] === false ? "2px solid #f44336" : "1px solid #555",
                            background: insertData[field] === false ? "rgba(244, 67, 54, 0.3)" : "rgba(0, 0, 0, 0.3)",
                            color: insertData[field] === false ? "#f44336" : "#fff",
                            cursor: "pointer",
                            fontSize: "13px",
                            fontFamily: "'TW Cen MT', sans-serif",
                            fontWeight: insertData[field] === false ? "bold" : "normal",
                          }}
                        >
                          False
                        </button>
                      </div>
                    ) : (
                      <input
                        type={
                          isPassword ? "password" :
                          isEmail ? "email" :
                          isNumber ? "number" :
                          "text"
                        }
                        placeholder={
                          isBoolean ? "Select true or false" :
                          isNumber ? `Enter number` :
                          `Enter ${field}`
                        }
                        value={insertData[field] || ""}
                        onChange={(e) => setInsertData({ ...insertData, [field]: e.target.value })}
                        style={{
                          width: "100%",
                          padding: "10px",
                          borderRadius: "6px",
                          border: "1px solid #555",
                          background: "rgba(0, 0, 0, 0.3)",
                          color: "#fff",
                          fontFamily: "'TW Cen MT', sans-serif",
                          fontSize: "13px",
                          boxSizing: "border-box",
                        }}
                      />
                    )}
                  </div>
                );
              })}
            </div>
            <div style={{ display: "flex", gap: "10px" }}>
              <button
                onClick={handleInsert}
                disabled={dbLoading}
                style={{
                  flex: 1,
                  padding: "12px",
                  borderRadius: "6px",
                  border: "1px solid #4CAF50",
                  background: "rgba(76, 175, 80, 0.2)",
                  color: "#4CAF50",
                  cursor: dbLoading ? "not-allowed" : "pointer",
                  fontSize: "14px",
                  fontFamily: "'TW Cen MT', sans-serif",
                  fontWeight: "bold",
                  opacity: dbLoading ? 0.5 : 1,
                }}
              >
                {dbLoading ? "Inserting..." : "Insert Record"}
              </button>
              <button
                onClick={() => setShowInsertModal(false)}
                disabled={dbLoading}
                style={{
                  flex: 1,
                  padding: "12px",
                  borderRadius: "6px",
                  border: "1px solid #D79A3D",
                  background: "rgba(215, 154, 61, 0.2)",
                  color: "#D79A3D",
                  cursor: dbLoading ? "not-allowed" : "pointer",
                  fontSize: "14px",
                  fontFamily: "'TW Cen MT', sans-serif",
                  opacity: dbLoading ? 0.5 : 1,
                }}
              >
                Cancel
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
