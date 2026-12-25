import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Code Input",
  description:
    "Boxes for a 4 or 6 digit code. Digits pop in, a wrong code shakes and a right one is confirmed.",
  category: "Inputs",
  tags: [
    "otp",
    "one time code",
    "one time password",
    "verification code",
    "pin",
    "2fa",
    "two factor",
    "sms",
    "authenticator",
    "digits",
    "verify phone",
  ],
  whenToUse: [
    "A code sent by text or email, or read from an authenticator app.",
    "A short numeric PIN that may be seen on screen.",
  ],
  whenNotToUse: [
    "Codes with letters, such as a discount code. Use Text Field.",
    "Amounts and other numbers. Use Number Stepper.",
  ],
  notes: [
    "It is one real input under the boxes, so pasting 418-902 works, and phones offer the code from a text message.",
    "Check the code in onComplete, then set error or confirmed. Clear error in onValueChange, so the same message can show again.",
  ],
  version: "1.0.2",
  added: "2026-12-25",
  updated: "2026-12-26",
  options: {
    length: {
      type: "select",
      label: "Digits",
      values: ["4", "6"],
      default: "6",
    },
  },
});
