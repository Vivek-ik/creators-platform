export type CreatorService = {
  id: string;
  name: string;
  description: string;
  duration: number;
  price: number;
  active: boolean;
  color: string;
};
export const initialServices: CreatorService[] = [
  {
    id: "s1",
    name: "1:1 Creator Consultation",
    description:
      "A focused session to work through your creator goals and growth strategy.",
    duration: 45,
    price: 2500,
    active: true,
    color: "violet",
  },
  {
    id: "s2",
    name: "Portfolio Review",
    description:
      "Get thoughtful, actionable feedback on your portfolio and positioning.",
    duration: 30,
    price: 1800,
    active: true,
    color: "blue",
  },
  {
    id: "s3",
    name: "Brand Strategy Session",
    description:
      "Build a clearer brand story, content direction and partnership strategy.",
    duration: 60,
    price: 4200,
    active: true,
    color: "amber",
  },
];
