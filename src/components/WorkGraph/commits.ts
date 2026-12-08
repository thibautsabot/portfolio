import { career, profile, type Role } from "@/content";

// The career as a `git log --graph`: main is the job history, and the epitech branch runs beside it from 2012
// until it merges back with the master's degree.

export type MainSegment = "full" | "fromDot" | "toDot";
export type BranchSegment = "none" | "full" | "mergeIn" | "forkFromDot";
export type Commit = {
  id: string;
  lane: 0 | 1;
  main: MainSegment;
  branch: BranchSegment;
  hash: string;
  refs?: { kind: "head" | "tag" | "branch"; label: string }[];
  title: string;
  role?: string;
  when: string;
  summary: string;
  more?: string[];
  tags?: string[];
  url?: string;
  logo?: string;
  minor?: boolean;
};

const { qonto, leboncoinLead, leboncoinDeveloper, matters, edenbeat, grandLyon } = career;

const fromJob = (job: Role) => ({
  title: job.company,
  role: job.title,
  when: job.period,
  summary: job.points[0],
  more: job.points.slice(1),
  tags: job.tags,
  url: job.url,
  logo: job.logo,
});

export const COMMITS: Commit[] = [
  {
    id: "qonto",
    lane: 0,
    main: "fromDot",
    branch: "none",
    hash: "9f6ad3c",
    refs: [{ kind: "head", label: "HEAD → main" }],
    ...fromJob(qonto),
  },
  {
    id: "lead",
    lane: 0,
    main: "full",
    branch: "none",
    hash: "c1e1853",
    refs: [{ kind: "tag", label: "lead" }],
    ...fromJob(leboncoinLead),
  },
  { id: "dev", lane: 0, main: "full", branch: "none", hash: "fd5f8af", ...fromJob(leboncoinDeveloper) },
  {
    id: "epitech",
    lane: 0,
    main: "full",
    branch: "mergeIn",
    hash: "c714adc",
    refs: [
      { kind: "branch", label: "epitech" },
      { kind: "tag", label: "masters-degree" },
    ],
    title: profile.education.school,
    logo: "/logos/epitech.jpg",
    role: profile.education.degree,
    when: "2012 – 2017",
    summary: "Studied in parallel with my first jobs and co-founding EdenBeat.",
    more: ["Assistant teacher during my BAC+5.", "Treasurer of the student union (BDE)."],
  },
  { id: "matters", lane: 0, main: "full", branch: "full", hash: "5c293d4", ...fromJob(matters) },
  {
    id: "edenbeat",
    lane: 0,
    main: "full",
    branch: "full",
    hash: "e7a99c6",
    ...fromJob(edenbeat),
    role: "Co-founder, developer",
  },
  {
    id: "lyon",
    lane: 0,
    main: "full",
    branch: "full",
    hash: "8f39c93",
    refs: [{ kind: "tag", label: "first-job" }],
    ...fromJob(grandLyon),
  },
  {
    id: "init",
    lane: 0,
    main: "toDot",
    branch: "forkFromDot",
    hash: "778f72d",
    title: "Initial commit",
    when: "2012",
    summary: `Building computers out of spare parts, writing tutorials for my forum with thousands of members, making math programs for my calculator, designing map for online video games, ... Then I enrolled at ${profile.education.school} and branched off to study.`,
    minor: true,
  },
];
