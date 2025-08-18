import axios from "axios";

export const useRefreshToken = () => {
  const refresh = async () => {
    const refreshToken = localStorage.getItem("refreshToken");
    if (!refreshToken) throw new Error("No refresh token available");

    const response = await axios.post("/auth/refresh", {
      refreshToken: refreshToken,
    });

    const { token, refreshToken: newRefreshToken } = response.data;

    localStorage.setItem("jwt", token);
    localStorage.setItem("refreshToken", newRefreshToken);

    return token;
  };

  return refresh;
};
