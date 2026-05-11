import api from './axios';

export const getClasses = () => api.get('/classes');
export const createClass = (data) => api.post('/classes', data);
export const updateClass = (id, data) => api.put(`/classes/${id}`, data);
export const deleteClass = (id) => api.delete(`/classes/${id}`);
export const addStudent = (classId, studentId) => api.post(`/classes/${classId}/students?studentId=${studentId}`);
export const removeStudent = (classId, studentId) => api.delete(`/classes/${classId}/students/${studentId}`);
export const addTeacher = (classId, teacherId) => api.post(`/classes/${classId}/teachers?teacherId=${teacherId}`);
export const removeTeacher = (classId, teacherId) => api.delete(`/classes/${classId}/teachers/${teacherId}`);