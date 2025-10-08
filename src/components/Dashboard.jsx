import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

// API Base URL - Edit this to match your backend
const API_BASE_URL = "http://localhost:5000";

function Dashboard() {
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [courseForm, setCourseForm] = useState({
    title: "",
    description: "",
  });
  const [creatingCourse, setCreatingCourse] = useState(false);

  // Student features state
  const [allCourses, setAllCourses] = useState([]);
  const [loadingCourses, setLoadingCourses] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [enrollmentStatus, setEnrollmentStatus] = useState({});
  const [showAllCourses, setShowAllCourses] = useState(false);

  // Tab navigation state
  const [activeTab, setActiveTab] = useState("overview");

  // Admin features state
  const [allUsers, setAllUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [selectMode, setSelectMode] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const response = await axios.get("http://localhost:3000/api/users/me", {
          withCredentials: true, // Important: sends cookies with request
        });

        setUserData(response.data.user);
        setLoading(false);

        // Set default tab based on user role
        if (response.data.user.role === "admin") {
          setActiveTab("manage-users");
        }
      } catch (err) {
        console.error("Failed to fetch user data:", err);
        setError(err.response?.data?.message || "Authentication failed");
        setLoading(false);
        // Redirect to login if authentication fails
        navigate("/login");
      }
    };

    fetchUserData();
  }, [navigate]);

  // Fetch users when admin tab is active
  useEffect(() => {
    if (
      activeTab === "manage-users" &&
      userData?.role === "admin" &&
      allUsers.length === 0
    ) {
      fetchAllUsers();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, userData]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <p className="text-red-600">{error}</p>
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
          Instructor_id: userData?.id || userData?._id, // Set to self by default
        },
        { withCredentials: true }
      );

      console.log("Course created:", response.data);

      // Reset form
      setCourseForm({ title: "", description: "" });

      alert("Course created successfully!");

      // Optionally refetch user data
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

  // Student Features: Get all available courses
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

      // Refresh user data and enrollment status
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

      // Refresh user data and enrollment status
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

  // Admin Features: Fetch all users
  const fetchAllUsers = async () => {
    setLoadingUsers(true);
    try {
      const response = await axios.get("http://localhost:3000/api/users", {
        withCredentials: true,
      });
      console.log("All users:", response.data);
      setAllUsers(response.data.users || response.data);
    } catch (error) {
      console.error("Failed to fetch users:", error);
      alert(
        error.response?.data?.message ||
          "Failed to load users. You may not have admin permissions."
      );
    } finally {
      setLoadingUsers(false);
    }
  };

  // Admin: Delete single user
  const handleDeleteUser = async (userId, userName) => {
    if (
      !window.confirm(
        `Are you sure you want to delete user "${userName}"? This action cannot be undone.`
      )
    ) {
      return;
    }

    try {
      const response = await axios.delete(
        `http://localhost:3000/api/users/${userId}`,
        {
          withCredentials: true,
        }
      );
      alert(response.data.message || "User deleted successfully!");
      // Refresh user list
      await fetchAllUsers();
    } catch (error) {
      console.error("Failed to delete user:", error);
      alert(error.response?.data?.message || "Failed to delete user.");
    }
  };

  // Admin: Bulk delete users
  const handleBulkDelete = async () => {
    if (selectedUsers.length === 0) {
      alert("Please select at least one user to delete.");
      return;
    }

    if (
      !window.confirm(
        `Are you sure you want to delete ${selectedUsers.length} user(s)? This action cannot be undone.`
      )
    ) {
      return;
    }

    try {
      const response = await axios.post(
        "http://localhost:3000/api/users/bulk-delete",
        { userIds: selectedUsers },
        { withCredentials: true }
      );
      alert(
        response.data.message ||
          `Successfully deleted ${selectedUsers.length} user(s)!`
      );
      setSelectedUsers([]);
      setSelectMode(false);
      // Refresh user list
      await fetchAllUsers();
    } catch (error) {
      console.error("Failed to bulk delete users:", error);
      alert(error.response?.data?.message || "Failed to delete users.");
    }
  };

  // Toggle user selection
  const toggleUserSelection = (userId) => {
    setSelectedUsers((prev) => {
      if (prev.includes(userId)) {
        return prev.filter((id) => id !== userId);
      } else {
        return [...prev, userId];
      }
    });
  };

  // Select all users
  const selectAllUsers = () => {
    const allUserIds = allUsers
      .filter((user) => user.role !== "admin" && user._id !== userData?._id) // Can't select admins or self
      .map((user) => user._id || user.id);
    setSelectedUsers(allUserIds);
  };

  // Deselect all users
  const deselectAllUsers = () => {
    setSelectedUsers([]);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <nav className="bg-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1>
            <button
              onClick={handleLogout}
              className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition duration-200"
            >
              Logout
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <h2 className="text-3xl font-bold text-gray-800 mb-2">
            Welcome, {userData?.name}!
          </h2>
          <p className="text-gray-600">
            Role:{" "}
            <span className="font-semibold text-indigo-600 capitalize">
              {userData?.role}
            </span>
          </p>
        </div>

        {/* Tab Navigation */}
        <div className="bg-white rounded-lg shadow-lg mb-6">
          <div className="border-b border-gray-200">
            <nav className="flex -mb-px">
              <button
                onClick={() => setActiveTab("overview")}
                className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === "overview"
                    ? "border-indigo-600 text-indigo-600"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                }`}
              >
                Overview
              </button>

              {userData?.role === "teacher" && (
                <button
                  onClick={() => setActiveTab("create-course")}
                  className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${
                    activeTab === "create-course"
                      ? "border-indigo-600 text-indigo-600"
                      : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                  }`}
                >
                  Create Course
                </button>
              )}

              {userData?.role === "student" && (
                <button
                  onClick={() => setActiveTab("browse-courses")}
                  className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${
                    activeTab === "browse-courses"
                      ? "border-indigo-600 text-indigo-600"
                      : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                  }`}
                >
                  Browse Courses
                </button>
              )}

              <button
                onClick={() => setActiveTab("my-courses")}
                className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === "my-courses"
                    ? "border-indigo-600 text-indigo-600"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                }`}
              >
                My Courses
              </button>

              {userData?.role === "admin" && (
                <button
                  onClick={() => {
                    setActiveTab("manage-users");
                    if (allUsers.length === 0) fetchAllUsers();
                  }}
                  className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${
                    activeTab === "manage-users"
                      ? "border-indigo-600 text-indigo-600"
                      : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                  }`}
                >
                  Manage Users
                </button>
              )}
            </nav>
          </div>
        </div>

        {/* Tab Content */}
        {activeTab === "overview" && (
          <div>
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
                      >
                        <path d="M10.394 2.08a1 1 0 00-.788 0l-7 3a1 1 0 000 1.84L5.25 8.051a.999.999 0 01.356-.257l4-1.714a1 1 0 11.788 1.838L7.667 9.088l1.94.831a1 1 0 00.787 0l7-3a1 1 0 000-1.838l-7-3zM3.31 9.397L5 10.12v4.102a8.969 8.969 0 00-1.05-.174 1 1 0 01-.89-.89 11.115 11.115 0 01.25-3.762zM9.3 16.573A9.026 9.026 0 007 14.935v-3.957l1.818.78a3 3 0 002.364 0l5.508-2.361a11.026 11.026 0 01.25 3.762 1 1 0 01-.89.89 8.968 8.968 0 00-5.35 2.524 1 1 0 01-1.4 0zM6 18a1 1 0 001-1v-2.065a8.935 8.935 0 00-2-.712V17a1 1 0 001 1z"></path>
                      </svg>
                    </div>
                  </div>
                </div>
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
          </div>
        )}

        {/* Teacher Tab: Create Course */}
        {activeTab === "create-course" && userData?.role === "teacher" && (
          <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
            <h3 className="text-xl font-bold text-gray-800 mb-4 border-b pb-2">
              Create New Course
            </h3>
            <form onSubmit={handleCreateCourse} className="space-y-4">
              <div>
                <label
                  htmlFor="title"
                  className="block text-sm font-medium text-gray-700 mb-1"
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
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition"
                  placeholder="Enter course title"
                />
              </div>

              <div>
                <label
                  htmlFor="description"
                  className="block text-sm font-medium text-gray-700 mb-1"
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
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition resize-none"
                  placeholder="Enter course description"
                />
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                <p className="text-sm text-blue-800">
                  <span className="font-semibold">Instructor:</span>{" "}
                  {userData?.name} (You)
                </p>
                <p className="text-xs text-blue-600 mt-1">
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
          </div>
        )}

        {/* Student Tab: Browse and Enroll in Courses */}
        {activeTab === "browse-courses" && userData?.role === "student" && (
          <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
            <div className="flex justify-between items-center mb-4 border-b pb-2">
              <h3 className="text-xl font-bold text-gray-800">
                Browse Available Courses
              </h3>
              <button
                onClick={fetchAllCourses}
                disabled={loadingCourses}
                className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition duration-200 font-medium disabled:bg-gray-400"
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
                  <p className="text-gray-500 italic text-center py-4">
                    No courses available
                  </p>
                ) : (
                  allCourses.map((course) => (
                    <div
                      key={course._id || course.id}
                      className="p-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg border border-purple-100"
                    >
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <h4 className="font-semibold text-gray-800 mb-1">
                            {course.title}
                          </h4>
                          <p className="text-sm text-gray-600 mb-2">
                            {course.description}
                          </p>
                          {course.Instructor_id &&
                            typeof course.Instructor_id === "object" && (
                              <p className="text-xs text-gray-500">
                                Instructor: {course.Instructor_id.name}
                              </p>
                            )}
                        </div>
                        <div className="flex gap-2 ml-4">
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
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        )}

        {/* Course Details Modal */}
        {selectedCourse && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-2xl font-bold text-gray-800">
                    {selectedCourse.title}
                  </h3>
                  <button
                    onClick={() => setSelectedCourse(null)}
                    className="text-gray-500 hover:text-gray-700 text-2xl"
                  >
                    &times;
                  </button>
                </div>

                <div className="space-y-4">
                  <div>
                    <p className="text-sm font-semibold text-gray-500 mb-1">
                      Description
                    </p>
                    <p className="text-gray-700">
                      {selectedCourse.description}
                    </p>
                  </div>

                  {selectedCourse.Instructor_id && (
                    <div>
                      <p className="text-sm font-semibold text-gray-500 mb-1">
                        Instructor
                      </p>
                      <p className="text-gray-700">
                        {typeof selectedCourse.Instructor_id === "object"
                          ? selectedCourse.Instructor_id.name
                          : selectedCourse.Instructor_id}
                      </p>
                      {selectedCourse.Instructor_id.email && (
                        <p className="text-sm text-gray-500">
                          {selectedCourse.Instructor_id.email}
                        </p>
                      )}
                    </div>
                  )}

                  <div className="pt-4 border-t">
                    {enrollmentStatus[
                      selectedCourse._id || selectedCourse.id
                    ] ? (
                      <div className="space-y-3">
                        <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                          <p className="text-green-800 font-semibold">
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

        {/* Admin Tab: Manage Users */}
        {activeTab === "manage-users" && userData?.role === "admin" && (
          <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
            <div className="flex justify-between items-center mb-4 border-b pb-2">
              <h3 className="text-xl font-bold text-gray-800">
                User Management
              </h3>
              <div className="flex gap-2">
                <button
                  onClick={fetchAllUsers}
                  disabled={loadingUsers}
                  className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition duration-200 font-medium disabled:bg-gray-400"
                >
                  {loadingUsers ? "Loading..." : "Refresh Users"}
                </button>
                <button
                  onClick={() => {
                    setSelectMode(!selectMode);
                    if (selectMode) {
                      setSelectedUsers([]);
                    }
                  }}
                  className={`px-4 py-2 rounded-lg transition duration-200 font-medium ${
                    selectMode
                      ? "bg-gray-500 text-white hover:bg-gray-600"
                      : "bg-purple-600 text-white hover:bg-purple-700"
                  }`}
                >
                  {selectMode ? "Cancel Selection" : "Select Multiple"}
                </button>
                {selectMode && (
                  <>
                    <button
                      onClick={selectAllUsers}
                      className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition duration-200 font-medium"
                    >
                      Select All
                    </button>
                    <button
                      onClick={deselectAllUsers}
                      className="bg-gray-400 text-white px-4 py-2 rounded-lg hover:bg-gray-500 transition duration-200 font-medium"
                    >
                      Deselect All
                    </button>
                    <button
                      onClick={handleBulkDelete}
                      disabled={selectedUsers.length === 0}
                      className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition duration-200 font-medium disabled:bg-gray-400 disabled:cursor-not-allowed"
                    >
                      Delete Selected ({selectedUsers.length})
                    </button>
                  </>
                )}
              </div>
            </div>

            {selectMode && selectedUsers.length > 0 && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-4">
                <p className="text-yellow-800 text-sm">
                  <span className="font-semibold">{selectedUsers.length}</span>{" "}
                  user(s) selected for deletion
                </p>
              </div>
            )}

            <div className="space-y-3 mt-4">
              {loadingUsers ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mx-auto"></div>
                  <p className="mt-2 text-gray-600">Loading users...</p>
                </div>
              ) : allUsers.length === 0 ? (
                <p className="text-gray-500 italic text-center py-4">
                  No users found
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        {selectMode && (
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Select
                          </th>
                        )}
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Name
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Email
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Role
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {allUsers.map((user) => {
                        const userId = user._id || user.id;
                        const isCurrentUser =
                          userId === userData?._id || userId === userData?.id;
                        const isAdmin = user.role === "admin";
                        const canSelect = !isAdmin && !isCurrentUser;
                        const isSelected = selectedUsers.includes(userId);

                        return (
                          <tr
                            key={userId}
                            className={`${
                              isSelected ? "bg-red-50" : "hover:bg-gray-50"
                            } transition-colors`}
                          >
                            {selectMode && (
                              <td className="px-6 py-4 whitespace-nowrap">
                                {canSelect ? (
                                  <input
                                    type="checkbox"
                                    checked={isSelected}
                                    onChange={() => toggleUserSelection(userId)}
                                    className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded cursor-pointer"
                                  />
                                ) : (
                                  <span className="text-gray-400 text-xs">
                                    {isCurrentUser ? "(You)" : "(Admin)"}
                                  </span>
                                )}
                              </td>
                            )}
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm font-medium text-gray-900">
                                {user.name}
                                {isCurrentUser && (
                                  <span className="ml-2 text-xs text-blue-600 font-semibold">
                                    (You)
                                  </span>
                                )}
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm text-gray-500">
                                {user.email}
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span
                                className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                  user.role === "admin"
                                    ? "bg-purple-100 text-purple-800"
                                    : user.role === "teacher"
                                    ? "bg-green-100 text-green-800"
                                    : "bg-blue-100 text-blue-800"
                                }`}
                              >
                                {user.role}
                              </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                              {!isCurrentUser && !isAdmin ? (
                                <button
                                  onClick={() =>
                                    handleDeleteUser(userId, user.name)
                                  }
                                  className="text-red-600 hover:text-red-900 transition"
                                >
                                  Delete
                                </button>
                              ) : (
                                <span className="text-gray-400">
                                  {isCurrentUser
                                    ? "Cannot delete self"
                                    : "Protected"}
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* My Courses Tab */}
        {activeTab === "my-courses" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Enrolled Courses Card */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h3 className="text-xl font-bold text-gray-800 mb-4 border-b pb-2">
                Enrolled Courses
              </h3>
              {userData?.enrolledCourses &&
              userData.enrolledCourses.length > 0 ? (
                <div className="space-y-3">
                  {userData.enrolledCourses.map((course, index) => (
                    <div
                      key={index}
                      className="p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-100"
                    >
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <h4 className="font-semibold text-gray-800 mb-1">
                            {course.title}
                          </h4>
                          <p className="text-sm text-gray-600 mb-2">
                            {course.description}
                          </p>
                          {course.Instructor_id &&
                            typeof course.Instructor_id === "object" && (
                              <div className="flex items-center text-xs text-gray-500">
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
                        {userData?.role === "student" && (
                          <button
                            onClick={() =>
                              handleUnenrollCourse(course._id || course.id)
                            }
                            className="ml-3 bg-red-500 text-white px-3 py-1 rounded-lg hover:bg-red-600 transition text-sm"
                            title="Unenroll from course"
                          >
                            Unenroll
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 italic">No enrolled courses yet</p>
              )}
            </div>

            {/* Created Courses Card */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h3 className="text-xl font-bold text-gray-800 mb-4 border-b pb-2">
                Created Courses
              </h3>
              {userData?.createdCourses &&
              userData.createdCourses.length > 0 ? (
                <div className="space-y-3">
                  {userData.createdCourses.map((course, index) => (
                    <div
                      key={index}
                      className="p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg border border-green-100"
                    >
                      <h4 className="font-semibold text-gray-800 mb-1">
                        {course.title}
                      </h4>
                      <p className="text-sm text-gray-600">
                        {course.description}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 italic">No created courses yet</p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Dashboard;
