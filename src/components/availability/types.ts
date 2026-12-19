export type TimeSlot = {
  id: string;
  start: string;
  end: string;
};

export type DaySchedule = {
  enabled: boolean;
  slots: TimeSlot[];
};

export type UnavailablePeriod = {
  id: string;
  start: string;
  end: string;
  note: string;
};

export type AvailabilitySettings = {
  zone: string;
  days: Record<string, DaySchedule>;
  unavailable: UnavailablePeriod[];
  breakTime: string;
  notice: string;
  bookingWindow: string;
};