import { useSiteCopy } from "../../routing/useSiteCopy";
import PagePlaceholder from "../PagePlaceholder";

function About() {
  const t = useSiteCopy();
  return (
    <PagePlaceholder
      label={t("ABOUT US")}
      title={t("About Go Donkey")}
      description={t("Discover the people, purpose and story behind Go Donkey.")}
    />
  );
}

export default About;
