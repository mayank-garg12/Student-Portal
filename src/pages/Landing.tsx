import { Capabilities } from "../components/product/Capabilities";
import { DashboardDemo } from "../components/product/DashboardDemo";
import { FinalCta } from "../components/product/FinalCta";
import { Hero } from "../components/product/Hero";
import { Trust } from "../components/product/Trust";
import { Understand } from "../components/product/Understand";
import { WorkflowDemo } from "../components/product/WorkflowDemo";
import { Connector } from "../motion/primitives";

/** Product journey: understand → see it working → how it flows → capabilities → trust → action. */
export function Landing() {
  return (
    <main>
      <Hero />
      <Understand />
      <Connector />
      <DashboardDemo />
      <Connector />
      <WorkflowDemo />
      <Connector />
      <Capabilities />
      <Connector />
      <Trust />
      <Connector />
      <FinalCta />
    </main>
  );
}
