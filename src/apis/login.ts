import { useMutation } from "@tanstack/react-query";
import api from "../api";

type TLoginBody = {
  username: string;
  password: string;
};

type TLoginResponse = {
  token: string;
  refreshToken: string;
  username: string;
  roles: string[];
};

export const useLogin = () =>
  useMutation<TLoginResponse, Error, TLoginBody>({
    mutationFn: async (body: TLoginBody) => {
      const res = await api.post("/auth/login", body);
      return res.data; // should return token, refreshToken, username, roles
    },
  });
