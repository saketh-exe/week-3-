import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import DashboardLayout from "./DashboardLayout";

// API Base URL
const API_BASE_URL = "http://localhost:5000";

function StudentDashboard() {
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Student features state
  const [allCourses, setAllCourses] = useState([]);
  const [loadingCourses, setLoadingCourses] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [enrollmentStatus, setEnrollmentStatus] = useState({});
  const [showAllCourses, setShowAllCourses] = useState(false);

  // Tab navigation state
  const [activeTab, setActiveTab] = useState("overview");

  const navigate = useNavigate();

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const response = await axios.get("http://localhost:3000/api/users/me", {
          withCredentials: true,
        });

        const user = response.data.user;

        // Check if user is a student
        if (user.role !== "student") {
          navigate(`/${user.role}-dashboard`);
          return;
        }

        setUserData(user);
        setLoading(false);
      } catch (err) {
        console.error("Failed to fetch user data:", err);
        setError(err.response?.data?.message || "Authentication failed");
        setLoading(false);
        navigate("/login");
      }
    };

    fetchUserData();
  }, [navigate]);

  if (loading) {
    return (
      <div className="min-h-screen grid place-items-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-300">Loading...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen grid place-items-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <p className="text-red-600 dark:text-red-400">{error}</p>
        </div>
      </div>
    );
  }

  const handleLogout = async () => {
    try {
      await axios.post(
        "http://localhost:3000/api/auth/logout",
        {},
        { withCredentials: true }
      );
      navigate("/login");
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  // Get all available courses
  const fetchAllCourses = async () => {
    setLoadingCourses(true);
    try {
      const response = await axios.get(`${API_BASE_URL}/course`, {
        withCredentials: true,
      });
      console.log("All courses:", response.data);
      setAllCourses(response.data.data);
      setShowAllCourses(true);
    } catch (error) {
      console.error("Failed to fetch courses:", error);
      alert("Failed to load courses. Please try again.");
    } finally {
      setLoadingCourses(false);
    }
  };

  // Check enrollment status for a course
  const checkEnrollment = async (courseId) => {
    try {
      const response = await axios.get(
        `${API_BASE_URL}/course/${courseId}/enrollment-status`,
        { withCredentials: true }
      );
      setEnrollmentStatus((prev) => ({
        ...prev,
        [courseId]: response.data.enrolled || response.data.isEnrolled,
      }));
    } catch (error) {
      console.error("Failed to check enrollment:", error);
    }
  };

  // Enroll in a course
  const handleEnrollCourse = async (courseId) => {
    try {
      await axios.post(
        `${API_BASE_URL}/course/${courseId}/enroll`,
        {},
        { withCredentials: true }
      );
      alert("Successfully enrolled in course!");

      const userResponse = await axios.get(
        "http://localhost:3000/api/users/me",
        { withCredentials: true }
      );
      setUserData(userResponse.data.user);
      await checkEnrollment(courseId);
    } catch (error) {
      console.error("Failed to enroll:", error);
      alert(error.response?.data?.message || "Failed to enroll in course.");
    }
  };

  // Unenroll from a course
  const handleUnenrollCourse = async (courseId) => {
    if (
      !window.confirm("Are you sure you want to unenroll from this course?")
    ) {
      return;
    }

    try {
      await axios.delete(`${API_BASE_URL}/course/${courseId}/unenroll`, {
        withCredentials: true,
      });
      alert("Successfully unenrolled from course!");

      const userResponse = await axios.get(
        "http://localhost:3000/api/users/me",
        { withCredentials: true }
      );
      setUserData(userResponse.data.user);
      await checkEnrollment(courseId);
    } catch (error) {
      console.error("Failed to unenroll:", error);
      alert(error.response?.data?.message || "Failed to unenroll from course.");
    }
  };

  // View course details
  const viewCourseDetails = async (courseId) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/course/${courseId}`, {
        withCredentials: true,
      });
      setSelectedCourse(response.data.course || response.data);
      await checkEnrollment(courseId);
    } catch (error) {
      console.error("Failed to fetch course details:", error);
      alert("Failed to load course details.");
    }
  };

  return (
    <DashboardLayout
      title="Student Dashboard"
      userName={userData?.name}
      userRole={userData?.role}
      onLogout={handleLogout}
      nav={[{ to: "/student-dashboard", label: "Overview", icon: "📊" }]}
    >
      <div className="max-w-7xl mx-auto">
        {/* Welcome Section */}
        <section className="bg-white dark:bg-gray-950 rounded-lg shadow p-6 mb-6">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">
            Welcome, {userData?.name}!
          </h2>
          <p className="text-gray-600 dark:text-gray-300">
            Role:{" "}
            <span className="font-semibold text-indigo-600 dark:text-indigo-400 capitalize">
              {userData?.role}
            </span>
          </p>
        </section>

        {/* Tab Navigation */}
        <section className="bg-white dark:bg-gray-950 rounded-lg shadow mb-6">
          <div className="border-b border-gray-200 dark:border-gray-800">
            <nav
              className="flex -mb-px"
              role="tablist"
              aria-label="Dashboard tabs"
            >
              <button
                onClick={() => setActiveTab("overview")}
                role="tab"
                aria-selected={activeTab === "overview"}
                aria-controls="tab-overview"
                className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === "overview"
                    ? "border-indigo-600 text-indigo-600 dark:text-indigo-400"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-200"
                }`}
              >
                Overview
              </button>

              <button
                onClick={() => setActiveTab("browse-courses")}
                role="tab"
                aria-selected={activeTab === "browse-courses"}
                aria-controls="tab-browse"
                className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === "browse-courses"
                    ? "border-indigo-600 text-indigo-600 dark:text-indigo-400"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-200"
                }`}
              >
                Browse Courses
              </button>

              <button
                onClick={() => setActiveTab("my-courses")}
                role="tab"
                aria-selected={activeTab === "my-courses"}
                aria-controls="tab-my-courses"
                className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === "my-courses"
                    ? "border-indigo-600 text-indigo-600 dark:text-indigo-400"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-200"
                }`}
              >
                My Courses
              </button>
            </nav>
          </div>
        </section>

        {/* Tab Content */}
        {activeTab === "overview" && (
          <section id="tab-overview" role="tabpanel">
            {/* Stats Section */}
            {userData?.stats && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg shadow-lg p-6 text-white">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-blue-100 text-sm font-medium">
                        Total Enrolled Courses
                      </p>
                      <p className="text-4xl font-bold mt-2">
                        {userData.stats.totalEnrolledCourses}
                      </p>
                    </div>
                    <div className="bg-blue-400 bg-opacity-30 rounded-full p-4">
                      <svg
                        className="w-8 h-8"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                        aria-hidden="true"
                      >
                        <path d="M10.394 2.08a1 1 0 00-.788 0l-7 3a1 1 0 000 1.84L5.25 8.051a.999.999 0 01.356-.257l4-1.714a1 1 0 11.788 1.838L7.667 9.088l1.94.831a1 1 0 00.787 0l7-3a1 1 0 000-1.838l-7-3zM3.31 9.397L5 10.12v4.102a8.969 8.969 0 00-1.05-.174 1 1 0 01-.89-.89 11.115 11.115 0 01.25-3.762zM9.3 16.573A9.026 9.026 0 007 14.935v-3.957l1.818.78a3 3 0 002.364 0l5.508-2.361a11.026 11.026 0 01.25 3.762 1 1 0 01-.89.89 8.968 8.968 0 00-5.35 2.524 1 1 0 01-1.4 0zM6 18a1 1 0 001-1v-2.065a8.935 8.935 0 00-2-.712V17a1 1 0 001 1z"></path>
                      </svg>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </section>
        )}

        {/* Browse and Enroll in Courses */}
        {activeTab === "browse-courses" && (
          <section
            className="bg-white dark:bg-gray-950 rounded-lg shadow p-6 mb-6"
            id="tab-browse"
            role="tabpanel"
          >
            <div className="flex justify-between items-center mb-4 border-b border-gray-200 dark:border-gray-800 pb-2">
              <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100">
                Browse Available Courses
              </h3>
              <button
                onClick={fetchAllCourses}
                disabled={loadingCourses}
                className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors font-medium"
              >
                {loadingCourses
                  ? "Loading..."
                  : showAllCourses
                  ? "Refresh Courses"
                  : "View All Courses"}
              </button>
            </div>

            {showAllCourses && (
              <div className="space-y-3 mt-4">
                {allCourses.length === 0 ? (
                  <p className="text-gray-500 dark:text-gray-400 italic text-center py-4">
                    No courses available
                  </p>
                ) : (
                  allCourses.map((course) => (
                    <article
                      key={course._id || course.id}
                      className="p-4 bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-950/30 dark:to-pink-950/30 rounded-lg border border-purple-100 dark:border-purple-900/50"
                    >
                      <div className="flex justify-between items-start gap-4">
                        <div className="flex-1">
                          <h4 className="font-semibold text-gray-900 dark:text-gray-100 mb-1">
                            {course.title}
                          </h4>
                          <p className="text-sm text-gray-600 dark:text-gray-300 mb-2">
                            {course.description}
                          </p>
                          {course.Instructor_id &&
                            typeof course.Instructor_id === "object" && (
                              <p className="text-xs text-gray-500 dark:text-gray-400">
                                Instructor: {course.Instructor_id.name}
                              </p>
                            )}
                        </div>
                        <div className="flex gap-2 flex-shrink-0">
                          <button
                            onClick={() =>
                              viewCourseDetails(course._id || course.id)
                            }
                            className="bg-blue-500 text-white px-3 py-1 rounded-lg hover:bg-blue-600 transition text-sm"
                          >
                            View Details
                          </button>
                          {enrollmentStatus[course._id || course.id] ? (
                            <button
                              onClick={() =>
                                handleUnenrollCourse(course._id || course.id)
                              }
                              className="bg-red-500 text-white px-3 py-1 rounded-lg hover:bg-red-600 transition text-sm"
                            >
                              Unenroll
                            </button>
                          ) : (
                            <button
                              onClick={() =>
                                handleEnrollCourse(course._id || course.id)
                              }
                              className="bg-green-500 text-white px-3 py-1 rounded-lg hover:bg-green-600 transition text-sm"
                            >
                              Enroll
                            </button>
                          )}
                        </div>
                      </div>
                    </article>
                  ))
                )}
              </div>
            )}
          </section>
        )}

        {/* Course Details Modal */}
        {selectedCourse && (
          <div
            className="fixed inset-0 bg-black/50 dark:bg-black/70 flex items-center justify-center z-50 p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="course-modal-title"
          >
            <div className="bg-white dark:bg-gray-950 rounded-lg shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <h3
                    id="course-modal-title"
                    className="text-2xl font-bold text-gray-900 dark:text-gray-100"
                  >
                    {selectedCourse.title}
                  </h3>
                  <button
                    onClick={() => setSelectedCourse(null)}
                    aria-label="Close modal"
                    className="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 text-2xl leading-none"
                  >
                    &times;
                  </button>
                </div>

                <div className="space-y-4">
                  <div>
                    <p className="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-1">
                      Description
                    </p>
                    <p className="text-gray-700 dark:text-gray-300">
                      {selectedCourse.description}
                    </p>
                  </div>

                  {selectedCourse.Instructor_id && (
                    <div>
                      <p className="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-1">
                        Instructor
                      </p>
                      <p className="text-gray-700 dark:text-gray-300">
                        {typeof selectedCourse.Instructor_id === "object"
                          ? selectedCourse.Instructor_id.name
                          : selectedCourse.Instructor_id}
                      </p>
                      {selectedCourse.Instructor_id.email && (
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          {selectedCourse.Instructor_id.email}
                        </p>
                      )}
                    </div>
                  )}

                  <div className="pt-4 border-t border-gray-200 dark:border-gray-800">
                    {enrollmentStatus[
                      selectedCourse._id || selectedCourse.id
                    ] ? (
                      <div className="space-y-3">
                        <div className="bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-900/50 rounded-lg p-3">
                          <p className="text-green-800 dark:text-green-300 font-semibold">
                            ✓ You are enrolled in this course
                          </p>
                        </div>
                        <button
                          onClick={() => {
                            handleUnenrollCourse(
                              selectedCourse._id || selectedCourse.id
                            );
                            setSelectedCourse(null);
                          }}
                          className="w-full bg-red-500 text-white py-2 px-4 rounded-lg hover:bg-red-600 transition"
                        >
                          Unenroll from Course
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => {
                          handleEnrollCourse(
                            selectedCourse._id || selectedCourse.id
                          );
                          setSelectedCourse(null);
                        }}
                        className="w-full bg-green-500 text-white py-2 px-4 rounded-lg hover:bg-green-600 transition"
                      >
                        Enroll in Course
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* My Courses Tab */}
        {activeTab === "my-courses" && (
          <div className="bg-white dark:bg-gray-950 rounded-lg shadow p-6">
            <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-4 border-b border-gray-200 dark:border-gray-800 pb-2">
              My Enrolled Courses
            </h3>
            {userData?.enrolledCourses &&
            userData.enrolledCourses.length > 0 ? (
              <div className="space-y-3">
                {userData.enrolledCourses.map((course, index) => (
                  <div
                    key={index}
                    className="p-4 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/30 dark:to-indigo-950/30 rounded-lg border border-blue-100 dark:border-blue-900/50"
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <h4 className="font-semibold text-gray-900 dark:text-gray-100 mb-1">
                          {course.title}
                        </h4>
                        <p className="text-sm text-gray-600 dark:text-gray-300 mb-2">
                          {course.description}
                        </p>
                        {course.Instructor_id &&
                          typeof course.Instructor_id === "object" && (
                            <div className="flex items-center text-xs text-gray-500 dark:text-gray-400">
                              <svg
                                className="w-4 h-4 mr-1"
                                fill="currentColor"
                                viewBox="0 0 20 20"
                              >
                                <path
                                  fillRule="evenodd"
                                  d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z"
                                  clipRule="evenodd"
                                ></path>
                              </svg>
                              <span>
                                Instructor: {course.Instructor_id.name}
                              </span>
                            </div>
                          )}
                      </div>
                      <button
                        onClick={() =>
                          handleUnenrollCourse(course._id || course.id)
                        }
                        className="ml-3 bg-red-500 text-white px-3 py-1 rounded-lg hover:bg-red-600 transition text-sm"
                        title="Unenroll from course"
                      >
                        Unenroll
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 dark:text-gray-400 italic">
                No enrolled courses yet
              </p>
            )}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

export default StudentDashboard;
