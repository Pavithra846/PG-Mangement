export type PropertyStatus = "Active" | "Inactive" | "Under Maintenance";

export type PropertyRecord = {
  id: string;
  name: string;
  address: string;
  area: string;
  city: string;
  rooms: number;
  beds: number;
  occupiedBeds: number;
  status: PropertyStatus;
};

export const seedProperties: PropertyRecord[] = [
  {
    id: "PROP-001",
    name: "Maple Residency",
    address: "Koramangala",
    area: "Koramangala",
    city: "Bengaluru",
    rooms: 24,
    beds: 66,
    occupiedBeds: 56,
    status: "Active",
  },
  {
    id: "PROP-002",
    name: "The Urban Nest",
    address: "Indiranagar",
    area: "Indiranagar",
    city: "Bengaluru",
    rooms: 18,
    beds: 48,
    occupiedBeds: 39,
    status: "Active",
  },
  {
    id: "PROP-003",
    name: "Palm Grove PG",
    address: "HSR Layout",
    area: "HSR Layout",
    city: "Bengaluru",
    rooms: 12,
    beds: 30,
    occupiedBeds: 25,
    status: "Under Maintenance",
  },
];
