import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import DashboardLayout from "./DashboardLayout";
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell,
} from "recharts";

function UserStats() {
  const [userData, setUserData] = useState(null);
  const [analyticsData, setAnalyticsData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { userId } = useParams();
  const navigate = useNavigate();

  // Color palette for charts
  const COLORS = [
    "#3b82f6",
    "#10b981",
    "#f59e0b",
    "#ef4444",
    "#8b5cf6",
    "#ec4899",
    "#06b6d4",
    "#84cc16",
  ];

  useEffect(() => {
    const fetchData = async () => {
      try {
        // First, verify the current user is an admin
        const authResponse = await axios.get(
          "http://localhost:3000/api/users/me",
          {
            withCredentials: true,
          }
        );

        const currentUser = authResponse.data.user;

        // Check if user is an admin
        if (currentUser.role !== "admin") {
          navigate(`/${currentUser.role}-dashboard`);
          return;
        }

        // Fetch the specific user's data
        const userResponse = await axios.get(
          `http://localhost:3000/api/users/${userId}`,
          {
            withCredentials: true,
          }
        );

        setUserData(userResponse.data.user);

        // Fetch analytics data
        try {
          const analyticsResponse = await axios.get(
            `http://localhost:3000/api/users/analytics/${userId}`,
            {
              withCredentials: true,
            }
          );

          if (analyticsResponse.data.success) {
            setAnalyticsData(analyticsResponse.data.analytics);
          }
        } catch (analyticsErr) {
          console.error("Failed to fetch analytics:", analyticsErr);
          // Don't set error state, just log it - user data is still useful
        }

        setLoading(false);
      } catch (err) {
        console.error("Failed to fetch user data:", err);
        setError(err.response?.data?.message || "Failed to load user data");
        setLoading(false);
      }
    };

    fetchData();
  }, [userId, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 dark:border-indigo-400 mx-auto"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-300">
            Loading user statistics...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <p className="text-red-600 dark:text-red-400 mb-4">{error}</p>
          <button
            onClick={() => navigate("/admin-dashboard")}
            className="bg-indigo-600 dark:bg-indigo-500 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 dark:hover:bg-indigo-600 transition duration-200"
          >
            Back to Admin Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <DashboardLayout
      title="User Statistics"
      userData={userData}
      showBackButton
      onBackClick={() => navigate("/admin-dashboard")}
    >
      {/* User Profile Section */}
      <section className="bg-white dark:bg-gray-950 rounded-lg shadow-lg p-6 mb-6">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 bg-indigo-100 dark:bg-indigo-900/30 rounded-full flex items-center justify-center">
              {userData?.profile?.avatar ? (
                <img
                  src={userData.profile.avatar}
                  alt={userData.name}
                  className="w-20 h-20 rounded-full object-cover"
                />
              ) : (
                <span className="text-3xl font-bold text-indigo-600 dark:text-indigo-400">
                  {userData?.name?.charAt(0).toUpperCase()}
                </span>
              )}
            </div>
            <div>
              <h2 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
                {userData?.name}
              </h2>
              <p className="text-gray-600 dark:text-gray-300">
                {userData?.email}
              </p>
              <span
                className={`mt-2 inline-block px-3 py-1 text-sm font-semibold rounded-full ${
                  userData?.role === "admin"
                    ? "bg-purple-100 dark:bg-purple-900/30 text-purple-800 dark:text-purple-300"
                    : userData?.role === "teacher"
                    ? "bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300"
                    : "bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300"
                }`}
              >
                {userData?.role}
              </span>
            </div>
          </div>
          <div className="text-right text-sm text-gray-500">
            <p>
              Member since: {new Date(userData?.createdAt).toLocaleDateString()}
            </p>
            <p>
              Last updated: {new Date(userData?.updatedAt).toLocaleDateString()}
            </p>
          </div>
        </div>

        {userData?.profile?.bio && (
          <div className="mt-4 pt-4 border-t">
            <h3 className="font-semibold text-gray-700 mb-2">Bio</h3>
            <p className="text-gray-600">{userData.profile.bio}</p>
          </div>
        )}

        {userData?.profile?.skills && userData.profile.skills.length > 0 && (
          <div className="mt-4 pt-4 border-t">
            <h3 className="font-semibold text-gray-700 mb-2">Skills</h3>
            <div className="flex flex-wrap gap-2">
              {userData.profile.skills.map((skill, index) => (
                <span
                  key={index}
                  className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-sm"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>
        )}

        {userData?.profile?.socialLinks &&
          userData.profile.socialLinks.length > 0 && (
            <div className="mt-4 pt-4 border-t">
              <h3 className="font-semibold text-gray-700 mb-2">Social Links</h3>
              <div className="flex flex-wrap gap-2">
                {userData.profile.socialLinks.map((link, index) => (
                  <a
                    key={index}
                    href={link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 text-sm underline"
                  >
                    {link}
                  </a>
                ))}
              </div>
            </div>
          )}
      </section>

      {/* Statistics Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <section className="bg-white dark:bg-gray-950 rounded-lg shadow-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 dark:text-gray-300 text-sm font-medium">
                Enrolled Courses
              </p>
              <p className="text-4xl font-bold text-indigo-600 dark:text-indigo-400 mt-2">
                {userData?.stats?.totalEnrolledCourses || 0}
              </p>
            </div>
            <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center">
              <svg
                className="w-8 h-8 text-indigo-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                />
              </svg>
            </div>
          </div>
        </section>

        <section className="bg-white dark:bg-gray-950 rounded-lg shadow-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 dark:text-gray-300 text-sm font-medium">
                Created Courses
              </p>
              <p className="text-4xl font-bold text-green-600 dark:text-green-400 mt-2">
                {userData?.stats?.totalCreatedCourses || 0}
              </p>
            </div>
            <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center">
              <svg
                className="w-8 h-8 text-green-600 dark:text-green-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
            </div>
          </div>
        </section>
      </div>

      {/* Analytics Section */}
      {analyticsData && (
        <>
          {/* Account Information */}
          <section className="bg-white dark:bg-gray-950 rounded-lg shadow-lg p-8 mb-6 border-t-4 border-indigo-600 dark:border-indigo-400">
            <h3 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-6">
              Analytics Overview
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="flex items-center gap-4 p-4 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950/30 dark:to-blue-900/30 rounded-lg border border-blue-200 dark:border-blue-800">
                <div className="w-14 h-14 bg-blue-500 dark:bg-blue-600 rounded-full flex items-center justify-center flex-shrink-0">
                  <svg
                    className="w-7 h-7 text-white"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                    />
                  </svg>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                    User Name
                  </p>
                  <p className="text-xl font-bold text-gray-900 dark:text-gray-100 mt-1">
                    {analyticsData.userName}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-4 p-4 bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-950/30 dark:to-purple-900/30 rounded-lg border border-purple-200 dark:border-purple-800">
                <div className="w-14 h-14 bg-purple-500 dark:bg-purple-600 rounded-full flex items-center justify-center flex-shrink-0">
                  <svg
                    className="w-7 h-7 text-white"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                    />
                  </svg>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                    Email
                  </p>
                  <p className="text-lg font-bold text-gray-900 dark:text-gray-100 mt-1 break-all">
                    {analyticsData.userEmail}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-4 p-4 bg-gradient-to-br from-green-50 to-green-100 dark:from-green-950/30 dark:to-green-900/30 rounded-lg border border-green-200 dark:border-green-800">
                <div className="w-14 h-14 bg-green-500 dark:bg-green-600 rounded-full flex items-center justify-center flex-shrink-0">
                  <svg
                    className="w-7 h-7 text-white"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                    />
                  </svg>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">Role</p>
                  <p className="text-xl font-bold text-gray-800 mt-1 capitalize">
                    {analyticsData.userRole}
                  </p>
                </div>
              </div>
            </div>
            <div className="mt-6 pt-6 border-t border-gray-200">
              <div className="flex items-center justify-center gap-8 text-center">
                <div>
                  <p className="text-sm font-medium text-gray-600">
                    Account Created
                  </p>
                  <p className="text-lg font-bold text-indigo-600 mt-1">
                    {new Date(
                      analyticsData.accountCreatedAt
                    ).toLocaleDateString()}
                  </p>
                </div>
                <div className="h-12 w-px bg-gray-300 dark:bg-gray-700"></div>
                <div>
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                    Account Age
                  </p>
                  <p className="text-lg font-bold text-indigo-600 dark:text-indigo-400 mt-1">
                    {analyticsData.accountAge} days
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Student Analytics */}
          {analyticsData.studentAnalytics && (
            <div className="space-y-6">
              {/* Student KPIs */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <section className="bg-white dark:bg-gray-950 rounded-lg shadow-lg p-6 border-l-4 border-blue-500 dark:border-blue-400">
                  <p className="text-gray-600 dark:text-gray-400 text-sm font-medium">
                    Total Enrolled Courses
                  </p>
                  <p className="text-4xl font-bold text-blue-600 dark:text-blue-400 mt-2">
                    {analyticsData.studentAnalytics.totalEnrolledCourses}
                  </p>
                </section>
                <section className="bg-white dark:bg-gray-950 rounded-lg shadow-lg p-6 border-l-4 border-green-500 dark:border-green-400">
                  <p className="text-gray-600 dark:text-gray-400 text-sm font-medium">
                    Average Class Size
                  </p>
                  <p className="text-4xl font-bold text-green-600 dark:text-green-400 mt-2">
                    {analyticsData.studentAnalytics.averageClassSize}
                  </p>
                </section>
                <section className="bg-white dark:bg-gray-950 rounded-lg shadow-lg p-6 border-l-4 border-purple-500 dark:border-purple-400">
                  <p className="text-gray-600 dark:text-gray-400 text-sm font-medium">
                    Most Popular Course
                  </p>
                  <p className="text-lg font-bold text-purple-600 dark:text-purple-400 mt-2">
                    {analyticsData.studentAnalytics.mostPopularCourse
                      ?.courseTitle || "N/A"}
                  </p>
                  {analyticsData.studentAnalytics.mostPopularCourse && (
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                      {
                        analyticsData.studentAnalytics.mostPopularCourse
                          .totalStudents
                      }{" "}
                      students
                    </p>
                  )}
                </section>
              </div>

              {/* Charts Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Instructor Distribution Chart */}
                {analyticsData.studentAnalytics.instructorDistribution?.length >
                  0 && (
                  <section className="bg-white dark:bg-gray-950 rounded-lg shadow-lg p-6">
                    <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-4">
                      Instructor Distribution
                    </h3>
                    <ResponsiveContainer width="100%" height={300}>
                      <PieChart>
                        <Pie
                          data={analyticsData.studentAnalytics.instructorDistribution.map(
                            (item) => ({
                              name: item.instructor,
                              value: item.coursesEnrolled,
                            })
                          )}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ name, percent }) =>
                            `${name}: ${(percent * 100).toFixed(0)}%`
                          }
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="value"
                        >
                          {analyticsData.studentAnalytics.instructorDistribution.map(
                            (entry, index) => (
                              <Cell
                                key={`cell-${index}`}
                                fill={COLORS[index % COLORS.length]}
                              />
                            )
                          )}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </section>
                )}

                {/* Course Popularity Chart */}
                {analyticsData.studentAnalytics.coursePopularity?.length >
                  0 && (
                  <section className="bg-white dark:bg-gray-950 rounded-lg shadow-lg p-6">
                    <h3 className="text-xl font-bold text-gray-800 mb-4">
                      Course Popularity
                    </h3>
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart
                        data={analyticsData.studentAnalytics.coursePopularity.map(
                          (item) => ({
                            name:
                              item.courseTitle.length > 20
                                ? item.courseTitle.substring(0, 20) + "..."
                                : item.courseTitle,
                            students: item.totalStudents,
                          })
                        )}
                      >
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis
                          dataKey="name"
                          angle={-15}
                          textAnchor="end"
                          height={80}
                        />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Bar
                          dataKey="students"
                          fill="#f59e0b"
                          name="Total Students"
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </section>
                )}
              </div>
            </div>
          )}

          {/* Teacher Analytics */}
          {analyticsData.teacherAnalytics && (
            <div className="space-y-6">
              {/* Teacher KPIs */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="bg-white rounded-lg shadow-lg p-6 border-l-4 border-green-500">
                  <p className="text-gray-600 text-sm font-medium">
                    Courses Created
                  </p>
                  <p className="text-4xl font-bold text-green-600 mt-2">
                    {analyticsData.teacherAnalytics.totalCoursesCreated}
                  </p>
                </div>
                <div className="bg-white rounded-lg shadow-lg p-6 border-l-4 border-blue-500">
                  <p className="text-gray-600 text-sm font-medium">
                    Students Reached
                  </p>
                  <p className="text-4xl font-bold text-blue-600 mt-2">
                    {analyticsData.teacherAnalytics.totalStudentsReached}
                  </p>
                </div>
                <div className="bg-white rounded-lg shadow-lg p-6 border-l-4 border-purple-500">
                  <p className="text-gray-600 text-sm font-medium">
                    Avg Students/Course
                  </p>
                  <p className="text-4xl font-bold text-purple-600 mt-2">
                    {analyticsData.teacherAnalytics.averageStudentsPerCourse}
                  </p>
                </div>
                <div className="bg-white rounded-lg shadow-lg p-6 border-l-4 border-orange-500">
                  <p className="text-gray-600 text-sm font-medium">
                    Engagement Rate
                  </p>
                  <p className="text-4xl font-bold text-orange-600 mt-2">
                    {analyticsData.teacherAnalytics.engagementRate}
                  </p>
                </div>
              </div>

              {/* Most and Least Popular Courses */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {analyticsData.teacherAnalytics.mostPopularCourse && (
                  <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg shadow-lg p-6 border-2 border-green-300">
                    <h3 className="text-lg font-bold text-green-800 mb-3">
                      Most Popular Course
                    </h3>
                    <p className="text-xl font-bold text-gray-800 mb-2">
                      {
                        analyticsData.teacherAnalytics.mostPopularCourse
                          .courseTitle
                      }
                    </p>
                    <p className="text-green-700 font-semibold">
                      {
                        analyticsData.teacherAnalytics.mostPopularCourse
                          .studentsEnrolled
                      }{" "}
                      students enrolled
                    </p>
                  </div>
                )}
                {analyticsData.teacherAnalytics.leastPopularCourse && (
                  <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-lg shadow-lg p-6 border-2 border-orange-300">
                    <h3 className="text-lg font-bold text-orange-800 mb-3">
                      Least Popular Course
                    </h3>
                    <p className="text-xl font-bold text-gray-800 mb-2">
                      {
                        analyticsData.teacherAnalytics.leastPopularCourse
                          .courseTitle
                      }
                    </p>
                    <p className="text-orange-700 font-semibold">
                      {
                        analyticsData.teacherAnalytics.leastPopularCourse
                          .studentsEnrolled
                      }{" "}
                      students enrolled
                    </p>
                  </div>
                )}
              </div>

              {/* Charts Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Course Performance Chart */}
                {analyticsData.teacherAnalytics.coursePerformance?.length >
                  0 && (
                  <div className="bg-white rounded-lg shadow-lg p-6">
                    <h3 className="text-xl font-bold text-gray-800 mb-4">
                      Course Performance
                    </h3>
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart
                        data={analyticsData.teacherAnalytics.coursePerformance.map(
                          (item) => ({
                            name:
                              item.courseTitle.length > 15
                                ? item.courseTitle.substring(0, 15) + "..."
                                : item.courseTitle,
                            students: item.studentsEnrolled,
                          })
                        )}
                      >
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis
                          dataKey="name"
                          angle={-15}
                          textAnchor="end"
                          height={80}
                        />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Bar
                          dataKey="students"
                          fill="#3b82f6"
                          name="Students Enrolled"
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}

                {/* Enrollment Distribution Chart */}
                {analyticsData.teacherAnalytics.enrollmentDistribution?.length >
                  0 && (
                  <div className="bg-white rounded-lg shadow-lg p-6">
                    <h3 className="text-xl font-bold text-gray-800 mb-4">
                      Student Distribution
                    </h3>
                    <ResponsiveContainer width="100%" height={300}>
                      <PieChart>
                        <Pie
                          data={analyticsData.teacherAnalytics.enrollmentDistribution.map(
                            (item) => ({
                              name: item.courseTitle.length,
                              value: item.students,
                            })
                          )}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ percent }) =>
                            `${(percent * 100).toFixed(0)}%`
                          }
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="value"
                        >
                          {analyticsData.teacherAnalytics.enrollmentDistribution.map(
                            (entry, index) => (
                              <Cell
                                key={`cell-${index}`}
                                fill={COLORS[index % COLORS.length]}
                              />
                            )
                          )}
                        </Pie>
                        <Tooltip />
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Admin Analytics */}
          {analyticsData.adminAnalytics && (
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h3 className="text-xl font-bold text-gray-800 mb-4">
                Admin Analytics
              </h3>
              <div className="bg-gray-50 rounded-lg p-4 border-l-4 border-purple-500">
                <p className="text-gray-700 mb-4">
                  {analyticsData.adminAnalytics.note}
                </p>
                <div className="space-y-2">
                  <p className="text-sm text-gray-600">
                    <span className="font-medium">Role:</span>{" "}
                    {analyticsData.adminAnalytics.accountInfo.role}
                  </p>
                  <p className="text-sm text-gray-600">
                    <span className="font-medium">Created At:</span>{" "}
                    {new Date(
                      analyticsData.adminAnalytics.accountInfo.createdAt
                    ).toLocaleDateString()}
                  </p>
                  <p className="text-sm text-gray-600">
                    <span className="font-medium">Account Age:</span>{" "}
                    {analyticsData.adminAnalytics.accountInfo.accountAge} days
                  </p>
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {/* Statistics Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <div className="bg-white rounded-lg shadow-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">
                Enrolled Courses
              </p>
              <p className="text-4xl font-bold text-indigo-600 mt-2">
                {userData?.stats?.totalEnrolledCourses || 0}
              </p>
            </div>
            <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center">
              <svg
                className="w-8 h-8 text-indigo-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                />
              </svg>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">
                Created Courses
              </p>
              <p className="text-4xl font-bold text-green-600 mt-2">
                {userData?.stats?.totalCreatedCourses || 0}
              </p>
            </div>
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
              <svg
                className="w-8 h-8 text-green-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Enrolled Courses */}
      {userData?.enrolledCourses && userData.enrolledCourses.length > 0 && (
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <h3 className="text-xl font-bold text-gray-800 mb-4">
            Enrolled Courses ({userData.enrolledCourses.length})
          </h3>
          <div className="space-y-4">
            {userData.enrolledCourses.map((course) => (
              <div
                key={course._id}
                className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition"
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h4 className="text-lg font-semibold text-gray-800">
                      {course.title}
                    </h4>
                    <p className="text-gray-600 text-sm mt-1">
                      {course.description}
                    </p>
                    {course.Instructor_id && (
                      <div className="mt-2 text-sm text-gray-500">
                        <span className="font-medium">Instructor:</span>{" "}
                        {course.Instructor_id.name} (
                        {course.Instructor_id.email})
                      </div>
                    )}
                  </div>
                  <div className="ml-4 text-right">
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                      {course.numberOfRegistrations} students
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Created Courses */}
      {userData?.createdCourses && userData.createdCourses.length > 0 && (
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h3 className="text-xl font-bold text-gray-800 mb-4">
            Created Courses ({userData.createdCourses.length})
          </h3>
          <div className="space-y-4">
            {userData.createdCourses.map((course) => (
              <div
                key={course._id}
                className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition"
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h4 className="text-lg font-semibold text-gray-800">
                      {course.title}
                    </h4>
                    <p className="text-gray-600 text-sm mt-1">
                      {course.description}
                    </p>
                  </div>
                  <div className="ml-4 text-right">
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
                      {course.numberOfRegistrations} students
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* No Courses Message */}
      {(!userData?.enrolledCourses || userData.enrolledCourses.length === 0) &&
        (!userData?.createdCourses || userData.createdCourses.length === 0) && (
          <div className="bg-white rounded-lg shadow-lg p-6 text-center">
            <p className="text-gray-500 dark:text-gray-400 italic">
              This user has no enrolled or created courses yet.
            </p>
          </div>
        )}
    </DashboardLayout>
  );
}

export default UserStats;
