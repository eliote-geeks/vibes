import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
    faCalendarAlt,
    faCirclePlay,
    faCompactDisc,
    faHeadphones,
    faLock,
    faMusic,
    faPlay,
    faShoppingCart,
    faTicket,
    faUserGroup,
    faVideo,
    faWaveSquare,
} from '@fortawesome/free-solid-svg-icons';
import '../../../css/home-vibestore.css';

const FALLBACK_IMAGE = '/images/vibestore-logo.png?v=2';

const TRUST_BADGES = [
    {
        icon: faLock,
        color: 'teal',
        title: 'Paiement sécurisé',
        desc: 'Transactions mobile money et suivi des commandes en temps réel.',
    },
    {
        icon: faWaveSquare,
        color: 'gold',
        title: 'Streaming instantané',
        desc: 'Préécoute immédiate et accès rapide au contenu disponible.',
    },
    {
        icon: faHeadphones,
        color: 'accent',
        title: 'Support plateforme',
        desc: 'Assistance continue pour artistes, acheteurs et organisateurs.',
    },
];

function resolveMediaPath(path) {
    if (!path) return FALLBACK_IMAGE;
    if (path.startsWith('http://') || path.startsWith('https://')) {
        try {
            const host = new URL(path).hostname;
            if (host.endsWith('scdn.co')) return FALLBACK_IMAGE;
        } catch (error) {
            return FALLBACK_IMAGE;
        }
        return path;
    }
    if (path.startsWith('storage/')) return `/${path}`;
    return path.startsWith('/') ? path : `/storage/${path}`;
}

function formatPrice(value, isFree) {
    const amount = Number(value || 0);
    if (isFree || amount <= 0) return 'Gratuit';
    return `${new Intl.NumberFormat('fr-FR').format(amount)} FCFA`;
}

function formatStat(value) {
    const amount = Number(value || 0);
    return new Intl.NumberFormat('fr-FR', { notation: 'compact', maximumFractionDigits: 1 })
        .format(amount)
        .toUpperCase();
}

