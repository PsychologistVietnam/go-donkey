import { useSiteCopy } from "../../routing/useSiteCopy";
import { Link, useLocation } from "react-router-dom";
import { getLanguageFromPath, getLocalizedPath } from "../../routing/paths";
import heroPhoto from "../../assets/images/hope/hero.png";
import heroLogo from "../../assets/images/hope/logo1.png";
import educationPhoto from "../../assets/images/hope/education.jpg";
import communityPhoto from "../../assets/images/hope/team.jpg";
import villageDonkeyPhoto from "../../assets/images/hope/village-donkey.jpg";
import TrailDivider from "../../components/TrailDivider";
import "./Hope.css";

const hopeWebsite = "https://hyvongsong.com/en/";
const hopeDonations = "https://hyvongsong.com/en/donate-2/";
const listeningPhoto = "https://images.pexels.com/photos/7709191/pexels-photo-7709191.jpeg?auto=compress&cs=tinysrgb&w=1200";

const objectives = [
  { icon: "fa-users", title: "Making emotional support accessible", detail: "to everyone." },
  { icon: "fa-clock", title: "Working towards a 24/7 hotline", detail: "available every day of the week." },
  { icon: "fa-bullhorn", title: "Raising awareness", detail: "of mental health throughout Vietnam." },
  { icon: "fa-hand-holding-heart", title: "Reducing the stigma", detail: "surrounding psychological difficulties and suicide." },
  { icon: "fa-heart", title: "Helping people understand", detail: "that asking for support is a sign of strength, not weakness." },
];

const schoolTopics = [
  "Understanding mental health and emotional well-being.",
  "Recognising emotional distress in ourselves and others.",
  "Managing academic and social pressure.",
  "Building healthy coping strategies.",
  "Reducing the stigma surrounding mental health.",
  "Understanding suicide prevention.",
  "Knowing how and where to ask for help.",
  "Introducing students to the HOPE suicide prevention hotline.",
];

const supportUses = [
  "Recruiting and training hotline volunteers.",
  "Providing professional supervision and ongoing volunteer development.",
  "Expanding the hotline's operating hours.",
  "Maintaining reliable communication systems and technology.",
  "Developing educational materials and awareness campaigns.",
  "Supporting mental health education in schools.",
  "Reaching rural and underserved communities.",
  "Improving the long-term accessibility and sustainability of services.",
];

function ExternalLink({ href, children, className = "" }) {
  return <a className={className} href={href} target="_blank" rel="noopener noreferrer">{children}</a>;
}

