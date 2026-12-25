import { Link, useLocation } from "react-router-dom";
import { getLanguageFromPath, getLocalizedPath } from "../../routing/paths";
import heroPhoto from "../../assets/images/hope/hero.png";
import heroLogo from "../../assets/images/hope/logo1.png";
import educationPhoto from "../../assets/images/hope/education.jpg";
import communityPhoto from "../../assets/images/hope/team.jpg";
import villageDonkeyPhoto from "../../assets/images/hope/village-donkey.jpg";
import "./Hope.css";

const hopeWebsite = "https://hyvongsong.com/en/";
const hopeDonations = "https://hyvongsong.com/en/donate-2/";
const hopeVolunteers = "https://hyvongsong.com/en/career-opportunities/";
const listeningPhoto = "https://images.pexels.com/photos/7709191/pexels-photo-7709191.jpeg?auto=compress&cs=tinysrgb&w=1200";
const supportLandscapePhoto = "https://images.pexels.com/photos/6713508/pexels-photo-6713508.jpeg?auto=compress&cs=tinysrgb&w=1800";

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
  const { pathname } = useLocation();
  const language = getLanguageFromPath(pathname);
  const journeyPath = getLocalizedPath("journey", language);
  const contactPath = getLocalizedPath("contact-us", language);

  return (
    <article className="hope-page" aria-labelledby="hope-title">
      <header className="hope-page__hero editorial-split editorial-split--bleed">
        <div className="hope-page__hero-copy">
          <h1 id="hope-title">
            Support Hope
            <span className="hope-page__hero-subtitle">A Free Crisis Hotline for Locals.</span>
          </h1>
          <p className="hope-page__hero-lead">Because everyone deserves to be heard. Every life matters.</p>
          <p>GoDonkey is more than a walking expedition through Vietnam. Behind every kilometre we walk is a meaningful mission: supporting&nbsp;HOPE, a suicide prevention hotline dedicated to making mental health support more accessible throughout&nbsp;Vietnam.</p>
          <strong className="hope-page__hero-close">Together, we want to change that.</strong>
          <div className="hope-page__actions">
            <ExternalLink className="hope-page__button" href={hopeDonations}>Donate to HOPE</ExternalLink>
            <ExternalLink className="hope-page__text-link" href={hopeWebsite}>Visit the HOPE website</ExternalLink>
          </div>
        </div>
        <figure className="hope-page__hero-photo">
          <img src={heroPhoto} alt="One person comforting another as they hold hands" fetchPriority="high" />
          <span className="hope-page__hero-logo" aria-hidden="true">
            <img src={heroLogo} alt="" decoding="async" />
          </span>
        </figure>
      </header>

      <section className="hope-page__intro" aria-labelledby="hope-about-title">
        <div className="hope-page__wrap hope-page__intro-layout editorial-split">
          <div className="hope-page__intro-heading">
            <h2 id="hope-about-title">What Is HOPE?</h2>
            <p>Sometimes, having someone who truly listens can make an important difference.</p>
          </div>
          <figure className="hope-page__intro-photo">
            <img src={listeningPhoto} alt="Asian woman wearing a headset in an office" loading="lazy" decoding="async" />
          </figure>
          <div className="hope-page__intro-copy">
            <p>Mental health difficulties do not discriminate. They can affect anyone, regardless of age, financial circumstances, education, cultural background or geographical location. Yet access to support is not equally available to everyone.</p>
            <p><strong>HOPE</strong> is a suicide prevention initiative in Vietnam, offering a listening ear to people experiencing emotional distress, loneliness, overwhelming difficulties or suicidal thoughts.</p>
            <p>Through its hotline and dedicated volunteers, HOPE aims to provide a safe, compassionate and non-judgmental space where people can talk about what they are going through.</p>
            <div className="hope-page__actions">
              <div className="hope-page__hotline-note">
                <i className="fa-solid fa-headset" aria-hidden="true" />
                <div>
                  <h3>HOPE Hotline</h3>
                  <p>A safe space to talk, listen and find support.</p>
                </div>
              </div>
              <ExternalLink className="hope-page__button" href={hopeWebsite}>Learn more about HOPE</ExternalLink>
            </div>
          </div>
          <div className="hope-page__objectives">
            <h3>Five Core Objectives</h3>
            <ul className="hope-page__objective-list">
              {objectives.map(({ icon, title, detail }) => (
                <li key={title}>
                  <i className={`fa-solid ${icon}`} aria-hidden="true" />
                  <p><strong>{title}</strong> {detail}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="hope-page__dream" aria-labelledby="hope-dream-title">
        <div className="hope-page__dream-layout editorial-split">
          <div className="hope-page__dream-vision">
            <span>Our ambition</span>
            <strong>24/7</strong>
            <p>365 days a year.<br />Someone to listen.</p>
          </div>
          <div className="hope-page__dream-copy">
            <h2 id="hope-dream-title">Our Dream: 24 Hours a Day, 7 Days a Week</h2>
            <p>Emotional distress does not follow office hours. For some people, the most difficult moments happen in the middle of the night, when friends and family are asleep and professional services may not be available.</p>
            <p>Our ambition is to make the HOPE suicide prevention hotline available around the clock, every single day of the year. To achieve this, we need more trained volunteers, appropriate supervision, reliable technology, financial resources and long-term support.</p>
            <p>We believe that financial circumstances should never be the reason someone has nobody to talk to.</p>
            <div className="hope-page__service-note" role="note">
              <p><strong>Need support now?</strong> The 24/7 service is a goal, not the current operating schedule. Check <ExternalLink href={hopeWebsite}>HOPE’s official website</ExternalLink> for current hours and contact options. If someone is in immediate danger, contact local emergency services or the nearest hospital.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="hope-page__reach editorial-split editorial-split--bleed" aria-labelledby="hope-reach-title">
        <figure className="hope-page__portrait">
          <img src={communityPhoto} alt="A HOPE team member spending time with a child at a community activity" loading="lazy" decoding="async" />
          <figcaption>Photo: HOPE Vietnam</figcaption>
        </figure>
        <div>
          <h2 id="hope-reach-title">Reaching the Unreached</h2>
          <p>Vietnam has made important progress in mental health awareness. However, many people, particularly those living in rural and remote communities, still experience barriers to accessing appropriate support.</p>
          <p>These barriers may include financial difficulties, geographical isolation, language differences, limited awareness and the fear of being judged.</p>
          <p>Through our 3,450-kilometre walking expedition, we want to reach beyond the major cities and connect with people who may otherwise have limited opportunities to learn about mental health and available support.</p>
          <p>By visiting rural communities and ethnic minority villages, we hope to encourage open conversations, listen to local experiences and introduce people to HOPE.</p>
          <p className="hope-page__emphasis">Mental health support should not be a privilege determined by where someone lives or how much money they earn.</p>
        </div>
      </section>

      <section className="hope-page__schools" aria-labelledby="hope-schools-title">
        <div className="hope-page__wrap hope-page__schools-inner">
          <div className="hope-page__schools-intro editorial-split">
            <h2 id="hope-schools-title">Bringing Mental Health Into Schools</h2>
            <figure className="hope-page__schools-photo">
              <img
                src={educationPhoto}
                width="1254"
                height="956"
                alt="HOPE Vietnam representatives in front of an event screen naming the Psychology Science Club at the University of Da Nang"
                loading="lazy"
                decoding="async"
              />
              <figcaption>HOPE Vietnam with the Psychology Science Club, School of Medicine and Pharmacy, University of Da Nang.</figcaption>
            </figure>
            <div>
              <p>Young people are at the heart of our mission. Academic pressure, family expectations, social isolation, bullying, relationship difficulties and uncertainty about the future can all affect students’ emotional well-being.</p>
              <p>Throughout our expedition, we aim to visit schools across Vietnam, particularly those in rural and underserved areas. We offer free educational presentations of approximately one hour for students in Year 10 and above.</p>
            </div>
          </div>
          <div className="hope-page__schools-details editorial-split">
            <div>
              <h3>Our school presentations focus on</h3>
              <ul className="hope-page__rule-list">{schoolTopics.map((item) => <li key={item}>{item}</li>)}</ul>
            </div>
            <div className="hope-page__schools-outcome">
              <p>Where possible and appropriate, individual supportive conversations may also be offered in coordination with the school and its safeguarding procedures.</p>
              <p>By reaching young people early, we hope to encourage a generation that feels more comfortable discussing mental health, supporting one another and seeking help when needed.</p>
              <div className="hope-page__actions">
                <Link className="hope-page__button" to={journeyPath}>Discover our school visits</Link>
                <Link className="hope-page__text-link" to={contactPath}>Invite us to your school</Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="hope-page__walking hope-page__wrap" aria-labelledby="hope-walking-title">
        <div className="hope-page__walking-copy">
          <h2 id="hope-walking-title">Why Are We Walking?</h2>
          <p>We could raise awareness through social media, organise events or run traditional fundraising campaigns. Instead, we have chosen to walk approximately 3,450 kilometres through Vietnam with our donkey.</p>
          <p>We want to meet people face to face. We want to listen to their stories, visit their communities and create meaningful connections beyond the digital world.</p>
          <p>Our journey provides an opportunity to bring mental health into everyday conversations and draw attention to a subject that is still too often surrounded by silence. Every village we visit, every school presentation we deliver and every conversation we have contributes to our mission.</p>
          <p className="hope-page__walking-message">Our donkey may attract attention, but our message is what we hope people will remember.</p>
        </div>
        <figure className="hope-page__walking-photo">
          <img src={villageDonkeyPhoto} alt="People walking with a donkey along a road in a rural village" loading="lazy" decoding="async" />
        </figure>
      </section>

      <section className="hope-page__impact" aria-labelledby="hope-impact-title">
        <div className="hope-page__wrap hope-page__impact-layout editorial-split">
          <div>
            <h2 id="hope-impact-title">Where Your Support Makes a Difference</h2>
            <p>Financial contributions to HOPE help support the development and sustainability of its suicide prevention initiative. Your support can contribute towards:</p>
            <p>We are committed to transparency and aim to keep supporters informed about fundraising progress, the allocation of donations and the impact of their contributions.</p>
            <strong>No contribution is too small.</strong>
          </div>
          <ul className="hope-page__rule-list">{supportUses.map((item) => <li key={item}>{item}</li>)}</ul>
        </div>
      </section>

      <section className="hope-page__ways" aria-labelledby="hope-ways-title">
        <div className="hope-page__wrap hope-page__ways-inner">
          <header className="hope-page__ways-heading">
            <p className="hope-page__ways-eyebrow">Support our mission</p>
            <h2 id="hope-ways-title">How Can You Support HOPE?</h2>
            <p>There are many ways to get involved and help make mental health support more accessible in Vietnam.</p>
          </header>
          <div className="hope-page__ways-list">
            <section className="hope-page__ways-card">
              <i className="fa-solid fa-hand-holding-heart" aria-hidden="true" />
              <div><h3>Make a Donation</h3><p>A one-time or recurring donation can help develop a more accessible and sustainable suicide prevention hotline.</p><ExternalLink href={hopeDonations}>Donate to HOPE →</ExternalLink></div>
            </section>
            <section className="hope-page__ways-card">
              <i className="fa-solid fa-building" aria-hidden="true" />
              <div><h3>Become a Corporate Sponsor</h3><p>Companies and organisations can contribute through financial sponsorship, technology, professional expertise or educational resources.</p><ExternalLink href={hopeDonations}>Explore HOPE sponsorship →</ExternalLink></div>
            </section>
            <section className="hope-page__ways-card">
              <i className="fa-solid fa-people-group" aria-hidden="true" />
              <div><h3>Become a Volunteer</h3><p>HOPE welcomes people who want to contribute their time, skills and experience, subject to selection and training requirements.</p><ExternalLink href={hopeVolunteers}>Volunteer with HOPE →</ExternalLink></div>
            </section>
            <section className="hope-page__ways-card">
              <i className="fa-solid fa-graduation-cap" aria-hidden="true" />
              <div><h3>Connect Us With Schools</h3><p>Teachers, principals and counsellors can help us bring mental health awareness to more young people along our journey.</p><Link to={contactPath}>Connect us with a school →</Link></div>
            </section>
            <section className="hope-page__ways-card hope-page__ways-card--wide">
              <i className="fa-solid fa-bullhorn" aria-hidden="true" />
              <div><h3>Spread Our Message</h3><p>Share our journey, introduce someone to HOPE or start an open conversation about mental health. Sometimes the most valuable thing we can give is our time and attention.</p><ExternalLink href={hopeWebsite}>Share HOPE’s website →</ExternalLink></div>
            </section>
          </div>
        </div>
        <figure className="hope-page__ways-photo">
          <img src={supportLandscapePhoto} alt="Rice terraces and mountains at sunrise in Sa Pa, Vietnam" loading="lazy" decoding="async" />
        </figure>
      </section>

      <section className="hope-page__closing" aria-labelledby="hope-closing-title">
        <div className="hope-page__wrap hope-page__closing-layout editorial-split">
          <div className="hope-page__closing-copy">
            <h2 id="hope-closing-title">Together, We Can Make a Difference</h2>
            <p>One expedition cannot solve every mental health challenge in Vietnam, and one hotline cannot reach everyone overnight. But meaningful change begins somewhere.</p>
            <p>With every kilometre, every school visit, every volunteer and every contribution, we move closer to a Vietnam where mental health is understood, emotional support is accessible and nobody has to face their darkest moments entirely alone.</p>
          </div>
          <blockquote className="hope-page__closing-voices">
            <p>We walk for those who struggle in silence.</p>
            <p>For those who feel misunderstood.</p>
            <p>For those who have lost someone.</p>
            <p>For those still searching for hope.</p>
          </blockquote>
          <div className="hope-page__closing-invitation">
            <p>Together, we walk. Together, we listen. Together, we give HOPE.</p>
            <div className="hope-page__actions">
              <Link className="hope-page__button" to={getLocalizedPath("donate", language)}>Donate now</Link>
              <ExternalLink className="hope-page__text-link" href={hopeWebsite}>Visit HOPE</ExternalLink>
              <ExternalLink className="hope-page__text-link" href={hopeDonations}>Become a sponsor</ExternalLink>
            </div>
          </div>
        </div>
      </section>
    </article>
  );
}

export default Hope;
