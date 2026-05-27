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

import StudentDashboard from "./StudentDashboard";
import FacultyDashboard from "./FacultyDashboard";
import AdminDashboard from "./AdminDashboard";
// This is a simple reusable component!
// You can copy this file whenever you need a new component.
export default function Dashboard() {
  const [hoveredId, setHoveredId] = useState(null);
  const navigate = useNavigate();

  const userType = localStorage.getItem("userType");
  const apiCall = useApiCall();
  const [user, setUser] = useState(null);
  const [evaluations, setEvaluations] = useState(null);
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

        if (!data) {
          return navigate("/");
        }


        // class StudentProfile(SQLModel):
        //   id: int
        //   student_id: str
        //   email: str
        //   name: str
        //   year: int   
        //   program: str
        //   block_sec_code: str
        //   total_evaluations: int
        //   done: int
        //   pending: int
        // class FacultyProfile(SQLModel):
        //   id: int
        //   faculty_id: str
        //   email: str
        //   name: str
        //   department: str
        //   avg_score: Optional[float] = None
        //   total_evaluations: int
        if (userType === "student") {
          localStorage.setItem("userID", data.id);
          localStorage.setItem("userType", userType);
          localStorage.setItem("userTypeID", data.student_id || data.faculty_id);
          localStorage.setItem("userName", data.name);
          localStorage.setItem("userEmail", data.email);
          localStorage.setItem("userProgram", data.program);
          localStorage.setItem("userBlockSection", data.block_sec_code);
          localStorage.setItem("userYear", data.year);
          localStorage.setItem("userTotalEvaluations", data.total_evaluations);
          localStorage.setItem("userDoneEvaluations", data.done);
          localStorage.setItem("userPendingEvaluations", data.pending);
        } else if (userType === "faculty") {
          localStorage.setItem("userID", data.id);
          localStorage.setItem("userType", userType);
          localStorage.setItem("userTypeID", data.faculty_id);
          localStorage.setItem("userName", data.name);
          localStorage.setItem("userEmail", data.email);
          localStorage.setItem("userDepartment", data.department);
          localStorage.setItem("userAvgScore", data.avg_score);
          localStorage.setItem("userAvgRating", data.avg_rating);
          localStorage.setItem("userTotalEvaluations", data.total_evaluations);
        } else if (userType === "admin") {
          localStorage.setItem("userID", data.id);
          localStorage.setItem("userType", userType);
          localStorage.setItem("userName", data.name);
          localStorage.setItem("userEmail", data.email);
        }

        console.log("User data:", data);

        const evaluations = await apiCall(
          `https://ufesapi.devthos.xyz/api/${userType}/${user_id}/evaluations`,
        );
        setEvaluations(evaluations);
        // console.log(evaluations);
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
  
  const renderDashboard = () => {
    if (userType === "student") {
      return (<StudentDashboard/>)
    }
    else if (userType === "faculty") {
      return (<FacultyDashboard/>)
    } else if (userType === "admin") {
      return (<AdminDashboard/>)
    }
  };
  return (
    <div>
      {renderDashboard()}
    </div>
  );
}
