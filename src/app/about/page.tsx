import type { Metadata } from "next";
import Link from "next/link";
import { PageHead, Section } from "@/components/Bits";

export const metadata: Metadata = { title: "About", description: "Experience, education and skills of Sourasish Paul." };

export default function About() {
  return (
    <>
      <PageHead title="About">
        <p>I trained as a mechanical engineer and now work in software at TCS, with a focus on machine learning and data. I live in Kolkata.</p>
      </PageHead>
      <Section title="Experience">
        <div className="entry">
          <h3>Tata Consultancy Services</h3>
          <p className="when">Assistant System Engineer, July 2026 to present</p>
          <ul>
            <li>Work on implementation tasks for a project using machine learning and agentic AI</li>
            <li>Trained in business analysis and the Internet of Things</li>
            <li>Hands-on practice deploying a backend on AWS during training</li>
          </ul>
        </div>
        <div className="entry">
          <h3>Team NDORS, BAJA SAE</h3>
          <p className="when">Lead Powertrain Engineer, NIT Durgapur</p>
          <p>Led testing, simulation and performance analysis of the vehicle&apos;s engine and transmission.</p>
        </div>
      </Section>
      <Section title="Education">
        <div className="entry">
          <h3>Data Science and Artificial Intelligence</h3>
          <p className="when">iHUB IIT Roorkee and Intellipaat, January 2026 to present</p>
        </div>
        <div className="entry">
          <h3>B.Tech, Mechanical Engineering</h3>
          <p className="when">NIT Durgapur, 2021 to 2025</p>
        </div>
      </Section>
      <Section title="Skills">
        <dl className="status">
          <dt>Data</dt><dd>Python, SQL, Pandas, NumPy</dd>
          <dt>Machine learning</dt><dd>Regression, classification, clustering, feature engineering, model evaluation</dd>
          <dt>Analytics</dt><dd>SQL Server, data modelling, Power BI, DAX</dd>
          <dt>Applied AI</dt><dd>LangChain, LangGraph</dd>
          <dt>Tools</dt><dd>FastAPI, Git, Google Cloud, BigQuery, AWS (training)</dd>
        </dl>
        <p>To see several of these in use, start with <Link href="/insightos">InsightOS</Link>.</p>
      </Section>
    </>
  );
}
