import { useState } from "react";
import { createRoot } from "react-dom/client";
import { Switch } from "../ui/free/switch/switch";
import { ActionSwap } from "../ui/free/action-swap/action-swap";
import { Accordion } from "../ui/free/accordion/accordion";
import { ActionButton } from "../ui/free/action-button/action-button";
import "./style.css";

function Example() {
  const [following, follow] = useState(false);
  const [digest, subscribe] = useState(true);
  const [saved, save] = useState("");
  return (
    <main>
      <a href="https://uileap.dev">UILeap</a>
      <h1>Release updates</h1>
      <p>Follow the project and choose which updates to receive.</p>
      <section aria-label="Preferences">
        <div>
          <strong>UILeap</strong>
          <ActionSwap value={following} onChange={follow} />
        </div>
        <div>
          <Switch
            label="Weekly digest"
            checked={digest}
            onCheckedChange={subscribe}
          />
        </div>
        <div>
          <ActionButton
            label="Save preferences"
            onAction={async () => {
              await new Promise((resolve) => setTimeout(resolve, 600));
              save(digest ? "Weekly digest on" : "Weekly digest off");
            }}
          />
          <output>{saved}</output>
        </div>
      </section>
      <Accordion
        defaultOpen={-1}
        items={[
          {
            title: "What gets saved?",
            content:
              "This example keeps your choices in memory and sends no email.",
          },
          {
            title: "Can I customize the controls?",
            content: "Edit the local source and keep the MIT notice.",
          },
        ]}
      />
    </main>
  );
}
createRoot(document.getElementById("root")!).render(<Example />);
