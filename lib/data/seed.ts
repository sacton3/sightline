import type {
  Organization, User, Property, Template, Inspection, Report,
} from "@/lib/domain";
import { WEAR_AND_TEAR } from "@/lib/domain";
import { generateItemCode } from "@/lib/format";

// ─── Org ─────────────────────────────────────────────────────────────────────

export const seedOrg: Organization = {
  id: "org-01",
  name: "Maple Grove Property Mgmt",
  ownerUserId: "user-01",
  createdAt: "2024-01-15T09:00:00.000Z",
};

// ─── Users ────────────────────────────────────────────────────────────────────

export const seedUsers: User[] = [
  {
    id: "user-01",
    orgId: "org-01",
    name: "Jordan Maple",
    email: "jordan@maplegrove.com",
    initials: "JM",
    avatarColor: "#3b38c9",
  },
  {
    id: "user-02",
    orgId: "org-01",
    name: "Sam Rivera",
    email: "sam@maplegrove.com",
    initials: "SR",
    avatarColor: "#1f9d55",
  },
];

// ─── Properties ───────────────────────────────────────────────────────────────

export const seedProperties: Property[] = [
  {
    id: "prop-01",
    orgId: "org-01",
    label: "Unit 4B — Elm Street",
    address: "142 Elm Street, Apt 4B, Portland, OR 97201",
    unitType: "apartment",
    createdAt: "2024-02-01T10:00:00.000Z",
  },
  {
    id: "prop-02",
    orgId: "org-01",
    label: "Unit 2A — Oak Ave",
    address: "88 Oak Avenue, Apt 2A, Portland, OR 97204",
    unitType: "apartment",
    createdAt: "2024-02-15T10:00:00.000Z",
  },
  {
    id: "prop-03",
    orgId: "org-01",
    label: "Studio — Pine Loft",
    address: "310 Pine Street, Studio C, Portland, OR 97209",
    unitType: "studio",
    createdAt: "2024-03-01T10:00:00.000Z",
  },
];

// ─── Template ─────────────────────────────────────────────────────────────────

