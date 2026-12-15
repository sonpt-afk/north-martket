import { axiosInstance } from './axiosInstance'

const call = async (p: Promise<{ data: any }>) => {
  try {
    return (await p).data
  } catch (error) {
    return { success: false, message: error instanceof Error ? error.message : 'An error occurred' }
  }
}

export const RunAiReview = (id: string) => call(axiosInstance.post(`/api/ai/review/${id}`))
export const GetAiStats = () => call(axiosInstance.get('/api/ai/stats'))
