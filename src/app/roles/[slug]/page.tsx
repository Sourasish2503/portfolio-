import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHead, RoleList, Section } from "@/components/Bits";
import { roles } from "@/lib/roles";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => roles.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const role = roles.find((r) => r.slug === slug)!;
  return { title: role.title, description: role.question };
}

export default async function RolePage({ params }: Props) {
  const { slug } = await params;
  const role = roles.find((r) => r.slug === slug);
  if (!role) notFound();
  return (
    <>
      <PageHead title={role.title}><p>{role.question}</p></PageHead>
      <Section title="From InsightOS">
        <dl className="points">
          {role.points.map((p) => (
            <div key={p.title}><dt>{p.title}</dt><dd>{p.text}</dd></div>
          ))}
        </dl>
        <p className="next"><Link href="/insightos">Read the full case study</Link></p>
      </Section>
      <Section title="See the work">
        <ul>{role.links.map((l) => <li key={l.href}><a href={l.href}>{l.label}</a></li>)}</ul>
      </Section>
      <Section title="Not done yet"><p>{role.notYet}</p></Section>
      <Section title="Other roles"><RoleList except={role.slug} /></Section>
    </>
  );
}
