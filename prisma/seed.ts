import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";
import { loadEnvFile } from "../src/lib/load-env";

loadEnvFile();

const prisma = new PrismaClient();

function utc(daysFromToday: number) {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + daysFromToday));
}

const PERMISSIONS: [string, string, string][] = [
  ["desk.enter", "Open the desk", "Read accounts, playbooks, due dates, and your own notices."],
  ["accounts.write", "Edit accounts", "Create accounts and update step status, due dates, and notes."],
  ["accounts.delete", "Delete accounts", "Remove an account and the steps copied onto it."],
  ["playbooks.write", "Edit playbooks", "Create playbooks and change the template steps."],
  ["admin.enter", "Open the chart room", "View charts, users, roles, and the content tools."],
  ["users.write", "Edit users", "Create users and change name, email, title, and role."],
  ["users.delete", "Delete users", "Delete a user after their accounts are reassigned."],
  ["roles.write", "Edit roles", "Change the description and permissions on a role."],
  ["content.write", "Edit public content", "Journal, stories, plans, media, and contact messages."],
  ["jobs.run", "Run jobs", "Queue and run the ONBOARD_STALL scan."],
  ["settings.write", "Edit settings", "Change stallWatchEnabled, the organization name, and the desk note."],
  ["audit.read", "Read the audit log", "Read sign-ins, edits, and stall scans."],
];

const STAFF_DENIED = new Set(["users.delete", "roles.write"]);