export const seedTemplate: Template = {
  id: "tmpl-01",
  orgId: "org-01",
  name: "1BR Apartment — Move Out",
  inspectionType: "move-out",
  unitType: "apartment",
  createdAt: "2024-01-20T09:00:00.000Z",
  updatedAt: "2024-03-10T14:00:00.000Z",
  rooms: [
    {
      id: "room-lr",
      name: "Living Room",
      abbrev: "LR",
      sortOrder: 0,
      items: [
        {
          id: "item-lr-walls",
          name: "Walls",
          abbrev: "WL",
          sortOrder: 0,
          applicableRatings: ["good", "fair", "poor", "damaged"],
          repairOptions: [
            WEAR_AND_TEAR,
            { id: "lr-wl-r1", name: "Spot paint", cost: 60 },
            { id: "lr-wl-r2", name: "Full repaint", cost: 500 },
            { id: "lr-wl-r3", name: "Drywall patch + repaint", cost: 350 },
          ],
        },
        {
          id: "item-lr-flooring",
          name: "Flooring",
          abbrev: "FL",
          sortOrder: 1,
          applicableRatings: ["good", "fair", "poor", "damaged"],
          repairOptions: [
            WEAR_AND_TEAR,
            { id: "lr-fl-r1", name: "Deep clean", cost: 120 },
            { id: "lr-fl-r2", name: "Spot repair", cost: 200 },
            { id: "lr-fl-r3", name: "Full replacement", cost: 1800 },
          ],
        },
        {
          id: "item-lr-blinds",
          name: "Blinds / Window coverings",
          abbrev: "BL",
          sortOrder: 2,
          applicableRatings: ["good", "fair", "poor", "damaged"],
          repairOptions: [
            WEAR_AND_TEAR,
            { id: "lr-bl-r1", name: "Clean / adjust", cost: 40 },
            { id: "lr-bl-r2", name: "Replace single blind", cost: 85 },
            { id: "lr-bl-r3", name: "Replace all blinds", cost: 280 },
          ],
        },
      ],
    },
    {
      id: "room-kit",
      name: "Kitchen",
      abbrev: "KIT",
      sortOrder: 1,
      items: [
        {
          id: "item-kit-ct",
          name: "Countertop",
          abbrev: "CT",
          sortOrder: 0,
          applicableRatings: ["good", "fair", "poor", "damaged"],
          repairOptions: [
            WEAR_AND_TEAR,
            { id: "kit-ct-r1", name: "Deep clean", cost: 80 },
            { id: "kit-ct-r2", name: "Reseal / refinish", cost: 220 },
            { id: "kit-ct-r3", name: "Full replacement", cost: 1200 },
          ],
        },
        {
          id: "item-kit-app",
          name: "Appliances",
          abbrev: "AP",
          sortOrder: 1,
          applicableRatings: ["good", "fair", "poor", "damaged"],
          repairOptions: [
            WEAR_AND_TEAR,
            { id: "kit-ap-r1", name: "Clean", cost: 60 },
            { id: "kit-ap-r2", name: "Repair service call", cost: 180 },
            { id: "kit-ap-r3", name: "Replace appliance", cost: 600 },
          ],
        },
        {
          id: "item-kit-cab",
          name: "Cabinets",
          abbrev: "CB",
          sortOrder: 2,
          applicableRatings: ["good", "fair", "poor", "damaged"],
          repairOptions: [
            WEAR_AND_TEAR,
            { id: "kit-cb-r1", name: "Clean / adjust hardware", cost: 45 },
            { id: "kit-cb-r2", name: "Refinish doors", cost: 320 },
            { id: "kit-cb-r3", name: "Replace cabinet bank", cost: 900 },
          ],
        },
      ],
    },
    {
      id: "room-bath",
      name: "Bathroom",
      abbrev: "BTH",
      sortOrder: 2,
      items: [
        {
          id: "item-bath-tile",
          name: "Tile / Grout",
          abbrev: "TL",
          sortOrder: 0,
          applicableRatings: ["good", "fair", "poor", "damaged"],
          repairOptions: [
            WEAR_AND_TEAR,
            { id: "bath-tl-r1", name: "Deep clean", cost: 90 },
            { id: "bath-tl-r2", name: "Regrout", cost: 240 },
            { id: "bath-tl-r3", name: "Tile replacement", cost: 700 },
          ],
        },
        {
          id: "item-bath-vanity",
          name: "Vanity / Mirror",
          abbrev: "VN",
          sortOrder: 1,
          applicableRatings: ["good", "fair", "poor", "damaged"],
          repairOptions: [
            WEAR_AND_TEAR,
            { id: "bath-vn-r1", name: "Clean", cost: 40 },
            { id: "bath-vn-r2", name: "Repair", cost: 150 },
            { id: "bath-vn-r3", name: "Replace vanity", cost: 480 },
          ],
        },
        {
          id: "item-bath-toilet",
          name: "Toilet",
          abbrev: "TC",
          sortOrder: 2,
          applicableRatings: ["good", "fair", "poor", "damaged"],
          repairOptions: [
            WEAR_AND_TEAR,
            { id: "bath-tc-r1", name: "Clean / sanitize", cost: 50 },
            { id: "bath-tc-r2", name: "Repair (seat, handle)", cost: 85 },
            { id: "bath-tc-r3", name: "Full replacement", cost: 350 },
          ],
        },
      ],
    },
    {
      id: "room-bed",
      name: "Bedroom",
      abbrev: "BED",
      sortOrder: 3,
      items: [
        {
          id: "item-bed-walls",
          name: "Walls",
          abbrev: "WL",
          sortOrder: 0,
          applicableRatings: ["good", "fair", "poor", "damaged"],
          repairOptions: [
            WEAR_AND_TEAR,
            { id: "bed-wl-r1", name: "Spot paint", cost: 60 },
            { id: "bed-wl-r2", name: "Full repaint", cost: 450 },
          ],
        },
        {
          id: "item-bed-closet",
          name: "Closet",
          abbrev: "CL",
          sortOrder: 1,
          applicableRatings: ["good", "fair", "poor", "damaged"],
          repairOptions: [
            WEAR_AND_TEAR,
            { id: "bed-cl-r1", name: "Clean / adjust", cost: 35 },
            { id: "bed-cl-r2", name: "Repair shelving", cost: 120 },
            { id: "bed-cl-r3", name: "Replace shelving system", cost: 380 },
          ],
        },
      ],
    },
  ],
};

