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
// export async function loginApi(body: TLoginBody): Promise<TLoginResponse> {
//   const res = await noAuthHttp.post<TLoginResponse>("/auth/login", body,  {
//     responseType: "json",
//   });
//   console.log("FULL RESPONSE:", res);
//   console.log("RAW DATA:", res.data);
//   return res.data
// }
export async function loginApi(body: TLoginBody): Promise<any> {
  try {
    const res = await noAuthHttp.post("/auth/login", body);
    console.log("FULL RESPONSE:", res);
    console.log("RAW DATA:", res.data);
    return res.data;
  } catch (err: any) {
    console.error("AXIOS ERROR:", err);

    if (err.response) {
      console.error("Error response:", err.response);
    } else if (err.request) {
      console.error("No response received:", err.request);
    } else {
      console.error("Error setting up request:", err.message);
    }

    throw err;
  }
}


// React Query hook
export const useLogin = () =>
  useMutation<TLoginResponse, Error, TLoginBody>({
    mutationFn: (body) => loginApi(body),
  });
