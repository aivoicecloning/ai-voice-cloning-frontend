import { createTranslatedPage } from "@/app/_shell/translated-legal-page";

const page = createTranslatedPage("acceptableUse");

export const generateStaticParams = page.generateStaticParams;
export const generateMetadata = page.generateMetadata;
export default page.Page;
