/* Shared lookup tables. Class names are written out in full so Tailwind can find them. */

export const CATEGORIES = {
  assignment: { label: "Assignment", emoji: "📝" },
  exam: { label: "Exam", emoji: "🎓" },
  quiz: { label: "Quiz", emoji: "✏️" },
  lab: { label: "Lab", emoji: "🧪" },
  project: { label: "Project", emoji: "🚀" },
  personal: { label: "Personal", emoji: "🌱" },
};

export const PRIORITIES = {
  low: { label: "Low", dot: "bg-mint-400", chip: "bg-mint-50 text-mint-700" },
  medium: { label: "Medium", dot: "bg-peach-400", chip: "bg-peach-50 text-peach-700" },
  high: { label: "High", dot: "bg-coral-400", chip: "bg-coral-50 text-coral-700" },
};
export const PRIORITY_RANK = { high: 0, medium: 1, low: 2 };

export const STATUSES = {
  todo: { label: "To do", dot: "bg-cloud-400", soft: "bg-cloud-50" },
  doing: { label: "In progress", dot: "bg-peach-400", soft: "bg-peach-50" },
  done: { label: "Done", dot: "bg-mint-400", soft: "bg-mint-50" },
};

export const COURSE_COLORS = {
  lav: { name: "Lavender", dot: "bg-lav-400", soft: "bg-lav-50", chip: "bg-lav-100 text-lav-700", text: "text-lav-700", bar: "bg-lav-400", border: "border-lav-400" },
  blush: { name: "Blush", dot: "bg-blush-400", soft: "bg-blush-50", chip: "bg-blush-100 text-blush-700", text: "text-blush-700", bar: "bg-blush-400", border: "border-blush-400" },
  peach: { name: "Peach", dot: "bg-peach-400", soft: "bg-peach-50", chip: "bg-peach-100 text-peach-700", text: "text-peach-700", bar: "bg-peach-400", border: "border-peach-400" },
  mint: { name: "Mint", dot: "bg-mint-400", soft: "bg-mint-50", chip: "bg-mint-100 text-mint-700", text: "text-mint-700", bar: "bg-mint-400", border: "border-mint-400" },
  cloud: { name: "Sky", dot: "bg-cloud-400", soft: "bg-cloud-50", chip: "bg-cloud-100 text-cloud-700", text: "text-cloud-700", bar: "bg-cloud-400", border: "border-cloud-400" },
  lemon: { name: "Lemon", dot: "bg-lemon-400", soft: "bg-lemon-50", chip: "bg-lemon-100 text-lemon-700", text: "text-lemon-700", bar: "bg-lemon-400", border: "border-lemon-400" },
  coral: { name: "Coral", dot: "bg-coral-400", soft: "bg-coral-50", chip: "bg-coral-100 text-coral-700", text: "text-coral-700", bar: "bg-coral-400", border: "border-coral-400" },
  teal: { name: "Teal", dot: "bg-teal-400", soft: "bg-teal-50", chip: "bg-teal-100 text-teal-700", text: "text-teal-700", bar: "bg-teal-400", border: "border-teal-400" },
};

export const NO_COURSE_COLOR = {
  dot: "bg-base-300", soft: "bg-base-200", chip: "bg-base-200 text-muted", text: "text-muted", bar: "bg-base-300", border: "border-base-300",
};

export const colorOf = (course) => (course ? COURSE_COLORS[course.color] || COURSE_COLORS.lav : NO_COURSE_COLOR);

export const LIMITS = { title: 100, description: 500, courseName: 40, courseCode: 12, subtaskText: 80, subtasks: 15 };

export const STUDY_TIPS = [
  "Break big assignments into small subtasks – tiny wins add up.",
  "Try one 25-minute focus session before checking your phone.",
  "Start the hardest task first while your brain is fresh.",
  "Review lecture notes within 24 hours to remember them better.",
  "Plan tomorrow tonight: pick your top 3 tasks.",
  "Drink water and take a short walk between focus sessions.",
  "Teaching a friend is one of the best ways to revise.",
];

export const DEFAULT_PREFS = { dailyGoal: 3, focusMin: 25, shortMin: 5, longMin: 15 };
