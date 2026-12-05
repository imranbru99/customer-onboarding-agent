# Firstmile

Firstmile is a customer onboarding desk. A company runs each account through an ordered playbook: kickoff, access, training, and go-live. Progress is completed required steps divided by required steps. A required step older than its due date stalls the account. Notices stay on the desk. The app does not send email.

Website: https://imrandev.bd

## Stack

Next.js 15, TypeScript, Tailwind CSS, Prisma, SQLite, bcryptjs, and jose for session cookies. Roles and permissions gate the desk. A Job table runs `ONBOARD_STALL`.

## Run

```bash
npm install
npx prisma db push
npm run db:seed
npm run dev
```

`npm run jobs` processes the queue. `npm run check` confirms the progress math and the seeded stall.

## Sign in

| Email | Password | Can do |
| --- | --- | --- |
| admin@firstmile.test | Admin12345! | Everything, including roles and user deletion |
| staff@firstmile.test | Staff12345! | Desk, chart room, content, jobs. Cannot edit roles or delete users |
| user@firstmile.test | User12345! | Read the lanes and their own notices |

## Rules

- Progress = required steps marked done / required steps. Optional steps stay out of the fraction. With no required steps, progress is 100%.
- Stage is the first required step that is not done. When every required step is done, the stage is live.
- A step stalls when it is required, not done, and its due date is before today's UTC date. Due today is still on time.
- `stallWatchEnabled` gates the `ONBOARD_STALL` job. When the flag is off, the job does not flag accounts. The desk still shows the date check.
- The job writes an in-app notice for the account owner. It does not send email.
- Staff cannot edit role permissions and cannot delete users. Those actions are rejected on the server.

The seed loads one playbook and four accounts. Lumen Freight is the stalled account because Access granted is required, still in motion, and due before today.

## Contact

Imran Ahmed  
Email: me@imrandev.bd  
GitHub: https://github.com/imranbru99