// Also a move-in template for the baseline inspection
export const seedMoveInTemplate: Template = {
  id: "tmpl-02",
  orgId: "org-01",
  name: "1BR Apartment — Move In",
  inspectionType: "move-in",
  unitType: "apartment",
  createdAt: "2024-01-20T09:00:00.000Z",
  updatedAt: "2024-02-01T10:00:00.000Z",
  rooms: seedTemplate.rooms, // same structure; repair options present but charges not used on move-in
};

// ─── Inspections ──────────────────────────────────────────────────────────────

// Move-out / workflow / field-complete — some items unfinished
export const seedMoveOutInspection: Inspection = {
  id: "insp-01",
  orgId: "org-01",
  propertyId: "prop-01",
  inspectionType: "move-out",
  deployMode: "workflow",
  status: "field-complete",
  inspectorId: "user-01",
  administratorId: "user-02",
  templateSnapshot: seedTemplate,
  scheduledDate: "2024-06-10",
  completedAt: "2024-06-10T16:30:00.000Z",
  createdAt: "2024-06-08T09:00:00.000Z",
  items: [
    {
      id: "ii-01",
      templateRoomId: "room-lr",
      templateItemId: "item-lr-walls",
      itemCode: generateItemCode("LR", "WL", 1),
      condition: "fair",
      selectedRepairId: "lr-wl-r1",
      costFrozen: 60,
      note: "Minor scuff marks near the entrance.",
      photos: [],
    },
    {
      id: "ii-02",
      templateRoomId: "room-lr",
      templateItemId: "item-lr-flooring",
      itemCode: generateItemCode("LR", "FL", 1),
      condition: "poor",
      selectedRepairId: "lr-fl-r1",
      costFrozen: 120,
      note: "Staining throughout; deep clean required.",
      photos: [],
    },
    {
      id: "ii-03",
      templateRoomId: "room-lr",
      templateItemId: "item-lr-blinds",
      itemCode: generateItemCode("LR", "BL", 1),
      condition: "good",
      selectedRepairId: WEAR_AND_TEAR.id,
      costFrozen: 0,
      note: "",
      photos: [],
    },
    {
      id: "ii-04",
      templateRoomId: "room-kit",
      templateItemId: "item-kit-ct",
      itemCode: generateItemCode("KIT", "CT", 1),
      condition: "damaged",
      selectedRepairId: "kit-ct-r3",
      costFrozen: 1200,
      note: "Deep scratch and burn marks across primary surface.",
      photos: [],
    },
    {
      id: "ii-05",
      templateRoomId: "room-kit",
      templateItemId: "item-kit-app",
      itemCode: generateItemCode("KIT", "AP", 1),
      condition: "fair",
      selectedRepairId: "kit-ap-r1",
      costFrozen: 60,
      note: "Oven interior needs cleaning.",
      photos: [],
    },
    {
      id: "ii-06",
      templateRoomId: "room-kit",
      templateItemId: "item-kit-cab",
      itemCode: generateItemCode("KIT", "CB", 1),
      condition: "good",
      selectedRepairId: WEAR_AND_TEAR.id,
      costFrozen: 0,
      note: "",
      photos: [],
    },
    {
      id: "ii-07",
      templateRoomId: "room-bath",
      templateItemId: "item-bath-tile",
      itemCode: generateItemCode("BTH", "TL", 1),
      condition: "poor",
      selectedRepairId: null, // ← UNFINISHED — blocks mark-official
      costFrozen: null,
      note: "Grout discolored; cracked tile in corner.",
      photos: [],
    },
    {
      id: "ii-08",
      templateRoomId: "room-bath",
      templateItemId: "item-bath-vanity",
      itemCode: generateItemCode("BTH", "VN", 1),
      condition: "good",
      selectedRepairId: WEAR_AND_TEAR.id,
      costFrozen: 0,
      note: "",
      photos: [],
    },
    {
      id: "ii-09",
      templateRoomId: "room-bath",
      templateItemId: "item-bath-toilet",
      itemCode: generateItemCode("BTH", "TC", 1),
      condition: "fair",
      selectedRepairId: "bath-tc-r1",
      costFrozen: 50,
      note: "",
      photos: [],
    },
    {
      id: "ii-10",
      templateRoomId: "room-bed",
      templateItemId: "item-bed-walls",
      itemCode: generateItemCode("BED", "WL", 1),
      condition: "poor",
      selectedRepairId: "bed-wl-r2",
      costFrozen: 450,
      note: "Multiple large marks and scuffs.",
      photos: [],
    },
    {
      id: "ii-11",
      templateRoomId: "room-bed",
      templateItemId: "item-bed-closet",
      itemCode: generateItemCode("BED", "CL", 1),
      condition: "good",
      selectedRepairId: WEAR_AND_TEAR.id,
      costFrozen: 0,
      note: "",
      photos: [],
    },
  ],
};

