export const categories = [
  "Plumbing",
  "Electrical",
  "Fan / AC",
  "Furniture",
  "Cleaning",
  "Bathroom",
  "Wi-Fi",
  "Room Maintenance",
  "Safety and Security",
  "Other",
] as const;
export const statuses = [
  "New",
  "Under Review",
  "In Progress",
  "Resolved – Awaiting Verification",
  "Verified / Closed",
  "Reopened",
] as const;
export const priorities = ["Normal", "High", "Urgent"] as const;
export const staffNames = ["Anjali Rao", "Dev Shah", "Suresh Kumar"] as const;
export const demoOccupant = {
  occupantId: "occ-priya",
  occupant: "Priya Patel",
  phone: "+91 98765 48210",
  prop: 0,
  room: "204",
};
export type Status = (typeof statuses)[number];
export type Priority = (typeof priorities)[number];
export type Role = "admin" | "staff" | "occupant";
export type Attachment = { url: string; name: string; image: boolean };
export type Message = {
  id: string;
  author: string;
  side: "occupant" | "team";
  time: number;
  text: string;
  file?: Attachment;
  read: boolean;
};
export type Activity = {
  id: string;
  author: string;
  time: number;
  text: string;
  notice?: string;
  private?: boolean;
};
export type Complaint = typeof demoOccupant & {
  id: string;
  title: string;
  description: string;
  category: (typeof categories)[number];
  priority: Priority;
  status: Status;
  submitted: number;
  photos: Attachment[];
  messages: Message[];
  activity: Activity[];
  assignment?: { staff: string; date: number; expected: string };
  resolution?: {
    action: string;
    description: string;
    file?: Attachment;
    date: number;
    author: string;
  };
  progress?: { text: string; time: number; author: string };
};

export const dateText = (time: number) =>
  new Date(time).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
export const dateTime = (time: number) =>
  `${dateText(time)} · ${new Date(time).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" })}`;
export const urgent = (c: Complaint) => c.priority !== "Normal";
export const openComplaints = (items: Complaint[]) =>
  items.filter((c) => c.status !== "Verified / Closed");
export const complaintCounts = (items: Complaint[]) => ({
  open: openComplaints(items).length,
  new: items.filter((c) => c.status === "New").length,
  progress: items.filter((c) => c.status === "In Progress").length,
  awaiting: items.filter((c) => c.status === "Resolved – Awaiting Verification")
    .length,
  closed: items.filter((c) => c.status === "Verified / Closed").length,
  urgent: openComplaints(items).filter(urgent).length,
});
export const makeActivity = (
  author: string,
  text: string,
  notice?: string,
  isPrivate = false,
): Activity => ({
  id: crypto.randomUUID(),
  author,
  text,
  notice,
  private: isPrivate,
  time: Date.now(),
});
export const attachment = (file: File): Attachment => ({
  name: file.name,
  url: URL.createObjectURL(file),
  image: file.type.startsWith("image/"),
});
export const fileIssue = (file: File, imageOnly = false) =>
  file.size > 8 * 1024 * 1024
    ? "Each attachment must be 8 MB or smaller."
    : file.type.startsWith("image/") ||
        (!imageOnly && /\.(pdf|docx?|txt)$/i.test(file.name))
      ? ""
      : imageOnly
        ? "Choose an image file."
        : "Choose an image, PDF, Word document, or text file.";

