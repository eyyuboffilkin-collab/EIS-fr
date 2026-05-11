import api from './axios';

export const getMyExams = () => api.get('/exams');
export const getExam = (id) => api.get(`/exams/${id}`);
export const createExam = (data) => api.post('/exams', data);
export const updateExam = (id, data) => api.put(`/exams/${id}`, data);
export const deleteExam = (id) => api.delete(`/exams/${id}`);
export const addQuestion = (examId, questionId) => api.post(`/exams/${examId}/questions/${questionId}`);
export const removeQuestion = (examId, questionId) => api.delete(`/exams/${examId}/questions/${questionId}`);
export const activateExam = (id) => api.post(`/exams/${id}/activate`);
export const finishExam = (id) => api.post(`/exams/${id}/finish`);

export const getActiveExams = () => api.get('/student/exams');
export const startExam = (examId) => api.post(`/student/exams/${examId}/start`);
export const submitAnswer = (examId, data) => api.post(`/student/exams/${examId}/answer`, data);
export const submitExam = (examId) => api.post(`/student/exams/${examId}/submit`);
export const getMyResult = (examId) => api.get(`/student/exams/${examId}/result`);
export const getMyResults = () => api.get('/student/results');

export const getExamResults = (examId) => api.get(`/grading/exams/${examId}/results`);
export const getStudentResult = (resultId) => api.get(`/grading/results/${resultId}`);
export const gradeAnswer = (examId, data) => api.post(`/grading/exams/${examId}/grade`, data);