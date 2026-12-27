import type { Metadata } from "next";
import Link from "next/link";
import { PageHead, Section } from "@/components/Bits";
import { REPO } from "@/lib/site";

export const metadata: Metadata = { title: "Projects", description: "InsightOS, droplet video analysis at CSIR-CMERI, and an autonomous robot." };

export default function Projects() {
  return (
    <>
      <PageHead title="Projects" />
      <Section title="InsightOS">
        <p>An analytics and churn platform for an online shop, from a million raw sales rows to SQL Server, a tested model, an API and an assistant.</p>
        <p className="tools">Python, scikit-learn, SQL Server, FastAPI, Docker, MLflow, LangGraph</p>
        <p className="next"><Link href="/insightos">Read the case study</Link> <a href={REPO}>Code on GitHub</a></p>
      </Section>
      <Section title="Droplet video analysis">
        <p>
          My final-year project, with CSIR-CMERI. In wire arc additive manufacturing, metal parts are built
          up from molten droplets, and how each droplet moves affects quality.
        </p>
        <p>
          I worked on video shot at 6,400 frames per second: finding the edge of each droplet automatically,
          then measuring its movement, size and volume for statistical analysis.
        </p>
        <p className="tools">Python, deep learning, computer vision, Pandas, NumPy</p>
      </Section>
      <Section title="Autonomous robot">
        <p>
          At NIT Durgapur I programmed a robot to plan its path and avoid obstacles using infrared and
          ultrasonic sensors, and tuned when each sensor should react.
        </p>
        <p className="tools">Arduino, C++, sensors</p>
      </Section>
    </>
  );
}
