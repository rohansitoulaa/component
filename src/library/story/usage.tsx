import { Story } from "./story";

export function About() {
  return (
    <Story
      headingLevel={1}
      title="Josie’s dad kept hay in this yard. She keeps shingles in it."
      paragraphs={[
        "She learned on their own barn, which leaked for a whole winter.",
        "There are two trucks now. If you ring, you get Josie.",
      ]}
      image={<img src="/yard.jpg" alt="The yard, with two trucks in it" />}
      list={[
        { name: "Josie Thackle", text: "Calls and chimneys" },
        { name: "Wes Amaro", text: "Shingles" },
      ]}
    />
  );
}
