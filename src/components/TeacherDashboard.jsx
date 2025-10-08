import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import DashboardLayout from "./DashboardLayout";

const API_BASE_URL = "http://localhost:5000";

function TeacherDashboard() {
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [courseForm, setCourseForm] = useState({
    title: "",
    description: "",
  });
  const [creatingCourse, setCreatingCourse] = useState(false);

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

        // Check if user is a teacher
        if (user.role !== "teacher") {
          navigate(`/${user.role}-dashboard`);
          return;
        }
        console.log("Fetched user data:", user);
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

  const handleCourseFormChange = (e) => {
    setCourseForm({
      ...courseForm,
      [e.target.name]: e.target.value,
    });
  };

  const handleCreateCourse = async (e) => {
    e.preventDefault();
    setCreatingCourse(true);

    try {
      const response = await axios.post(
        `${API_BASE_URL}/course`,
        {
          title: courseForm.title,
          description: courseForm.description,
          Instructor_id: userData?.id || userData?._id,
        },
        { withCredentials: true }
      );

      console.log("Course created:", response.data);
      setCourseForm({ title: "", description: "" });
      alert("Course created successfully!");

      const userResponse = await axios.get(
        "http://localhost:3000/api/users/me",
        {
          withCredentials: true,
        }
      );
      setUserData(userResponse.data.user);
    } catch (error) {
      console.error("Failed to create course:", error);
      alert(
        error.response?.data?.message ||
          "Failed to create course. Please try again."
      );
    } finally {
      setCreatingCourse(false);
    }
  };

  return (
    <DashboardLayout
      title="Teacher Dashboard"
      userName={userData?.name}
      userRole={userData?.role}
      onLogout={handleLogout}
      nav={[{ to: "/teacher-dashboard", label: "Overview", icon: "📚" }]}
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
                onClick={() => setActiveTab("create-course")}
                role="tab"
                aria-selected={activeTab === "create-course"}
                aria-controls="tab-create-course"
                className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === "create-course"
                    ? "border-indigo-600 text-indigo-600 dark:text-indigo-400"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-200"
                }`}
              >
                Create Course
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
                <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-lg shadow-lg p-6 text-white">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-green-100 text-sm font-medium">
                        Total Created Courses
                      </p>
                      <p className="text-4xl font-bold mt-2">
                        {userData.stats.totalCreatedCourses}
                      </p>
                    </div>
                    <div className="bg-green-400 bg-opacity-30 rounded-full p-4">
                      <svg
                        className="w-8 h-8"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z"
                          clipRule="evenodd"
                        ></path>
                      </svg>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </section>
        )}

        {/* Create Course Tab */}
        {activeTab === "create-course" && (
          <section
            id="tab-create-course"
            role="tabpanel"
            aria-labelledby="tab-create-course"
            className="bg-white dark:bg-gray-950 rounded-lg shadow p-6 mb-6"
          >
            <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-4 border-b border-gray-200 dark:border-gray-800 pb-2">
              Create New Course
            </h3>
            <form onSubmit={handleCreateCourse} className="space-y-4">
              <div>
                <label
                  htmlFor="title"
                  className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                >
                  Course Title
                </label>
                <input
                  type="text"
                  id="title"
                  name="title"
                  value={courseForm.title}
                  onChange={handleCourseFormChange}
                  required
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition"
                  placeholder="Enter course title"
                />
              </div>

              <div>
                <label
                  htmlFor="description"
                  className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                >
                  Course Description
                </label>
                <textarea
                  id="description"
                  name="description"
                  value={courseForm.description}
                  onChange={handleCourseFormChange}
                  required
                  rows="4"
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition resize-none"
                  placeholder="Enter course description"
                />
              </div>

              <div className="bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900/50 rounded-lg p-3">
                <p className="text-sm text-blue-800 dark:text-blue-300">
                  <span className="font-semibold">Instructor:</span>{" "}
                  {userData?.name} (You)
                </p>
                <p className="text-xs text-blue-600 dark:text-blue-400 mt-1">
                  The course will be created with you as the instructor
                </p>
              </div>

              <button
                type="submit"
                disabled={creatingCourse}
                className="w-full bg-indigo-600 text-white py-2 px-4 rounded-lg hover:bg-indigo-700 transition duration-200 font-medium disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                {creatingCourse ? "Creating Course..." : "Create Course"}
              </button>
            </form>
          </section>
        )}

        {/* My Courses Tab */}
        {activeTab === "my-courses" && (
          <section
            id="tab-my-courses"
            role="tabpanel"
            aria-labelledby="tab-my-courses"
            className="bg-white dark:bg-gray-950 rounded-lg shadow p-6"
          >
            <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-4 border-b border-gray-200 dark:border-gray-800 pb-2">
              My Created Courses
            </h3>
            {userData?.createdCourses && userData.createdCourses.length > 0 ? (
              <div className="space-y-3">
                {userData.createdCourses.map((course, index) => {
                  console.log("Course:", course);
                  return (
                    <article
                      key={index}
                      className="p-4 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-950/30 dark:to-emerald-950/30 rounded-lg border border-green-100 dark:border-green-900/50"
                    >
                      <div>
                        <h4 className="font-semibold text-gray-900 dark:text-gray-100 mb-1">
                          {course.title}
                        </h4>
                        <p className="text-sm text-gray-600 dark:text-gray-300">
                          {course.description}
                        </p>
                      </div>
                      <h3 className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                        Registrations : {course.numberOfRegistrations || 0}
                      </h3>
                    </article>
                  );
                })}
              </div>
            ) : (
              <p className="text-gray-500 dark:text-gray-400 italic">
                No created courses yet
              </p>
            )}
          </section>
        )}
      </div>
    </DashboardLayout>
  );
}

export default TeacherDashboard;