function Hope() {
  const t = useSiteCopy();
  const { pathname } = useLocation();
  const language = getLanguageFromPath(pathname);
  const journeyPath = getLocalizedPath("journey", language);
  const contactPath = getLocalizedPath("contact-us", language);

  return (
    <article className="hope-page" aria-labelledby="hope-title">
      <header className="hope-page__hero editorial-split editorial-split--bleed">
        <div className="hope-page__hero-copy">
          <h1 id="hope-title">{t("Support Hope")}<span className="hope-page__hero-subtitle">{t("A Free Crisis Hotline for Locals.")}</span>
          </h1>
          <p className="hope-page__hero-lead">{t("Because everyone deserves to be heard. Every life matters.")}</p>
          <p>{t("GoDonkey is more than a walking expedition through Vietnam. Behind every kilometre we walk is a meaningful mission: supporting HOPE, a suicide prevention hotline dedicated to making mental health support more accessible throughout Vietnam.")}</p>
          <strong className="hope-page__hero-close">{t("Together, we want to change that.")}</strong>
          <div className="hope-page__actions">
            <ExternalLink className="hope-page__button" href={hopeDonations}>{t("Donate to HOPE")}</ExternalLink>
            <ExternalLink className="hope-page__text-link" href={hopeWebsite}>{t("Visit the HOPE website")}</ExternalLink>
          </div>
        </div>
        <figure className="hope-page__hero-photo">
          <img src={heroPhoto} alt={t("One person comforting another as they hold hands")} fetchPriority="high" />
          <span className="hope-page__hero-logo" aria-hidden="true">
            <img src={heroLogo} alt="" decoding="async" />
          </span>
        </figure>
      </header>

      <section className="hope-page__intro" aria-labelledby="hope-about-title">
        <div className="hope-page__wrap hope-page__intro-layout editorial-split">
          <div className="hope-page__intro-heading">
            <h2 id="hope-about-title">{t("What Is HOPE?")}</h2>
            <p>{t("Sometimes, having someone who truly listens can make an important difference.")}</p>
          </div>
          <figure className="hope-page__intro-photo">
            <img src={listeningPhoto} alt={t("Asian woman wearing a headset in an office")} loading="lazy" decoding="async" />
          </figure>
          <div className="hope-page__intro-copy">
            <p>{t("Mental health difficulties do not discriminate. They can affect anyone, regardless of age, financial circumstances, education, cultural background or geographical location. Yet access to support is not equally available to everyone.")}</p>
            <p><strong>HOPE</strong>{" " + t("is a suicide prevention initiative in Vietnam, offering a listening ear to people experiencing emotional distress, loneliness, overwhelming difficulties or suicidal thoughts.")}</p>
            <p>{t("Through its hotline and dedicated volunteers, HOPE aims to provide a safe, compassionate and non-judgmental space where people can talk about what they are going through.")}</p>
            <div className="hope-page__actions">
              <div className="hope-page__hotline-note">
                <i className="fa-solid fa-headset" aria-hidden="true" />
                <div>
                  <h3>{t("HOPE Hotline")}</h3>
                  <p>{t("A safe space to talk, listen and find support.")}</p>
                </div>
              </div>
              <ExternalLink className="hope-page__button" href={hopeWebsite}>{t("Learn more about HOPE")}</ExternalLink>
            </div>
          </div>
          <div className="hope-page__objectives">
            <h3>{t("Five Core Objectives")}</h3>
            <ul className="hope-page__objective-list">
              {objectives.map(({ icon, title, detail }) => (
                <li key={title}>
                  <i className={`fa-solid ${icon}`} aria-hidden="true" />
                  <p><strong>{t(title)}</strong> {t(detail)}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="hope-page__dream" aria-labelledby="hope-dream-title">
        <div className="hope-page__dream-layout editorial-split">
          <div className="hope-page__dream-vision">
            <span>{t("Our ambition")}</span>
            <strong>24/7</strong>
            <p>{t("365 days a year.")}<br />{t("Someone to listen.")}</p>
          </div>
          <div className="hope-page__dream-copy">
            <h2 id="hope-dream-title">{t("Our Dream: 24 Hours a Day, 7 Days a Week")}</h2>
            <p>{t("Emotional distress does not follow office hours. For some people, the most difficult moments happen in the middle of the night, when friends and family are asleep and professional services may not be available.")}</p>
            <p>{t("Our ambition is to make the HOPE suicide prevention hotline available around the clock, every single day of the year. To achieve this, we need more trained volunteers, appropriate supervision, reliable technology, financial resources and long-term support.")}</p>
            <p>{t("We believe that financial circumstances should never be the reason someone has nobody to talk to.")}</p>
            <div className="hope-page__service-note" role="note">
              <p><strong>{t("Need support now?")}</strong>{" " + t("The 24/7 service is a goal, not the current operating schedule. Check") + " "}<ExternalLink href={hopeWebsite}>{t("HOPE’s official website")}</ExternalLink>{" " + t("for current hours and contact options. If someone is in immediate danger, contact local emergency services or the nearest hospital.")}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="hope-page__reach editorial-split editorial-split--bleed" aria-labelledby="hope-reach-title">
        <figure className="hope-page__portrait">
          <img src={communityPhoto} alt={t("A HOPE team member spending time with a child at a community activity")} loading="lazy" decoding="async" />
          <figcaption>{t("Photo: HOPE Vietnam")}</figcaption>
        </figure>
        <div>
          <h2 id="hope-reach-title">{t("Reaching the Unreached")}</h2>
          <p>{t("Vietnam has made important progress in mental health awareness. However, many people, particularly those living in rural and remote communities, still experience barriers to accessing appropriate support.")}</p>
          <p>{t("These barriers may include financial difficulties, geographical isolation, language differences, limited awareness and the fear of being judged.")}</p>
          <p>{t("Through our 3,450-kilometre walking expedition, we want to reach beyond the major cities and connect with people who may otherwise have limited opportunities to learn about mental health and available support.")}</p>
          <p>{t("By visiting rural communities and ethnic minority villages, we hope to encourage open conversations, listen to local experiences and introduce people to HOPE.")}</p>
          <p className="hope-page__emphasis">{t("Mental health support should not be a privilege determined by where someone lives or how much money they earn.")}</p>
        </div>
      </section>

      <section className="hope-page__schools" aria-labelledby="hope-schools-title">
        <div className="hope-page__wrap hope-page__schools-inner">
          <div className="hope-page__schools-intro">
            <h2 id="hope-schools-title">{t("Bringing Mental Health Into Schools")}</h2>
            <p>{t("Young people are at the heart of our mission. Academic pressure, family expectations, social isolation, bullying, relationship difficulties and uncertainty about the future can all affect students’ emotional well-being.")}</p>
            <p>{t("Throughout our expedition, we aim to visit schools across Vietnam, particularly those in rural and underserved areas. We offer free educational presentations of approximately one hour for students in Year 10 and above.")}</p>
            <h3>{t("Our school presentations focus on")}</h3>
            <ul className="hope-page__rule-list hope-page__schools-topics">{schoolTopics.map((item) => <li key={item}>{t(item)}</li>)}</ul>
          </div>
          <div>
            <figure className="hope-page__schools-photo">
              <img
                src={educationPhoto}
                width="1254"
                height="956"
                alt={t("HOPE Vietnam representatives in front of an event screen naming the Psychology Science Club at the University of Da Nang")}
                loading="lazy"
                decoding="async"
              />
              <figcaption>{t("HOPE Vietnam with the Psychology Science Club, School of Medicine and Pharmacy, University of Da Nang.")}</figcaption>
            </figure>
            <div className="hope-page__schools-outcome">
              <p>{t("Where possible and appropriate, individual supportive conversations may also be offered in coordination with the school and its safeguarding procedures.")}</p>
              <p>{t("By reaching young people early, we hope to encourage a generation that feels more comfortable discussing mental health, supporting one another and seeking help when needed.")}</p>
              <div className="hope-page__actions">
                <Link className="hope-page__button" to={journeyPath}>{t("Discover our school visits")}</Link>
                <Link className="hope-page__text-link" to={contactPath}>{t("Invite us to your school")}</Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="hope-page__walking hope-page__wrap" aria-labelledby="hope-walking-title">
        <div className="hope-page__walking-copy">
          <h2 id="hope-walking-title">{t("Why Are We Walking?")}</h2>
          <p>{t("We could raise awareness through social media, organise events or run traditional fundraising campaigns. Instead, we have chosen to walk approximately 3,450 kilometres through Vietnam with our donkey.")}</p>
          <p>{t("We want to meet people face to face. We want to listen to their stories, visit their communities and create meaningful connections beyond the digital world.")}</p>
          <p>{t("Our journey provides an opportunity to bring mental health into everyday conversations and draw attention to a subject that is still too often surrounded by silence. Every village we visit, every school presentation we deliver and every conversation we have contributes to our mission.")}</p>
          <p className="hope-page__walking-message">{t("Our donkey may attract attention, but our message is what we hope people will remember.")}</p>
        </div>
        <figure className="hope-page__walking-photo">
          <img src={villageDonkeyPhoto} alt={t("People walking with a donkey along a road in a rural village")} loading="lazy" decoding="async" />
        </figure>
      </section>

      <section className="hope-page__impact" aria-labelledby="hope-impact-title">
        <div className="hope-page__wrap hope-page__impact-layout editorial-split">
          <div>
            <h2 id="hope-impact-title">{t("Where your support makes a difference")}</h2>
            <p>{t("Financial contributions to HOPE help support the development and sustainability of its suicide prevention initiative. Your support can contribute towards:")}</p>
            <p>{t("We are committed to transparency and aim to keep supporters informed about fundraising progress, the allocation of donations and the impact of their contributions.")}</p>
            <strong>{t("No contribution is too small.")}</strong>
          </div>
          <ul className="hope-page__rule-list">{supportUses.map((item) => <li key={item}>{t(item)}</li>)}</ul>
        </div>
        <TrailDivider />
      </section>

      <section className="hope-page__closing" aria-labelledby="hope-closing-title">
        <div className="hope-page__wrap hope-page__closing-layout editorial-split">
          <div className="hope-page__closing-copy">
            <h2 id="hope-closing-title">{t("Together, We Can Make a Difference")}</h2>
            <p>{t("One expedition cannot solve every mental health challenge in Vietnam, and one hotline cannot reach everyone overnight. But meaningful change begins somewhere.")}</p>
            <p>{t("With every kilometre, every school visit, every volunteer and every contribution, we move closer to a Vietnam where mental health is understood, emotional support is accessible and nobody has to face their darkest moments entirely alone.")}</p>
          </div>
          <blockquote className="hope-page__closing-voices">
            <p>{t("We walk for those who struggle in silence.")}</p>
            <p>{t("For those who feel misunderstood.")}</p>
            <p>{t("For those who have lost someone.")}</p>
            <p>{t("For those still searching for hope.")}</p>
          </blockquote>
          <div className="hope-page__closing-invitation">
            <p>{t("Together, we walk. Together, we listen. Together, we give HOPE.")}</p>
            <div className="hope-page__actions">
              <Link className="hope-page__button" to={getLocalizedPath("donate", language)}>{t("Donate now")}</Link>
              <ExternalLink className="hope-page__text-link" href={hopeWebsite}>{t("Visit HOPE")}</ExternalLink>
              <ExternalLink className="hope-page__text-link" href={hopeDonations}>{t("Become a sponsor")}</ExternalLink>
            </div>
          </div>
        </div>
      </section>
    </article>
  );
}

export default Hope;