// Move-in / on-site / official — baseline
export const seedMoveInInspection: Inspection = {
  id: "insp-02",
  orgId: "org-01",
  propertyId: "prop-02",
  inspectionType: "move-in",
  deployMode: "on-site",
  status: "official",
  inspectorId: "user-01",
  administratorId: "user-01",
  templateSnapshot: seedMoveInTemplate,
  scheduledDate: "2024-05-01",
  completedAt: "2024-05-01T11:00:00.000Z",
  createdAt: "2024-04-28T09:00:00.000Z",
  items: [
    {
      id: "mi-01",
      templateRoomId: "room-lr",
      templateItemId: "item-lr-walls",
      itemCode: generateItemCode("LR", "WL", 1),
      condition: "good",
      selectedRepairId: WEAR_AND_TEAR.id,
      costFrozen: 0,
      note: "Freshly painted.",
      photos: [],
    },
    {
      id: "mi-02",
      templateRoomId: "room-lr",
      templateItemId: "item-lr-flooring",
      itemCode: generateItemCode("LR", "FL", 1),
      condition: "good",
      selectedRepairId: WEAR_AND_TEAR.id,
      costFrozen: 0,
      note: "",
      photos: [],
    },
    {
      id: "mi-03",
      templateRoomId: "room-kit",
      templateItemId: "item-kit-ct",
      itemCode: generateItemCode("KIT", "CT", 1),
      condition: "good",
      selectedRepairId: WEAR_AND_TEAR.id,
      costFrozen: 0,
      note: "Clean, no damage.",
      photos: [],
    },
    {
      id: "mi-04",
      templateRoomId: "room-bath",
      templateItemId: "item-bath-tile",
      itemCode: generateItemCode("BTH", "TL", 1),
      condition: "fair",
      selectedRepairId: WEAR_AND_TEAR.id,
      costFrozen: 0,
      note: "Minor grout discoloration, documented for baseline.",
      photos: [],
    },
  ],
};

// ─── Report ───────────────────────────────────────────────────────────────────

export const seedReport: Report = {
  id: "rpt-01",
  inspectionId: "insp-01",
  orgId: "org-01",
  type: "chargeback",
  status: "draft",
  generatedAt: "2024-06-11T08:00:00.000Z",
};
