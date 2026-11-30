import { MagazineListPage } from "@/components/magazine/MagazineListPage";

export const revalidate = 60;

export default function MagazineNewsPage() {
  return <MagazineListPage category="news" />;
}
