"use client";

import { bookings, customer, now, services } from "@/lib/smeech";
import { Button } from "@/library/button/button";
import { DatePicker } from "@/library/date-picker/date-picker";
import { NumberStepper } from "@/library/number-stepper/number-stepper";
import { RadioGroup } from "@/library/radio-group/radio-group";
import { TextArea } from "@/library/text-area/text-area";
import { TextField } from "@/library/text-field/text-field";
import { TimePicker } from "@/library/time-picker/time-picker";
import type { DemoProps } from "@/registry/define";
import type meta from "./meta";
import { StepForm, type FormStep, type StepErrors } from "./step-form";

type Props = DemoProps<typeof meta>;

const wait = (time: number) => new Promise((done) => setTimeout(done, time));

const today = now.slice(0, 10);
const get = (answers: FormData, name: string) =>
  String(answers.get(name) ?? "").trim();
const toDay = (date: string, month?: "long") =>
  date
    ? new Date(`${date}T00:00Z`).toLocaleDateString("en-GB", {
        weekday: "long",
        day: month && "numeric",
        month,
        timeZone: "UTC",
      })
    : "";
const toHour = (time: string) => time.replace(/^0/, "").replace(":00", "");
const getService = (answers: FormData) =>
  services.find(({ id }) => id === get(answers, "service")) ?? services[0];
const isSunday = (date: string) => new Date(`${date}T00:00Z`).getUTCDay() === 0;

/** Bookings other than hers, which this one is. */
const isBusy = (answers: FormData) =>
  bookings.some(
    ({ start, title, person }) =>
      start === `${get(answers, "day")}T${get(answers, "time")}` &&
      person === "Wilf" &&
      title !== customer.name,
  );

const steps: FormStep[] = [
  {
    id: "who",
    name: "Who",
    heading: "Who is it?",
    content: (errors) => (
      <>
        <TextField
          label="Name"
          name="name"
          defaultValue={customer.name}
          required
          autoComplete="off"
          error={errors.name}
        />
        <TextField
          label="Phone"
          name="phone"
          type="tel"
          defaultValue={customer.phone}
          required
          autoComplete="off"
          error={errors.phone}
        />
        <TextField
          label="Address"
          name="address"
          defaultValue={customer.address}
          required
          autoComplete="off"
          error={errors.address}
        />
      </>
    ),
    summary: (answers) => [
      { label: "Name", value: get(answers, "name") },
      { label: "Phone", value: get(answers, "phone") },
      { label: "Address", value: get(answers, "address") },
    ],
  },
  {
    id: "chimney",
    name: "Chimney",
    heading: "Which chimney?",
    content: (errors) => (
      <>
        <RadioGroup
          label="What it needs"
          name="service"
          defaultValue="nest"
          required
          error={errors.service}
          options={services.map(({ id, name, price, hours }) => ({
            value: id,
            label: name,
            hint: `£${price}, ${hours === 1 ? "an hour" : "two hours"}`,
          }))}
        />
        <NumberStepper
          label="Flues"
          name="flues"
          defaultValue={1}
          min={1}
          max={9}
          error={errors.flues}
        />
        <TextArea
          label="For whoever goes"
          name="note"
          hint="A dog, a key, a room to stay out of."
          error={errors.note}
        />
      </>
    ),
    summary: (answers) => [
      {
        label: "Job",
        value: `${getService(answers).name}, £${getService(answers).price}`,
      },
      { label: "Flues", value: get(answers, "flues") },
      { label: "For whoever goes", value: get(answers, "note") },
    ],
  },
  {
    id: "when",
    name: "Day and time",
    heading: "When?",
    content: (errors) => (
      <>
        <DatePicker
          label="Day"
          name="day"
          defaultValue="2027-10-07"
          min={today}
          today={today}
          locale="en-GB"
          isClosed={isSunday}
          required
          error={errors.day}
        />
        <TimePicker
          label="Time"
          name="time"
          defaultValue="09:00"
          min="08:00"
          max="16:00"
          step={60}
          locale="en-GB"
          required
          error={errors.time}
        />
      </>
    ),
    checkingText: "Looking at Wilf’s day",
    async check(answers): Promise<StepErrors | void> {
      if (!get(answers, "day")) return { day: "Pick a day." };
      if (!get(answers, "time")) return { time: "Pick a time." };
      await wait(700);
      if (isBusy(answers)) {
        return { time: "Wilf is on another roof then." };
      }
    },
    summary: (answers) => [
      {
        label: "Day and time",
        value: `${toDay(get(answers, "day"), "long")}, ${get(answers, "time").replace(/^0/, "")}, Wilf, ${getService(answers).hours === 1 ? "an hour" : "two hours"}`,
      },
    ],
  },
];

const slot = (answers: FormData) =>
  `${toDay(get(answers, "day"))} at ${toHour(get(answers, "time"))}`;

export default function Demo({ start, answer, keep }: Props) {
  return (
    <div className="mx-auto max-w-280 px-4 py-8 sm:px-8">
      <StepForm
        key={`${start} ${answer}`}
        title="A new booking"
        steps={steps}
        defaultStep={start === "the last step" ? "review" : undefined}
        onKeep={
          keep
            ? async () => {
                await wait(400);
              }
            : undefined
        }
        onSend={async (answers) => {
          await wait(900);
          if (answer === "doesn't answer") throw new Error("No answer");
          if (
            answer === "has no more room at 9" &&
            get(answers, "time") === "09:00"
          ) {
            return { errors: { time: "Somebody just took 9. Pick another." } };
          }
        }}
        onCheck={async () => {
          await wait(900);
          return "sent";
        }}
        submitLabel={(answers) => `Book ${slot(answers)}`}
        done={(answers) => {
          const name = get(answers, "name").split(" ")[0];
          return (
            <>
              <h2 className="text-2xl/tight font-semibold text-balance wrap-anywhere">
                {slot(answers)} is booked.
              </h2>
              <p className="mt-2 text-pretty wrap-anywhere text-muted-foreground">
                {name} hasn’t had a text yet.
              </p>
              <Button variant="outline" className="mt-6 max-w-full">
                <span className="truncate">Write to {name}</span>
              </Button>
            </>
          );
        }}
      />
    </div>
  );
}
