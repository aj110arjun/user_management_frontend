import React, { useEffect, useState } from "react";
import { useAuth } from "../Context/AuthContext";
import Navbar from "./Navbar";
import { getUserActivities } from "../Services/api";

function Home() {
  const { user } = useAuth();
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchActivities = async () => {
      try {
        const data = await getUserActivities();
        setActivities(data.slice(0, 5));
      } catch (error) {
        console.error("Error fetching activities: ", error);
      } finally {
        setLoading(false);
      }
    };
    fetchActivities();
  }, []);

  const stats = [
    {
      name: "Profile Views",
      value: "245",
      change: "+12%",
      color: "bg-blue-500",
    },
    {
      name: "Activities",
      value: activities.length.toString(),
      change: "+5",
      color: "bg-green-500",
    },
    {
      name: "Account Age",
      value: user?.created_at
        ? Math.floor(
            (new Date() - new Date(user.created_at)) / (1000 * 60 * 60 * 24),
          ).toString()
        : "0",
      change: "days",
      color: "bg-purple-500",
    },
    {
      name: "Security Score",
      value: "85%",
      change: "+15%",
      color: "bg-yellow-500",
    },
  ];

  return (
    <div>
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg shadow-lg p-8 mb-8 text-white">
          <h1 className="text-4xl font-bold mb-2">
            Welcome back, {user?.first_name}!
          </h1>
          <p className="text-blue-100">
            Here's what's happening with your account today.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat, index) => (
            <div
              key={index}
              className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-500 text-sm">{stat.name}</p>
                  <p className="text-2xl font-bold text-gray-900 mt-1">
                    {stat.value}
                  </p>
                </div>
                <div
                  className={`${stat.color} w-12 h-12 rounded-full flex items-center justify-center`}
                >
                  <span className="text-white text-sm font-bold">
                    {stat.change}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">
              Recent Activities
            </h2>
            {loading ? (
              <div className="text-center py-8">
                <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
              </div>
            ) : activities.length > 0 ? (
              <div className="space-y-4">
                {activities.map((activity, index) => (
                  <div
                    key={index}
                    className="flex items-center space-x-3 border-b border-gray-100 pb-3"
                  >
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <div className="flex-1">
                      <p className="text-sm text-gray-900">{activity.action}</p>
                      <p className="text-xs text-gray-500">
                        {new Date(activity.timestamp).toLocaleString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-8">
                No recent activities
              </p>
            )}
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">
              Quick Actions
            </h2>
            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={() => (window.location.href = "/profile")}
                className="p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors text-center"
              >
                <div className="text-2xl mb-2">👤</div>
                <p className="text-sm font-medium text-gray-900">
                  Edit Profile
                </p>
              </button>
              <button
                onClick={() => (window.location.href = "/profile")}
                className="p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors text-center"
              >
                <div className="text-2xl mb-2">🔒</div>
                <p className="text-sm font-medium text-gray-900">
                  Change Password
                </p>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Home;
