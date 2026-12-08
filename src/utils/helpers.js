export const TIME_SLOTS = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30'];

export const calculateFee = (consultationFee, visitType) =>
  visitType === 'video' ? Math.round(consultationFee * 0.8) : consultationFee;

export const formatDate = (date) => date.slice(0, 10).split('-').reverse().join('/');