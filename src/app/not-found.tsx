import Link from "next/link";
import { PageHead } from "@/components/Bits";

export default function NotFound() {
  return (
    <PageHead title="This page doesn't exist">
      <p>The address may have changed. <Link href="/">Go to the home page</Link> or open <Link href="/insightos">InsightOS</Link>.</p>
    </PageHead>
  );
}
