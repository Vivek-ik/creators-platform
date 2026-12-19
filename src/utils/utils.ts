export const formatTime = (time: string) => {
  if (!time) return "";

  const [hours, minutes] = time.split(":").map(Number);
  const period = hours >= 12 ? "PM" : "AM";
  const formattedHours = hours % 12 || 12;

  return `${formattedHours}:${String(minutes).padStart(2, "0")} ${period}`;
};
export const getTimesBetween = (start: string, end: string): string[] => {
  const toMinutes = (time: string) => {
    const [hours, minutes] = time.split(":").map(Number);
    return hours * 60 + minutes;
  };

  const startMinutes = toMinutes(start);
  const endMinutes = toMinutes(end);

  const times: string[] = [];

  for (let minutes = startMinutes; minutes < endMinutes; minutes += 30) {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;

    times.push(
      `${String(hours).padStart(2, "0")}:${String(mins).padStart(2, "0")}`,
    );
  }

  return times;
};

export const getAccountKey = (user: {
  email?: string;
  phone?: string;
}) => {
  if (user.email?.trim()) {
    return `email_${user.email.trim().toLowerCase()}`;
  }

  if (user.phone?.trim()) {
    return `phone_${user.phone.replace(/\D/g, "").slice(-10)}`;
  }

  return null;
};