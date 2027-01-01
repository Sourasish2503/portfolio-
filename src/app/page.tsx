import Link from "next/link";
import ChurnDemo from "@/components/ChurnDemo";
import { Results, RoleList, Section } from "@/components/Bits";
import { int } from "@/lib/format";
import { data, me } from "@/lib/site";

export default function Home() {
  return (
    <>
      <header className="hero">
        <h1>{me.name}<br />{me.role}</h1>
        <p className="lead">
          I work at TCS and build data projects from raw files to tested models. This one is running
          in your browser. It predicts which customers of an online shop are about to stop buying.
        </p>
      </header>

      <ChurnDemo />
      <p className="after-demo">
        This is the actual model from InsightOS, trained on UK online retail sales from 2009 to 2011.
        The dots are {int(data.model.testCustomers)} customers from a later date than any it was trained on.
      </p>

      <Section title="InsightOS">
        <p>
          The churn model is one part of InsightOS, my main project. It takes a million rows of shop
          sales, cleans them, loads them into SQL Server, reports on them in Power BI, and predicts who will leave and why. An assistant answers questions
          about the results.
        </p>
        <Results />
        <p>
          The simple rule is &ldquo;no order in 90 days&rdquo;. The model beats it, but not by much, and
          the case study explains why that is still useful.
        </p>
        <p className="next"><Link href="/insightos">Read the InsightOS case study</Link></p>
      </Section>

      <Section title="Short on time?">
        <p>Pick the role closest to yours for the relevant work on one page.</p>
        <RoleList />
      </Section>

      <Section title="Earlier work">
        <p>
          At CSIR-CMERI I measured droplets in welding video shot at 6,400 frames per second. At NIT
          Durgapur I programmed a robot to find its own way around obstacles.
        </p>
        <p className="next"><Link href="/projects">See all projects</Link></p>
      </Section>
    </>
  );
}