type Seed = [
  string,
  string,
  string,
  number,
  string,
  Complaint["category"],
  string,
  string,
  Priority,
  Status,
  number,
  number?,
];
const examples: Seed[] = [
  [
    "occ-priya",
    "Priya Patel",
    "+91 98765 48210",
    0,
    "204",
    "Plumbing",
    "Water leaking under the sink",
    "Water pools under the sink after use. I have placed a bucket underneath, but the cabinet is getting wet.",
    "High",
    "New",
    1,
  ],
  [
    "occ-aarav",
    "Aarav Sharma",
    "+91 98204 61538",
    1,
    "307",
    "Electrical",
    "Loose socket near the study desk",
    "The socket is loose and occasionally sparks when a charger is plugged in. I have stopped using it.",
    "Urgent",
    "In Progress",
    8,
    1,
  ],
  [
    "occ-neha",
    "Neha Rao",
    "+91 99604 75128",
    2,
    "102",
    "Wi-Fi",
    "Wi-Fi drops every evening",
    "The connection drops in the room between 8 and 10 pm. The common area connection still works.",
    "Normal",
    "Under Review",
    16,
  ],
  [
    "occ-priya",
    "Priya Patel",
    "+91 98765 48210",
    0,
    "204",
    "Fan / AC",
    "Ceiling fan making a rattling noise",
    "There is a rattling noise when the fan is set above speed two.",
    "Normal",
    "Resolved – Awaiting Verification",
    25,
    0,
  ],
  [
    "occ-rohan",
    "Rohan Reddy",
    "+91 98191 62407",
    0,
    "112",
    "Cleaning",
    "Missed room cleaning",
    "The weekly cleaning scheduled for this week was missed.",
    "Normal",
    "New",
    32,
  ],
  [
    "occ-kavya",
    "Kavya Nair",
    "+91 98452 61384",
    1,
    "215",
    "Bathroom",
    "Shower drain still blocked",
    "Water still backs up after the previous service visit.",
    "High",
    "Reopened",
    53,
    1,
  ],
  [
    "occ-meera",
    "Meera Iyer",
    "+91 99864 31294",
    2,
    "108",
    "Furniture",
    "Wardrobe hinge needs replacement",
    "The left wardrobe door does not close properly.",
    "Normal",
    "In Progress",
    70,
    2,
  ],
  [
    "occ-dhruv",
    "Dhruv Menon",
    "+91 98440 65197",
    0,
    "305",
    "Room Maintenance",
    "Window latch not closing",
    "The window stays open slightly even when the latch is engaged.",
    "Normal",
    "Verified / Closed",
    100,
    0,
  ],
];

export function seedComplaints(): Complaint[] {
  const now = Date.now();
  return examples.map(
    (
      [
        occupantId,
        occupant,
        phone,
        prop,
        room,
        category,
        title,
        description,
        priority,
        status,
        hours,
        staffIndex,
      ],
      index,
    ) => {
      const id = `CMP-${String(index + 1).padStart(4, "0")}`;
      const submitted = now - hours * 3600000;
      const assigned =
        staffIndex === undefined ? undefined : staffNames[staffIndex];
      const completed = [
        "Resolved – Awaiting Verification",
        "Verified / Closed",
      ].includes(status);
      const assignment = assigned
        ? {
            staff: assigned,
            date: submitted + 1800000,
            expected: new Date(submitted + 3 * 86400000)
              .toISOString()
              .slice(0, 10),
          }
        : undefined;
      const resolution = completed
        ? {
            action:
              index === 3
                ? "Tightened the fan mount and balanced the blades."
                : "Replaced and tested the window latch.",
            description: "Work completed and tested on site.",
            date: submitted + 7200000,
            author: assigned ?? "Arjun Mehta",
          }
        : undefined;
      const activity: Activity[] = [
        {
          id: `${id}-submitted`,
          author: occupant,
          text: "Complaint submitted.",
          notice: "New complaint submitted",
          time: submitted,
        },
      ];
      if (assignment)
        activity.push({
          id: `${id}-assigned`,
          author: "Arjun Mehta",
          text: `Assigned to ${assignment.staff}.`,
          notice: "Complaint assigned to staff",
          time: assignment.date,
        });
      if (resolution)
        activity.push({
          id: `${id}-resolution`,
          author: resolution.author,
          text: "Resolution recorded.",
          notice: "Resolution submitted",
          time: resolution.date,
        });
      if (status !== "New")
        activity.push({
          id: `${id}-status`,
          author: "Arjun Mehta",
          text: `Status updated to ${status}.`,
          notice:
            status === "Reopened" ? "Complaint reopened" : "Status updated",
          time: submitted + (completed ? 10800000 : 2700000),
        });
      const messages: Message[] =
        index === 0
          ? [
              {
                id: `${id}-m1`,
                author: occupant,
                side: "occupant",
                time: submitted + 600000,
                text: "I’m available after 5 pm today if someone needs access to the room.",
                read: false,
              },
            ]
          : index === 3
            ? [
                {
                  id: `${id}-m1`,
                  author: occupant,
                  side: "occupant",
                  time: submitted + 600000,
                  text: "The noise is louder on the highest setting.",
                  read: true,
                },
                {
                  id: `${id}-m2`,
                  author: "Anjali Rao",
                  side: "team",
                  time: submitted + 7400000,
                  text: "We’ve serviced the fan. Could you check whether the rattling has stopped?",
                  read: false,
                },
              ]
            : [];
      if (index === 0)
        activity.push({
          id: `${id}-msg`,
          author: occupant,
          text: "Sent a message.",
          notice: "New occupant message",
          time: submitted + 600000,
        });
      return {
        id,
        occupantId,
        occupant,
        phone,
        prop,
        room,
        category,
        title,
        description,
        priority,
        status,
        submitted,
        photos: [],
        messages,
        activity,
        assignment,
        resolution,
      };
    },
  );
}