async function main() {
  await prisma.job.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.contactMessage.deleteMany();
  await prisma.blogPost.deleteMany();
  await prisma.testimonial.deleteMany();
  await prisma.pricingPlan.deleteMany();
  await prisma.mediaAsset.deleteMany();
  await prisma.setting.deleteMany();
  await prisma.accountStep.deleteMany();
  await prisma.account.deleteMany();
  await prisma.playbookStep.deleteMany();
  await prisma.playbook.deleteMany();
  await prisma.user.deleteMany();
  await prisma.rolePermission.deleteMany();
  await prisma.role.deleteMany();
  await prisma.permission.deleteMany();

  const permissions = await Promise.all(
    PERMISSIONS.map(([key, label, description]) => prisma.permission.create({ data: { key, label, description } })),
  );
  const byKey = Object.fromEntries(permissions.map((permission) => [permission.key, permission]));

  const adminRole = await prisma.role.create({
    data: {
      key: "admin",
      name: "Admin",
      description: "Full desk, including role edits and user deletion.",
    },
  });
  const staffRole = await prisma.role.create({
    data: {
      key: "staff",
      name: "Staff",
      description: "Runs accounts and the chart room. Cannot edit roles or delete users.",
    },
  });
  const userRole = await prisma.role.create({
    data: {
      key: "user",
      name: "User",
      description: "Follows lanes and notices. Cannot edit steps or open the chart room.",
    },
  });

  await prisma.rolePermission.createMany({
    data: permissions.map((permission) => ({ roleId: adminRole.id, permissionId: permission.id })),
  });
  await prisma.rolePermission.createMany({
    data: permissions
      .filter((permission) => !STAFF_DENIED.has(permission.key))
      .map((permission) => ({ roleId: staffRole.id, permissionId: permission.id })),
  });
  await prisma.rolePermission.create({
    data: { roleId: userRole.id, permissionId: byKey["desk.enter"].id },
  });

  const [adminHash, staffHash, userHash] = await Promise.all([
    bcrypt.hash("Admin12345!", 10),
    bcrypt.hash("Staff12345!", 10),
    bcrypt.hash("User12345!", 10),
  ]);

  const admin = await prisma.user.create({
    data: {
      name: "Ada Rahman",
      email: "admin@firstmile.test",
      passwordHash: adminHash,
      roleId: adminRole.id,
      title: "Onboarding lead",
      timezone: "Asia/Dhaka",
      theme: "system",
    },
  });
  const staff = await prisma.user.create({
    data: {
      name: "Samir Cole",
      email: "staff@firstmile.test",
      passwordHash: staffHash,
      roleId: staffRole.id,
      title: "Customer owner",
      timezone: "UTC",
      theme: "system",
    },
  });
  await prisma.user.create({
    data: {
      name: "Nia Patel",
      email: "user@firstmile.test",
      passwordHash: userHash,
      roleId: userRole.id,
      title: "Account sponsor",
      timezone: "Europe/London",
      theme: "light",
    },
  });

  const playbook = await prisma.playbook.create({
    data: {
      name: "Standard first mile",
      slug: "standard-first-mile",
      audience: "B2B customer teams",
      summary:
        "Kickoff, access, training, and go-live, in that order. A thirty-day review comes after go-live and does not count toward progress.",
      active: true,
      steps: {
        create: [
          {
            title: "Kickoff call",
            stationKey: "kickoff",
            detail: "Agree the sponsor, the success measure, and the date of the first working session.",
            sortOrder: 1,
            required: true,
            dueOffsetDays: 0,
          },
          {
            title: "Access granted",
            stationKey: "access",
            detail: "Sandbox or production access is in the sponsor's hands, including any security review.",
            sortOrder: 2,
            required: true,
            dueOffsetDays: 4,
          },
          {
            title: "Training session",
            stationKey: "training",
            detail: "The people who will operate the product have finished the working session.",
            sortOrder: 3,
            required: true,
            dueOffsetDays: 11,
          },
          {
            title: "Go-live",
            stationKey: "golive",
            detail: "One real transaction is recorded. The account can move to live.",
            sortOrder: 4,
            required: true,
            dueOffsetDays: 21,
          },
          {
            title: "Thirty-day review",
            stationKey: "review",
            detail: "Optional look-back after go-live. It does not change the progress percent.",
            sortOrder: 5,
            required: false,
            dueOffsetDays: 30,
          },
        ],
      },
    },
    include: { steps: true },
  });

  const template = Object.fromEntries(playbook.steps.map((step) => [step.stationKey, step]));

  async function openAccount(input: {
    company: string;
    sponsor: string;
    sponsorEmail: string;
    notes: string;
    startedOn: Date;
    ownerId: string;
    stallFlagged: boolean;
    steps: {
      key: string;
      status: string;
      dueOn: Date;
      doneAt?: Date | null;
      note?: string;
    }[];
  }) {
    return prisma.account.create({
      data: {
        company: input.company,
        sponsor: input.sponsor,
        sponsorEmail: input.sponsorEmail,
        notes: input.notes,
        startedOn: input.startedOn,
        ownerId: input.ownerId,
        playbookId: playbook.id,
        stallFlagged: input.stallFlagged,
        steps: {
          create: input.steps.map((step) => {
            const source = template[step.key];
            return {
              playbookStepId: source.id,
              title: source.title,
              stationKey: source.stationKey,
              detail: source.detail,
              sortOrder: source.sortOrder,
              required: source.required,
              status: step.status,
              dueOn: step.dueOn,
              doneAt: step.doneAt ?? null,
              note: step.note || "",
            };
          }),
        },
      },
    });
  }

  const northwind = await openAccount({
    company: "Northwind Goods",
    sponsor: "Mara Ellison",
    sponsorEmail: "mara.ellison@northwindgoods.test",
    notes: "Wholesale catalog. Kickoff is booked and not yet held.",
    startedOn: utc(0),
    ownerId: admin.id,
    stallFlagged: false,
    steps: [
      { key: "kickoff", status: "doing", dueOn: utc(2), note: "Agenda sent. Success measure is first repeat order." },
      { key: "access", status: "todo", dueOn: utc(7) },
      { key: "training", status: "todo", dueOn: utc(14) },
      { key: "golive", status: "todo", dueOn: utc(24) },
      { key: "review", status: "todo", dueOn: utc(35) },
    ],
  });

  const harbor = await openAccount({
    company: "Harbor Clinic",
    sponsor: "Evan Brooks",
    sponsorEmail: "evan.brooks@harborclinic.test",
    notes: "Access cleared by the privacy officer. Training is the open required step.",
    startedOn: utc(-16),
    ownerId: staff.id,
    stallFlagged: false,
    steps: [
      { key: "kickoff", status: "done", dueOn: utc(-16), doneAt: utc(-15) },
      { key: "access", status: "done", dueOn: utc(-8), doneAt: utc(-7), note: "Front desk and two nurses can sign in." },
      { key: "training", status: "doing", dueOn: utc(4), note: "Session is Thursday with the charge nurse." },
      { key: "golive", status: "todo", dueOn: utc(12) },
      { key: "review", status: "todo", dueOn: utc(30) },
    ],
  });

  const lumen = await openAccount({
    company: "Lumen Freight",
    sponsor: "Chris Adeyemi",
    sponsorEmail: "chris.adeyemi@lumenfreight.test",
    notes: "Security review missed the access date. This is the stalled account.",
    startedOn: utc(-12),
    ownerId: staff.id,
    stallFlagged: true,
    steps: [
      { key: "kickoff", status: "done", dueOn: utc(-12), doneAt: utc(-11) },
      { key: "access", status: "doing", dueOn: utc(-2), note: "Waiting on the customer's security group." },
      { key: "training", status: "todo", dueOn: utc(6) },
      { key: "golive", status: "todo", dueOn: utc(16) },
      { key: "review", status: "todo", dueOn: utc(28) },
    ],
  });

  await openAccount({
    company: "Fieldnote Studio",
    sponsor: "June Park",
    sponsorEmail: "june.park@fieldnotestudio.test",
    notes: "Training is finished. Go-live is the first live client brief.",
    startedOn: utc(-24),
    ownerId: admin.id,
    stallFlagged: false,
    steps: [
      { key: "kickoff", status: "done", dueOn: utc(-24), doneAt: utc(-23) },
      { key: "access", status: "done", dueOn: utc(-14), doneAt: utc(-13) },
      { key: "training", status: "done", dueOn: utc(-6), doneAt: utc(-5) },
      { key: "golive", status: "doing", dueOn: utc(2), note: "First brief is scheduled." },
      { key: "review", status: "todo", dueOn: utc(18) },
    ],
  });

  await prisma.notification.create({
    data: {
      userId: staff.id,
      title: "Lumen Freight is stalled",
      body: "A required step is older than its due date: Access granted. Compared with today's UTC date.",
      href: `/desk/accounts/${lumen.id}`,
    },
  });
  await prisma.notification.create({
    data: {
      userId: admin.id,
      title: "Harbor Clinic reached training",
      body: "Kickoff and access are done. Training is the open required step and is still inside its due date.",
      href: `/desk/accounts/${harbor.id}`,
      read: true,
    },
  });

  await prisma.setting.createMany({
    data: [
      { key: "stallWatchEnabled", value: "true" },
      { key: "orgName", value: "Firstmile" },
      {
        key: "deskNote",
        value: "Due dates are UTC calendar days. A required step stalls when its due date is before today and it is not done.",
      },
    ],
  });

  await prisma.blogPost.createMany({
    data: [
      {
        slug: "progress-is-required-work",
        title: "Progress is required work, not meetings held",
        excerpt: "Two finished required steps out of four is 50 percent, even when the optional review is still blank.",
        content:
          "A customer team can fill a week with calls and still be early in the playbook. Firstmile ignores that noise. The percent is completed required steps divided by required steps.\n\nKickoff done, access done, training open, go-live open, and an optional thirty-day review still blank is 2 divided by 4. That is 50 percent. The review never enters the fraction.\n\nThe stage name is the first required step that is not done. In that example the account sits in training, which is the honest place to talk about it in a Monday meeting.",
        published: true,
        publishedAt: utc(-6),
        authorId: admin.id,
      },
      {
        slug: "a-stall-is-a-date",
        title: "A stall is a date, not a feeling",
        excerpt: "The account stalls when a required step is still open after its due date. Due today is still on time.",
        content:
          "Teams call an account stalled when the sponsor goes quiet. That is a mood. Firstmile uses the due date on the step.\n\nCompare that date with the start of today in UTC. If the due date is earlier, the step is required, and the status is anything other than done, the account is stalled. Blocked counts. In motion counts. Done does not, even if the work finished late.\n\nA step due today is not stalled yet. The morning after the due date, it is. The ONBOARD_STALL job can tell the owner inside the desk. It does not send email.",
        published: true,
        publishedAt: utc(-3),
        authorId: admin.id,
      },
      {
        slug: "train-the-operator",
        title: "Train the operator, then go live",
        excerpt: "Access before training, and training before the first real transaction. The order is the whole playbook.",
        content:
          "Go-live dates slip when training is booked for the sponsor who bought the product and not for the person who will use it. The station exists so that mistake is visible.\n\nAccess is the step that waits on a security review. Leaving it in motion past the due date stalls the account on purpose, so the training date is not treated as real until the login exists.\n\nGo-live is one recorded transaction, not a slide that says launch. After that, the thirty-day review can wait. It is optional, and the account is already live.",
        published: true,
        publishedAt: utc(-1),
        authorId: admin.id,
      },
    ],
  });

  await prisma.testimonial.createMany({
    data: [
      {
        quote: "We used to discover a late access request in the Monday meeting. The lane shows it the morning the due date passes.",
        author: "Amira Solano",
        role: "Head of onboarding",
        company: "Brightharbor",
        published: true,
      },
      {
        quote: "Progress stopped meaning how many calls we held. Two of four required steps is a number I can defend.",
        author: "Jonas Feld",
        role: "Customer operations",
        company: "Kiln & Co",
        published: true,
      },
      {
        quote: "The stall notice stays on the desk. I did not want another mailbox for work we already track.",
        author: "Helen Cho",
        role: "Director of implementation",
        company: "Paperlane",
        published: true,
      },
    ],
  });

  await prisma.pricingPlan.createMany({
    data: [
      {
        name: "Marker",
        slug: "marker",
        priceCents: 0,
        interval: "month",
        description: "One playbook and a handful of accounts for a team trying the order.",
        features: "One active playbook\nProgress from required steps\nStall dates on the desk\nNo outbound email",
        highlighted: false,
        active: true,
        sortOrder: 1,
      },
      {
        name: "Station",
        slug: "station",
        priceCents: 8900,
        interval: "month",
        description: "The usual desk for a customer team with several owners.",
        features: "Unlimited accounts\nONBOARD_STALL notices\nCSV export\nRoles for admin, staff, and sponsors",
        highlighted: true,
        active: true,
        sortOrder: 2,
      },
      {
        name: "Convoy",
        slug: "convoy",
        priceCents: 24000,
        interval: "month",
        description: "The same rules, with audit history and a named owner for the chart room.",
        features: "Everything in Station\nAudit log retention on this desk\nMedia library\nA named admin for roles",
        highlighted: false,
        active: true,
        sortOrder: 3,
      },
    ],
  });

  await prisma.mediaAsset.createMany({
    data: [
      { filename: "kickoff.svg", mimeType: "image/svg+xml", sizeBytes: 380, url: "/media/kickoff.svg", alt: "Teal block and a clock for the kickoff station", uploadedById: admin.id },
      { filename: "access.svg", mimeType: "image/svg+xml", sizeBytes: 360, url: "/media/access.svg", alt: "A lock on sand for the access station", uploadedById: admin.id },
      { filename: "training.svg", mimeType: "image/svg+xml", sizeBytes: 340, url: "/media/training.svg", alt: "A board on teal for the training station", uploadedById: staff.id },
      { filename: "golive.svg", mimeType: "image/svg+xml", sizeBytes: 400, url: "/media/golive.svg", alt: "A path ending in a dot for go-live", uploadedById: staff.id },
    ],
  });

  await prisma.contactMessage.create({
    data: {
      name: "Leah Ortiz",
      email: "leah.ortiz@kiln.test",
      company: "Kiln & Co",
      topic: "stall",
      message: "We want the stall rule explained to a new owner before we add a second playbook. Please leave a note on the desk rather than emailing the team.",
      status: "new",
      assigneeId: staff.id,
    },
  });

  await prisma.auditLog.createMany({
    data: [
      {
        userId: admin.id,
        action: "seed.bootstrap",
        entityType: "Playbook",
        entityId: playbook.id,
        meta: JSON.stringify({ accounts: 4, stalled: "Lumen Freight" }),
      },
      {
        userId: staff.id,
        action: "account.step",
        entityType: "Account",
        entityId: lumen.id,
        meta: JSON.stringify({ company: "Lumen Freight", step: "Access granted", status: "doing" }),
      },
      {
        userId: admin.id,
        action: "account.create",
        entityType: "Account",
        entityId: northwind.id,
        meta: JSON.stringify({ company: "Northwind Goods" }),
      },
    ],
  });

  await prisma.job.create({
    data: {
      type: "ONBOARD_STALL",
      status: "completed",
      attempts: 1,
      payload: JSON.stringify({ requestedBy: admin.id, source: "seed" }),
      result: JSON.stringify({
        message: "Flagged 1 of 4 account(s). Lumen Freight: Access granted.",
      }),
    },
  });

  console.log("Seeded Firstmile: 1 playbook, 4 accounts, 1 stalled (Lumen Freight).");
}

main()
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
