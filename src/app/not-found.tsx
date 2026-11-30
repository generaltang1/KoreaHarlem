import { ErrorScreen } from "@/components/ui/ErrorScreen";

export default function NotFound() {
  return (
    <>
      <main>
        <ErrorScreen variant="404" />
      </main>
    </>
  );
}
