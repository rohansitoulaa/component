import { ProgressCard } from "./progress-card";

type Lesson = { title: string; minutes: number };

type CourseProps = {
  name: string;
  lessons: Lesson[];
  finished: number;
  /** How much of the current lesson was watched, from 0 to 1. */
  watched: number;
};

export function Course({ name, lessons, finished, watched }: CourseProps) {
  return (
    <ProgressCard
      title={name}
      steps={lessons.map(({ title, minutes }) => ({
        title,
        detail: `${minutes} min`,
      }))}
      done={finished}
      stepProgress={watched}
      countLabel={(done, total) => `${done} of ${total} lessons`}
      action={<a href="/course/next">Continue</a>}
    />
  );
}
