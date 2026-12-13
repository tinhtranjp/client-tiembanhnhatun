import axios from "axios"

export const axiosClient = axios.create({
  // baseURL: "http://localhost:3000/api/v1/",
  // baseURL: "https://tuntundb.asia/api/v1/",
  // baseURL: "https://hear-east-counseling-cover.trycloudflare.com/api/v1/",
  baseURL: "https://api.tiembanhnhatun.com/api/v1/",
  // baseURL: "http://localhost:3000/api/v1/",
})
axiosClient.interceptors.response.use(
  function (response) {
    return response
  },
  (error) => {
    return Promise.reject(error)
  },
)
