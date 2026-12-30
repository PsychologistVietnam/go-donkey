import { useSiteCopy } from "../../routing/useSiteCopy";
import { Link, useParams } from "react-router-dom";
import { getLocalizedPath } from "../../routing/paths";
import NotFound from "../not-found/NotFound";
import { teamMembers } from "./teamMembers";
import "./TeamMemberProfile.css";

const personalityIcons = {
  go: "fa-horse-head",
  "jean-louis": "fa-dog",
  "em-oi": "fa-cat",
  merijn: "fa-compass",
  tram: "fa-comments",
};

function TeamMemberProfile() {
  const t = useSiteCopy();
  const { locale, memberSlug } = useParams();
  const memberIndex = teamMembers.findIndex((person) => person.slug === memberSlug);

  if (memberIndex === -1) return <NotFound />;

  const member = teamMembers[memberIndex];
  const profile = member.profile;
  const previous = teamMembers[(memberIndex - 1 + teamMembers.length) % teamMembers.length];
  const next = teamMembers[(memberIndex + 1) % teamMembers.length];
  const teamPath = getLocalizedPath("who-are-we", locale);
  const memberPath = (slug) => getLocalizedPath(`who-are-we/${slug}`, locale);
  const facts = [
    { label: "Full name", value: profile?.fullName ?? member.name, icon: "fa-user" },
    { label: "Age", value: member.age, icon: "fa-calendar-days" },
    { label: "Weight", value: member.weight, icon: "fa-weight-hanging" },
    { label: "Origin", value: profile?.fullOrigin ?? member.origin, icon: "fa-location-dot" },
    ...(profile?.gender ? [{
      label: "Gender",
      value: member.kind === "person" && locale && locale !== "en"
        ? t(`${profile.gender} (person)`)
        : t(profile.gender),
      icon: profile.gender === "Female" ? "fa-venus" : "fa-mars",
    }] : []),
    ...(profile?.occupation ? [{ label: "Occupation", value: profile.occupation, icon: "fa-briefcase" }] : []),
  ];

  return (
    <article className="team-profile" aria-labelledby="team-profile-name">
      <div className="team-profile__inner">
        <nav className="team-profile__navigation" aria-label={t("Team member navigation")}>
          <Link className="team-profile__back" to={teamPath}>
            <i className="fa-solid fa-arrow-left" aria-hidden="true" />
            <i className="fa-solid fa-horse" aria-hidden="true" />
            <span>{t("Our Team")}</span>
          </Link>
          <div className="team-profile__navigation-members">
            <Link to={memberPath(previous.slug)} aria-label={t("Previous member: {name}", { name: previous.name })}>
              <i className="fa-solid fa-arrow-left" aria-hidden="true" />{" " + t("Previous Member")}</Link>
            <Link to={memberPath(next.slug)} aria-label={t("Next member: {name}", { name: next.name })}>{t("Next Member") + " "}<i className="fa-solid fa-arrow-right" aria-hidden="true" />
            </Link>
          </div>
        </nav>

        <div className="team-profile__overview">
          <figure className="team-profile__portrait">
            <img
              className={member.zoomPortrait ? "team-profile__portrait-zoomed" : undefined}
              src={member.image}
              alt={member.imageAlt ? t(member.imageAlt) : t("Portrait of {name}", { name: member.name })}
              style={member.imagePosition ? { objectPosition: member.imagePosition } : undefined}
              decoding="async"
            />
          </figure>

          <div className="team-profile__identity">
            <h1 id="team-profile-name">{member.name}</h1>
            {profile?.subtitle && (
              <p className="team-profile__subtitle">
                <i className={`fa-solid ${member.kind === "person" ? "fa-person-walking" : "fa-paw"}`} aria-hidden="true" /> {t(profile.subtitle)}
              </p>
            )}
            <dl className="team-profile__facts">
              {facts.map(({ label, value, icon }) => (
                <div className="team-profile__fact" key={label}>
                  <dt><i className={`fa-solid ${icon}`} aria-hidden="true" /> <strong>{t(label)}:</strong></dt>
                  <dd>{t(value)}</dd>
                </div>
              ))}
            </dl>
          </div>

          <aside className="team-profile__introduction">
            <h2><i className="fa-solid fa-heart" aria-hidden="true" /> {profile?.introductionTitle ? t(profile.introductionTitle) : t("More about {name}", { name: member.name })}</h2>
            {profile?.introduction ? profile.introduction.map((paragraph) => <p key={paragraph}>{t(paragraph)}</p>) : <p>{t("We will share this team member’s story here soon.")}</p>}
          </aside>
        </div>

        <div className="team-profile__stories">
          <section className="team-profile__story" aria-labelledby="team-profile-story-title">
            <h2 id="team-profile-story-title"><i className="fa-solid fa-book-open" aria-hidden="true" /> {profile?.storyTitle ? t(profile.storyTitle) : t("{name}’s Story", { name: member.name })}</h2>
            {profile?.story ? profile.story.map((paragraph) => <p key={paragraph}>{t(paragraph)}</p>) : <p>{t("More about") + " "}{member.name}{" " + t("will be added here soon.")}</p>}
          </section>

          <section className="team-profile__personality" aria-labelledby="team-profile-personality-title">
            <i className={`team-profile__personality-art fa-solid ${personalityIcons[member.slug] ?? "fa-leaf"}`} aria-hidden="true" />
            <h2 id="team-profile-personality-title"><i className="fa-solid fa-star" aria-hidden="true" />{" " + t("Personality")}</h2>
            {profile?.personality ? (
              <ul>
                {profile.personality.map((trait) => <li key={trait}><i className="fa-solid fa-check" aria-hidden="true" /> {t(trait)}</li>)}
              </ul>
            ) : <p>{t("Personality details are coming soon.")}</p>}
          </section>
        </div>

        <section className="team-profile__lifestyle" aria-labelledby="team-profile-lifestyle-title">
          <h2 id="team-profile-lifestyle-title"><i className="fa-solid fa-leaf" aria-hidden="true" />{" " + t("Lifestyle")}</h2>
          {profile?.lifestyle ? (
            <div className="team-profile__lifestyle-grid">
              {profile.lifestyle.map(({ title, icon, text }) => (
                <div className="team-profile__lifestyle-item" key={title}>
                  <h3><i className={`fa-solid ${icon}`} aria-hidden="true" /> {t(title)}</h3>
                  <p>{t(text)}</p>
                </div>
              ))}
            </div>
          ) : <p>{t("Daily life and care details will be added here soon.")}</p>}
        </section>

        {profile?.gallery ? (
          <div className="team-profile__gallery" role="group" aria-label={t("{name} photo gallery", { name: member.name })}>
            {profile.gallery.map(({ src, alt, imagePosition }) => (
              <img
                src={src}
                alt={t(alt)}
                key={src}
                loading="lazy"
                decoding="async"
                style={imagePosition ? { objectPosition: imagePosition } : undefined}
              />
            ))}
          </div>
        ) : (
          <p className="team-profile__gallery-pending">{t("More photos of") + " "}{member.name}{" " + t("are coming soon.")}</p>
        )}
      </div>
    </article>
  );
}

export default TeamMemberProfile;
