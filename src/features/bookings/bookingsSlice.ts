import { createSlice, PayloadAction, nanoid } from "@reduxjs/toolkit";

export type BookingStatus = "Confirmed" | "Pending" | "Completed" | "Cancelled";
export type Booking = {
  id: string;
  customer: string;
  email: string;
  service: string;
  date: string;
  time: string;
  duration: number;
  amount: number;
  status: BookingStatus;
  notes?: string;
  createdAt?: string;
};
type BookingState = {
  items: Booking[];
  selectedId: string | null;
  search: string;
  statusFilter: string;
  serviceFilter: string;
};
const seed: Booking[] = [
  {
    id: "BK-2048",
    customer: "Olivia Rhye",
    email: "olivia.rhye@email.com",
    service: "1:1 Creator Consultation",
    date: "2026-12-16",
    time: "10:00",
    duration: 45,
    amount: 2500,
    status: "Confirmed",
    notes: "Wants to discuss content strategy and audience growth.",
  },
  {
    id: "BK-2047",
    customer: "Phoenix Baker",
    email: "phoenix@email.com",
    service: "Portfolio Review",
    date: "2026-12-16",
    time: "11:30",
    duration: 30,
    amount: 1800,
    status: "Pending",
    notes: "Review portfolio and provide feedback.",
  },
  {
    id: "BK-2046",
    customer: "Lana Steiner",
    email: "lana.steiner@email.com",
    service: "1:1 Creator Consultation",
    date: "2026-12-16",
    time: "14:00",
    duration: 45,
    amount: 2500,
    status: "Confirmed",
  },
  {
    id: "BK-2045",
    customer: "Demi Wilkinson",
    email: "demi@email.com",
    service: "Brand Strategy Session",
    date: "2026-12-17",
    time: "09:30",
    duration: 60,
    amount: 4200,
    status: "Confirmed",
  },
  {
    id: "BK-2044",
    customer: "Candice Wu",
    email: "candice.wu@email.com",
    service: "Portfolio Review",
    date: "2026-12-17",
    time: "13:00",
    duration: 30,
    amount: 1800,
    status: "Completed",
  },
  {
    id: "BK-2043",
    customer: "Natali Craig",
    email: "natali@email.com",
    service: "1:1 Creator Consultation",
    date: "2026-12-18",
    time: "16:00",
    duration: 45,
    amount: 2500,
    status: "Cancelled",
  },
  {
    id: "BK-2042",
    customer: "Drew Cano",
    email: "drew.cano@email.com",
    service: "Brand Strategy Session",
    date: "2026-12-19",
    time: "12:00",
    duration: 60,
    amount: 4200,
    status: "Pending",
  },
];
const initialState: BookingState = {
  items: seed,
  selectedId: null,
  search: "",
  statusFilter: "All statuses",
  serviceFilter: "All services",
};
const slice = createSlice({
  name: "bookings",
  initialState,
  reducers: {
    addBooking: {
      reducer(state, action: PayloadAction<Booking>) {
        state.items.unshift(action.payload);
      },
      prepare(input: Omit<Booking, "id">) {
        return { payload: { ...input, id: `BK-${nanoid(6).toUpperCase()}` } };
      },
    },
    updateBooking(state, action: PayloadAction<Booking>) {
      const index = state.items.findIndex((b) => b.id === action.payload.id);
      if (index >= 0) state.items[index] = action.payload;
    },
    updateStatus(
      state,
      action: PayloadAction<{ id: string; status: BookingStatus }>,
    ) {
      const item = state.items.find((b) => b.id === action.payload.id);
      if (item) item.status = action.payload.status;
    },
    removeBooking(state, action: PayloadAction<string>) {
      state.items = state.items.filter((b) => b.id !== action.payload);
    },
    selectBooking(state, action: PayloadAction<string | null>) {
      state.selectedId = action.payload;
    },
    setSearch(state, action: PayloadAction<string>) {
      state.search = action.payload;
    },
    setStatusFilter(state, action: PayloadAction<string>) {
      state.statusFilter = action.payload;
    },
    setServiceFilter(state, action: PayloadAction<string>) {
      state.serviceFilter = action.payload;
    },
  },
});
export const {
  addBooking,
  updateBooking,
  updateStatus,
  removeBooking,
  selectBooking,
  setSearch,
  setStatusFilter,
  setServiceFilter,
} = slice.actions;
export default slice.reducer;
