import { MagazineListPage } from "@/components/magazine/MagazineListPage";

export const revalidate = 60;

export default function MagazineCulturePage() {
  return <MagazineListPage category="culture" />;
}
