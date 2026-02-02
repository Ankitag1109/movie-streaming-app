/**
 * @param {string} module
 * @param {string} action
 * @param {any} data
 */
export const debugAuth = (module, action, data = null) => {
  const timestamp = new Date().toISOString();
  const token = localStorage.getItem("token");
  const userStr = localStorage.getItem("user");
  let user = null;

  try {
    user = userStr ? JSON.parse(userStr) : null;
  } catch (e) {
    user = { error: "Failed to parse user data" };
  }

  console.group(`🔐 AUTH DEBUG [${timestamp}]`);
  console.log(`📦 Module: ${module}`);
  console.log(`🎯 Action: ${action}`);

  if (data) {
    console.log("📊 Additional Data:", data);
  }

  console.log("--- Storage State ---");
  console.log("🔑 Token:", token ? "✓ Present" : "✗ Missing");
  console.log("👤 User:", user);

  console.log("--- Context State ---");

  console.log("📍 Caller:", new Error().stack.split("\n")[2]);

  console.groupEnd();

  return {
    hasToken: !!token,
    hasUser: !!user,
    user,
    timestamp,
  };
};

export const clearAuthDebug = () => {
  console.log("🧹 Clearing auth data for debugging");
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  sessionStorage.removeItem("auth");
  console.log("✅ Auth data cleared");
};

export const mockLoginDebug = (role = "user") => {
  const users = {
    admin: {
      token: "debug-admin-token-" + Date.now(),
      user: {
        _id: "debug_admin_001",
        name: "Debug Admin",
        email: "debug-admin@moviedb.com",
        role: "admin",
        avatar: "DA",
        createdAt: new Date().toISOString(),
      },
    },
    user: {
      token: "debug-user-token-" + Date.now(),
      user: {
        _id: "debug_user_001",
        name: "Debug User",
        email: "debug-user@example.com",
        role: "user",
        avatar: "DU",
        createdAt: new Date().toISOString(),
      },
    },
  };

  const userData = users[role] || users.user;

  localStorage.setItem("token", userData.token);
  localStorage.setItem("user", JSON.stringify(userData.user));

  console.log(`✅ Mock login as ${role}:`, userData.user.email);

  return userData;
};

export default debugAuth;
