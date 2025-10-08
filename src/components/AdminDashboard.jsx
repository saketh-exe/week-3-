import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import DashboardLayout from "./DashboardLayout";

function AdminDashboard() {
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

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
          withCredentials: true,
        });

        const user = response.data.user;

        // Check if user is an admin
        if (user.role !== "admin") {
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

  // Fetch users on component mount
  useEffect(() => {
    if (userData?.role === "admin" && allUsers.length === 0) {
      fetchAllUsers();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userData]);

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

  // Admin: Fetch all users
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
      .filter((user) => user.role !== "admin" && user._id !== userData?._id)
      .map((user) => user._id || user.id);
    setSelectedUsers(allUserIds);
  };

  // Deselect all users
  const deselectAllUsers = () => {
    setSelectedUsers([]);
  };

  return (
    <DashboardLayout title="Admin Dashboard" userData={userData}>
      {/* Welcome Section */}
      <section className="bg-white dark:bg-gray-950 rounded-lg shadow-lg p-6 mb-6">
        <h2 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">
          Welcome, {userData?.name}!
        </h2>
        <p className="text-gray-600 dark:text-gray-300">
          Role:{" "}
          <span className="font-semibold text-purple-600 dark:text-purple-400 capitalize">
            {userData?.role}
          </span>
        </p>
      </section>

      {/* User Management Section */}
      <section className="bg-white dark:bg-gray-950 rounded-lg shadow-lg p-6 mb-6">
        <section className="flex justify-between items-center mb-4 border-b border-gray-200 dark:border-gray-800 pb-2">
          <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100">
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
        </section>

        {selectMode && selectedUsers.length > 0 && (
          <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-3 mb-4">
            <p className="text-yellow-800 dark:text-yellow-300 text-sm">
              <span className="font-semibold">{selectedUsers.length}</span>{" "}
              user(s) selected for deletion
            </p>
          </div>
        )}

        <div className="space-y-3 mt-4">
          {loadingUsers ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 dark:border-indigo-400 mx-auto"></div>
              <p className="mt-2 text-gray-600 dark:text-gray-300">
                Loading users...
              </p>
            </div>
          ) : allUsers.length === 0 ? (
            <p className="text-gray-500 dark:text-gray-400 italic text-center py-4">
              No users found
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-800">
                <thead className="bg-gray-50 dark:bg-gray-900">
                  <tr>
                    {selectMode && (
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        Select
                      </th>
                    )}
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Name
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Email
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Role
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white dark:bg-gray-950 divide-y divide-gray-200 dark:divide-gray-800">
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
                          isSelected
                            ? "bg-red-50 dark:bg-red-950/30"
                            : "hover:bg-gray-50 dark:hover:bg-gray-900"
                        } transition-colors`}
                      >
                        {selectMode && (
                          <td className="px-6 py-4 whitespace-nowrap">
                            {canSelect ? (
                              <input
                                type="checkbox"
                                checked={isSelected}
                                onChange={() => toggleUserSelection(userId)}
                                className="h-4 w-4 text-indigo-600 dark:text-indigo-400 focus:ring-indigo-500 dark:focus:ring-indigo-400 border-gray-300 dark:border-gray-700 rounded cursor-pointer"
                              />
                            ) : (
                              <span className="text-gray-400 dark:text-gray-500 text-xs">
                                {isCurrentUser ? "(You)" : "(Admin)"}
                              </span>
                            )}
                          </td>
                        )}
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900 dark:text-gray-100">
                            {user.name}
                            {isCurrentUser && (
                              <span className="ml-2 text-xs text-blue-600 dark:text-blue-400 font-semibold">
                                (You)
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-500 dark:text-gray-400">
                            {user.email}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span
                            className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                              user.role === "admin"
                                ? "bg-purple-100 dark:bg-purple-900/30 text-purple-800 dark:text-purple-300"
                                : user.role === "teacher"
                                ? "bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300"
                                : "bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300"
                            }`}
                          >
                            {user.role}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <div className="flex gap-2">
                            <button
                              onClick={() =>
                                navigate(`/admin/user-stats/${userId}`)
                              }
                              className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-900 dark:hover:text-indigo-300 transition"
                            >
                              View Stats
                            </button>
                            {!isCurrentUser && !isAdmin ? (
                              <button
                                onClick={() =>
                                  handleDeleteUser(userId, user.name)
                                }
                                className="text-red-600 dark:text-red-400 hover:text-red-900 dark:hover:text-red-300 transition"
                              >
                                Delete
                              </button>
                            ) : (
                              <span className="text-gray-400 dark:text-gray-500">
                                {isCurrentUser
                                  ? "Cannot delete self"
                                  : "Protected"}
                              </span>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </DashboardLayout>
  );
}

export default AdminDashboard;
