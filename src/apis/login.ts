// src/apis/login.ts
import { useMutation } from "@tanstack/react-query";
import noAuthHttp from "./http-noauth";

export type TLoginBody = {
  username: string;
  password: string;
};

export type TLoginResponse = {
  token: string;
  refreshToken: string;
  username: string;
  roles: string[];
};

// Plain API function (handy for calling outside React too)
export async function loginApi(body: TLoginBody): Promise<TLoginResponse> {
  const res = await noAuthHttp.post<TLoginResponse>("/auth/login", body);
  return res.data;
}

// React Query hook
export const useLogin = () =>
  useMutation<TLoginResponse, Error, TLoginBody>({
    mutationFn: (body) => loginApi(body),
  });