function FeaturedCard({ sound }) {
    if (!sound) {
        return (
            <div className="featured-card">
                <div className="featured-card__cover">
                    <img src={FALLBACK_IMAGE} alt="VibeStore" className="featured-card__cover-img featured-card__cover-img--fallback" />
                </div>
                <div className="featured-card__body">
                    <div className="featured-card__title">Aucun son vedette disponible</div>
                    <div className="featured-card__genre">Publie des sons pour alimenter la section vedette.</div>
                </div>
            </div>
        );
    }

    return (
        <div className="featured-card">
            <div className="featured-card__cover">
                <img
                    src={resolveMediaPath(sound.cover)}
                    alt={sound.title}
                    className="featured-card__cover-img"
                    onError={(e) => {
                        e.currentTarget.src = FALLBACK_IMAGE;
                        e.currentTarget.classList.add('featured-card__cover-img--fallback');
                    }}
                />
                <div className="featured-card__cover-overlay" />
                <div className="featured-card__badge">
                    <span className="tag tag--gold">Vedette</span>
                </div>
                <Link to={`/sounds/${sound.id}`} className="featured-card__play-btn" aria-label="Écouter le son vedette">
                    <FontAwesomeIcon icon={faPlay} />
                </Link>
            </div>

            <div className="featured-card__body">
                <div className="featured-card__meta">
                    <span className="featured-card__artist">{sound.artist || 'Artiste inconnu'}</span>
                    <span className="featured-card__duration">{sound.duration || '0:00'}</span>
                </div>
                <div className="featured-card__title">{sound.title}</div>
                <div className="featured-card__genre">{sound.genre || sound.category || 'Catalogue VibeStore'}</div>

                <div className="featured-card__footer">
                    <div className="featured-card__price">
                        {formatPrice(sound.price, sound.is_free)}
                    </div>
                    <div className="featured-card__actions">
                        <Link to={`/sounds/${sound.id}`} className="btn btn--ghost btn--sm">
                            <FontAwesomeIcon icon={faCirclePlay} /> Aperçu
                        </Link>
                        <Link to="/catalog" className="btn btn--primary btn--sm">
                            <FontAwesomeIcon icon={faShoppingCart} /> Acheter
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}

function SoundCard({ sound }) {
    return (
        <div className="vs-card">
            <div className="sound-card__cover">
                <img
                    src={resolveMediaPath(sound.cover)}
                    alt={sound.title}
                    className="sound-card__cover-img"
                    onError={(e) => {
                        e.currentTarget.src = FALLBACK_IMAGE;
                        e.currentTarget.classList.add('sound-card__cover-img--fallback');
                    }}
                />
                <div className="sound-card__overlay">
                    <Link to={`/sounds/${sound.id}`} className="sound-card__play" aria-label={`Lire ${sound.title}`}>
                        <FontAwesomeIcon icon={faPlay} />
                    </Link>
                </div>
                <span className={`sound-card__tag ${sound.is_free ? 'sound-card__tag--free' : 'sound-card__tag--paid'}`}>
                    {sound.is_free ? 'Gratuit' : 'Premium'}
                </span>
            </div>
            <div className="sound-card__body">
                <div className="sound-card__title">{sound.title}</div>
                <div className="sound-card__artist">{sound.artist || 'Artiste'}{sound.genre ? ` · ${sound.genre}` : ''}</div>
                <div className="sound-card__footer">
                    <div>
                        <div className={`sound-card__price ${sound.is_free ? 'sound-card__price--free' : ''}`}>
                            {formatPrice(sound.price, sound.is_free)}
                        </div>
                        <div className="sound-card__duration">{sound.duration || '0:00'}</div>
                    </div>
                    <Link className="sound-card__cart" to="/catalog" aria-label="Aller au catalogue">
                        <FontAwesomeIcon icon={faShoppingCart} />
                    </Link>
                </div>
            </div>
        </div>
    );
}

function ClipCard({ clip }) {
    return (
        <div className="vs-card">
            <div className="clip-card__thumb">
                <img
                    src={resolveMediaPath(clip.thumbnail_url || clip.thumbnail_path)}
                    alt={clip.title}
                    className="clip-card__thumb-img"
                    onError={(e) => {
                        e.currentTarget.src = FALLBACK_IMAGE;
                        e.currentTarget.classList.add('clip-card__thumb-img--fallback');
                    }}
                />
                <div className="clip-card__thumb-overlay">
                    <Link to={`/clips/${clip.id}`} className="clip-card__play-btn" aria-label={`Lire ${clip.title}`}>
                        <FontAwesomeIcon icon={faPlay} />
                    </Link>
                </div>
                <span className="clip-card__views">{clip.formatted_views || formatStat(clip.views)}</span>
                <span className="clip-card__duration">{clip.duration || '0:00'}</span>
            </div>
            <div className="clip-card__body">
                <div className="clip-card__title">{clip.title}</div>
                <div className="clip-card__artist">{clip.user?.name || 'VibeStore'}</div>
            </div>
        </div>
    );
}

function EventCard({ event }) {
    const eventDate = event.event_date ? new Date(event.event_date) : null;
    const day = eventDate ? String(eventDate.getDate()).padStart(2, '0') : '--';
    const month = eventDate
        ? eventDate.toLocaleDateString('fr-FR', { month: 'short' }).replace('.', '')
        : '---';

    return (
        <div className="vs-card event-card">
            <div className="event-card__date">
                <span className="event-card__day">{day}</span>
                <span className="event-card__month">{month}</span>
            </div>
            <div className="event-card__info">
                <div className="event-card__title">{event.title}</div>
                <div className="event-card__location">{event.venue || event.location || event.city || 'Cameroun'}</div>
                <div className="event-card__footer">
                    <span className="event-card__price">{formatPrice(event.ticket_price || event.price || 0, Number(event.ticket_price || event.price || 0) === 0)}</span>
                    <span className="event-card__status event-card__status--available">Ouvert</span>
                    <Link to="/events" className="btn btn--primary btn--sm">Réserver</Link>
                </div>
            </div>
        </div>
    );
}

function EmptyGrid({ message }) {
    return (
        <div className="home-empty-state">
            <img src={FALLBACK_IMAGE} alt="VibeStore" className="home-empty-state__logo" />
            <p>{message}</p>
        </div>
    );
}

function HeroSection({ featuredSound, stats, loading }) {
    return (
        <section className="hero" id="accueil" aria-label="Accueil VibeStore">
            <div className="hero__bg">
                <div className="hero__bg-gradient" />
                <div className="hero__bg-lines" />
                <div className="hero__bg-dot" />
            </div>

            <div className="hero__inner">
                <div>
                    <div className="hero__eyebrow fade-in-up">
                        <span className="tag tag--accent">Plateforme musicale Camerounaise</span>
                        <span className="tag">Mise à jour en direct</span>
                    </div>

                    <h1 className="hero__title fade-in-up fade-in-up--1">
                        La musique <em>VibeStore</em> sur une scène <span className="highlight">premium</span>.
                    </h1>

                    <p className="hero__subtitle fade-in-up fade-in-up--2">
                        Découvre des sons, clips et sorties en temps réel depuis la base de données active de la plateforme.
                    </p>

                    <div className="hero__ctas fade-in-up fade-in-up--3">
                        <Link to="/catalog" className="btn btn--primary btn--lg">
                            <FontAwesomeIcon icon={faMusic} /> Explorer le catalogue
                        </Link>
                        <Link to="/register" className="btn btn--secondary btn--lg">
                            <FontAwesomeIcon icon={faUserGroup} /> Commencer à vendre
                        </Link>
                    </div>

                    <div className="hero__stats fade-in-up fade-in-up--4">
                        <div>
                            <div className="hero__stat-num">{loading ? '...' : formatStat(stats.total_sounds)}</div>
                            <div className="hero__stat-label">Sons</div>
                        </div>
                        <div>
                            <div className="hero__stat-num">{loading ? '...' : formatStat(stats.total_artists)}</div>
                            <div className="hero__stat-label">Artistes</div>
                        </div>
                        <div>
                            <div className="hero__stat-num">{loading ? '...' : formatStat(stats.total_events)}</div>
                            <div className="hero__stat-label">Événements</div>
                        </div>
                    </div>
                </div>

                <div className="hero__featured fade-in-up fade-in-up--2">
                    <FeaturedCard sound={featuredSound} />
                </div>
            </div>
        </section>
    );
}

function ALaUneSection({ sounds, clips, events }) {
    const [activeTab, setActiveTab] = useState('sons');

    const tabs = [
        { key: 'sons', label: 'Sons', icon: faMusic, count: sounds.length },
        { key: 'clips', label: 'Clips', icon: faVideo, count: clips.length },
        { key: 'evenements', label: 'Événements', icon: faCalendarAlt, count: events.length },
    ];

    const content = {
        sons: sounds.length ? (
            <div className="cards-grid">
                {sounds.slice(0, 6).map((s) => <SoundCard key={s.id} sound={s} />)}
            </div>
        ) : <EmptyGrid message="Aucun son disponible pour le moment." />,
        clips: clips.length ? (
            <div className="cards-grid cards-grid--clips">
                {clips.slice(0, 6).map((c) => <ClipCard key={c.id} clip={c} />)}
            </div>
        ) : <EmptyGrid message="Aucun clip disponible pour le moment." />,
        evenements: events.length ? (
            <div className="events-grid">
                {events.slice(0, 6).map((e) => <EventCard key={e.id} event={e} />)}
            </div>
        ) : <EmptyGrid message="Aucun événement publié actuellement." />,
    };

    const tabLinks = {
        sons: '/catalog',
        clips: '/clips',
        evenements: '/events',
    };

    return (
        <section className="featured-section section-gap" id="catalogue" aria-label="À la une">
            <div className="vs-container">
                <div className="section-header">
                    <div>
                        <div className="tag tag--accent" style={{ marginBottom: 10 }}>Sélection VibeStore</div>
                        <h2 className="section-title">À la une cette semaine</h2>
                    </div>
                    <Link to={tabLinks[activeTab]} className="btn-see-all">Voir tout</Link>
                </div>

                <div className="tabs-header" role="tablist" aria-label="Catégories">
                    {tabs.map((tab) => (
                        <button
                            key={tab.key}
                            role="tab"
                            aria-selected={activeTab === tab.key}
                            className={`tab-btn ${activeTab === tab.key ? 'active' : ''}`}
                            onClick={() => setActiveTab(tab.key)}
                        >
                            <span className="tab-icon"><FontAwesomeIcon icon={tab.icon} /></span>
                            {tab.label}
                            <span className="tab-count">{tab.count}</span>
                        </button>
                    ))}
                </div>

                <div role="tabpanel" aria-label={`Contenu ${activeTab}`}>
                    {content[activeTab]}
                </div>
            </div>
        </section>
    );
}

function SonsSection({ topSounds, latestSounds }) {
    return (
        <section className="sons-section section-gap" id="sons" aria-label="Sons musicaux">
            <div className="vs-container">
                <div className="section-header">
                    <div>
                        <div className="tag tag--teal" style={{ marginBottom: 10 }}>Sons exclusifs</div>
                        <h2 className="section-title">Beats & Instrumentaux</h2>
                        <p className="section-subtitle">Contenu synchronisé depuis les sons publiés en base.</p>
                    </div>
                    <Link to="/catalog" className="btn-see-all">Voir le catalogue</Link>
                </div>

                <div className="subsection">
                    <div className="subsection-title">Top écoutes</div>
                    {topSounds.length ? (
                        <div className="cards-grid">
                            {topSounds.map((s) => <SoundCard key={s.id} sound={s} />)}
                        </div>
                    ) : <EmptyGrid message="Aucun son dans la section top écoutes." />}
                </div>

                <div className="subsection">
                    <div className="subsection-title">Nouveautés</div>
                    {latestSounds.length ? (
                        <div className="cards-grid">
                            {latestSounds.map((s) => <SoundCard key={s.id} sound={s} />)}
                        </div>
                    ) : <EmptyGrid message="Aucune nouveauté pour le moment." />}
                </div>
            </div>
        </section>
    );
}

function ClipsSection({ clips }) {
    return (
        <section className="clips-section section-gap" id="clips" aria-label="Clips musicaux">
            <div className="vs-container">
                <div className="section-header">
                    <div>
                        <div className="tag tag--teal" style={{ marginBottom: 10 }}>Clips vidéo</div>
                        <h2 className="section-title">Clips Populaires</h2>
                        <p className="section-subtitle">Extraits vidéos directement récupérés depuis la BD.</p>
                    </div>
                    <Link to="/clips" className="btn-see-all">Tous les clips</Link>
                </div>

                {clips.length ? (
                    <div className="cards-grid cards-grid--clips">
                        {clips.map((c) => <ClipCard key={c.id} clip={c} />)}
                    </div>
                ) : <EmptyGrid message="Aucun clip disponible actuellement." />}
            </div>
        </section>
    );
}

function EventsSection({ events }) {
    return (
        <section className="events-section section-gap" id="evenements" aria-label="Événements">
            <div className="vs-container">
                <div className="section-header">
                    <div>
                        <div className="tag tag--accent" style={{ marginBottom: 10 }}>Événements à venir</div>
                        <h2 className="section-title">Agenda</h2>
                        <p className="section-subtitle">Affichage basé sur les événements publiés dans la base.</p>
                    </div>
                    <Link to="/events" className="btn-see-all">Tous les événements</Link>
                </div>

                {events.length ? (
                    <div className="events-grid">
                        {events.map((e) => <EventCard key={e.id} event={e} />)}
                    </div>
                ) : <EmptyGrid message="Aucun événement publié en ce moment." />}
            </div>
        </section>
    );
}

function TrustSection({ stats }) {
    const trustStats = [
        { key: 'total_sounds', icon: faMusic, label: 'Sons disponibles' },
        { key: 'total_artists', icon: faUserGroup, label: 'Artistes actifs' },
        { key: 'total_clips', icon: faVideo, label: 'Clips musicaux' },
        { key: 'total_events', icon: faCalendarAlt, label: 'Événements listés' },
    ];

    return (
        <section className="trust-section section-gap" aria-label="Chiffres et confiance">
            <div className="vs-container">
                <div className="section-header" style={{ marginBottom: 40 }}>
                    <h2 className="section-title">VibeStore en chiffres réels</h2>
                </div>

                <div className="stats-row">
                    {trustStats.map((stat) => (
                        <div key={stat.key} className="stat-box">
                            <div className="stat-box__icon"><FontAwesomeIcon icon={stat.icon} /></div>
                            <div className="stat-box__num">{formatStat(stats[stat.key])}</div>
                            <div className="stat-box__label">{stat.label}</div>
                        </div>
                    ))}
                </div>

                <div className="trust-badges">
                    {TRUST_BADGES.map((badge) => (
                        <div key={badge.title} className="trust-badge">
                            <div className={`trust-badge__icon trust-badge__icon--${badge.color}`}>
                                <FontAwesomeIcon icon={badge.icon} />
                            </div>
                            <div>
                                <div className="trust-badge__title">{badge.title}</div>
                                <div className="trust-badge__desc">{badge.desc}</div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}

function CtaFinalSection() {
    return (
        <section className="cta-final" id="vendre" aria-label="Rejoindre VibeStore">
            <div className="cta-final__bg" />
            <div className="vs-container" style={{ position: 'relative', zIndex: 1 }}>
                <div className="cta-final__tag">
                    <span className="tag tag--accent">Rejoignez la communauté</span>
                </div>
                <h2 className="cta-final__title">
                    Votre musique mérite<br />
                    une <em style={{ fontStyle: 'italic', color: 'var(--accent)' }}>scène mondiale</em>.
                </h2>
                <p className="cta-final__subtitle">
                    Publie tes contenus, monétise tes créations et fais grandir ton audience sur VibeStore.
                </p>
                <div className="cta-final__actions">
                    <Link to="/register" className="btn btn--primary btn--lg">
                        <FontAwesomeIcon icon={faCompactDisc} /> Créer un compte artiste
                    </Link>
                    <Link to="/login" className="btn btn--teal btn--lg">
                        <FontAwesomeIcon icon={faTicket} /> S'inscrire / Se connecter
                    </Link>
                </div>
            </div>
        </section>
    );
}

export default function HomePage() {
    const [sounds, setSounds] = useState([]);
    const [clips, setClips] = useState([]);
    const [events, setEvents] = useState([]);
    const [stats, setStats] = useState({ total_sounds: 0, total_artists: 0, total_clips: 0, total_events: 0 });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let mounted = true;

        const loadHomeData = async () => {
            try {
                const [soundsRes, clipsRes, eventsRes, statsRes] = await Promise.all([
                    fetch('/api/sounds?per_page=24'),
                    fetch('/api/clips?per_page=12'),
                    fetch('/api/events?per_page=12'),
                    fetch('/api/stats'),
                ]);

                const [soundsJson, clipsJson, eventsJson, statsJson] = await Promise.all([
                    soundsRes.json(),
                    clipsRes.json(),
                    eventsRes.json(),
                    statsRes.json(),
                ]);

                if (!mounted) return;

                const soundsData = Array.isArray(soundsJson?.sounds) ? soundsJson.sounds : [];
                const clipsData = Array.isArray(clipsJson?.clips?.data)
                    ? clipsJson.clips.data
                    : (Array.isArray(clipsJson?.clips) ? clipsJson.clips : []);
                const eventsData = Array.isArray(eventsJson?.events)
                    ? eventsJson.events
                    : (Array.isArray(eventsJson?.events?.data) ? eventsJson.events.data : []);

                setSounds(soundsData);
                setClips(clipsData);
                setEvents(eventsData);

                const statPayload = statsJson?.stats || {};
                setStats({
                    total_sounds: statPayload.total_sounds || soundsData.length,
                    total_artists: statPayload.total_artists || 0,
                    total_clips: clipsData.length,
                    total_events: statPayload.total_events || eventsData.length,
                    total_plays: statPayload.total_plays || 0,
                    total_downloads: statPayload.total_downloads || 0,
                });
            } catch (error) {
                if (mounted) {
                    console.error('Erreur chargement homepage:', error);
                }
            } finally {
                if (mounted) {
                    setLoading(false);
                }
            }
        };

        loadHomeData();

        return () => {
            mounted = false;
        };
    }, []);

    const featuredSound = useMemo(() => {
        if (!sounds.length) return null;
        return [...sounds].sort((a, b) => {
            const aScore = (a.is_featured ? 100000 : 0) + Number(a.plays || 0);
            const bScore = (b.is_featured ? 100000 : 0) + Number(b.plays || 0);
            return bScore - aScore;
        })[0];
    }, [sounds]);

    const topSounds = useMemo(
        () => [...sounds].sort((a, b) => Number(b.plays || 0) - Number(a.plays || 0)).slice(0, 6),
        [sounds],
    );

    const latestSounds = useMemo(
        () => [...sounds].sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0)).slice(0, 6),
        [sounds],
    );

    const topClips = useMemo(
        () => [...clips].sort((a, b) => Number(b.views || 0) - Number(a.views || 0)).slice(0, 6),
        [clips],
    );

    return (
        <div className="vibestore-app">
            <main>
                <HeroSection featuredSound={featuredSound} stats={stats} loading={loading} />
                <ALaUneSection sounds={sounds} clips={topClips} events={events} />
                <SonsSection topSounds={topSounds} latestSounds={latestSounds} />
                <ClipsSection clips={topClips} />
                <EventsSection events={events} />
                <TrustSection stats={stats} />
                <CtaFinalSection />
            </main>
        </div>
    );
}
