import { useState } from 'react';
import {
  BookMarked,
  Brain,
  ExternalLink,
  KeyRound,
  Library,
  Plus,
  Search,
  Sparkles,
  Video,
} from 'lucide-react';
import { apiRequest } from '../api/client';
import { getTodayISO } from '../utils/dateUtils';

export function LearningHubPage() {
  const [tab, setTab] = useState('coach');
  const [subject, setSubject] = useState('Database Systems');
  const [topic, setTopic] = useState('Normalization');
  const [mode, setMode] = useState('explain');

  // Optional live test keys for project guide demo (never stored on disk)
  const [showKeyPanel, setShowKeyPanel] = useState(false);
  const [geminiKey, setGeminiKey] = useState('');
  const [youtubeKey, setYoutubeKey] = useState('');

  const [coachLoading, setCoachLoading] = useState(false);
  const [coachResult, setCoachResult] = useState(null);
  const [coachError, setCoachError] = useState('');
  const [revealedCards, setRevealedCards] = useState({});
  const [savedNotice, setSavedNotice] = useState('');

  const [searchQuery, setSearchQuery] = useState('Data Structures');
  const [resourceLoading, setResourceLoading] = useState(false);
  const [conceptData, setConceptData] = useState(null);
  const [books, setBooks] = useState([]);
  const [videosData, setVideosData] = useState(null);
  const [resourceError, setResourceError] = useState('');

  const runCoach = async (e) => {
    e.preventDefault();
    setCoachLoading(true);
    setCoachError('');
    setSavedNotice('');
    setRevealedCards({});
    try {
      const headers = {};
      if (geminiKey.trim()) headers['x-gemini-key'] = geminiKey.trim();

      const res = await apiRequest('/learning/ai-coach', {
        method: 'POST',
        headers,
        body: JSON.stringify({ subject, topic, mode }),
      });
      setCoachResult(res);
    } catch (err) {
      setCoachError(err.message || 'Could not generate study guide');
    } finally {
      setCoachLoading(false);
    }
  };

  const saveTopicAsStudyTask = async (chosenSubject, chosenTopic, notesText) => {
    setSavedNotice('');
    await apiRequest('/study-tasks', {
      method: 'POST',
      body: JSON.stringify({
        subject: chosenSubject || 'General Studies',
        topic: chosenTopic || '',
        studyDate: getTodayISO(),
        notes: notesText || 'Added from StudyFlow Learning Hub',
        status: 'pending',
      }),
    });
    setSavedNotice(`Saved "${chosenTopic || chosenSubject}" to Today's Study Planner in MongoDB.`);
  };

  const searchResources = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setResourceLoading(true);
    setResourceError('');
    try {
      const videoHeaders = {};
      if (youtubeKey.trim()) videoHeaders['x-youtube-key'] = youtubeKey.trim();

      const q = encodeURIComponent(searchQuery.trim());
      const [conceptRes, booksRes, videosRes] = await Promise.allSettled([
        apiRequest(`/learning/concept?q=${q}`),
        apiRequest(`/learning/books?q=${q}`),
        apiRequest(`/learning/videos?q=${q}`, { headers: videoHeaders }),
      ]);

      if (conceptRes.status === 'fulfilled') setConceptData(conceptRes.value);
      if (booksRes.status === 'fulfilled') setBooks(booksRes.value.books || []);
      if (videosRes.status === 'fulfilled') setVideosData(videosRes.value);
      else if (videosRes.status === 'rejected') setResourceError(videosRes.reason.message);
    } catch (err) {
      setResourceError(err.message || 'Could not load study resources');
    } finally {
      setResourceLoading(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Student Learning Hub</h1>
          <p className="page-subtitle">
            AI Study Coach, Flashcards, Textbooks, Concept Summaries &amp; Video Lectures powered by real APIs.
          </p>
        </div>
        <button
          type="button"
          className={`btn ${showKeyPanel ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setShowKeyPanel((v) => !v)}
        >
          <KeyRound size={16} /> {showKeyPanel ? 'Hide API Keys Panel' : 'Configure / Test API Keys'}
        </button>
      </div>

      {showKeyPanel && (
        <div className="card" style={{ marginBottom: 20 }}>
          <div className="card-header">
            <h2 className="card-title">
              <KeyRound size={17} color="var(--primary)" /> Optional Learning API Keys (Live Tester)
            </h2>
            <span className="badge badge-info">Session Only — Or set in server/.env</span>
          </div>
          <div className="card-body">
            <p style={{ margin: '0 0 12px', fontSize: '0.86rem', color: 'var(--text-muted)' }}>
              Without keys, StudyFlow uses its built-in Study Engine, Wikipedia REST API, Open Library API, and
              Dictionary API. Add keys below to test live <strong>Google Gemini AI</strong> and{' '}
              <strong>YouTube Data API v3</strong> responses immediately, or save them permanently in{' '}
              <span className="code-chip">server/.env</span>.
            </p>
            <div className="form-grid">
              <div className="form-field">
                <label className="form-label">GEMINI_API_KEY (Google AI Studio)</label>
                <input
                  className="input"
                  type="password"
                  placeholder="AIza... (optional for live Gemini AI Tutor)"
                  value={geminiKey}
                  onChange={(e) => setGeminiKey(e.target.value)}
                />
              </div>
              <div className="form-field">
                <label className="form-label">YOUTUBE_API_KEY (YouTube Data API v3)</label>
                <input
                  className="input"
                  type="password"
                  placeholder="AIza... (optional for live lecture video cards)"
                  value={youtubeKey}
                  onChange={(e) => setYoutubeKey(e.target.value)}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="pill-tabs">
        <button
          type="button"
          className={`pill-tab ${tab === 'coach' ? 'active' : ''}`}
          onClick={() => setTab('coach')}
        >
          <Brain size={16} /> AI Study Coach &amp; Flashcards
        </button>
        <button
          type="button"
          className={`pill-tab ${tab === 'resources' ? 'active' : ''}`}
          onClick={() => setTab('resources')}
        >
          <Library size={16} /> Concept, Textbook &amp; Video Finder
        </button>
      </div>

      {savedNotice && <div className="alert alert-success">{savedNotice}</div>}

      {tab === 'coach' ? (
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">
              <Sparkles size={18} color="var(--primary)" /> Interactive Study Guide &amp; Flashcard Generator
            </h2>
            {coachResult && (
              <span className={`badge ${coachResult.source === 'gemini-api' ? 'badge-success' : 'badge-primary'}`}>
                {coachResult.source === 'gemini-api' ? 'Live Gemini API' : 'Built-in Study Engine'}
              </span>
            )}
          </div>
          <div className="card-body">
            {coachError && <div className="alert alert-error">{coachError}</div>}

            <form onSubmit={runCoach} className="toolbar" style={{ marginBottom: 18 }}>
              <div style={{ flex: 1, minWidth: 170 }}>
                <input
                  className="input"
                  placeholder="Subject (e.g. Operating Systems)"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  required
                />
              </div>
              <div style={{ flex: 1.2, minWidth: 190 }}>
                <input
                  className="input"
                  placeholder="Topic (e.g. Deadlock Prevention)"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  required
                />
              </div>
              <div style={{ width: 180 }}>
                <select className="select" value={mode} onChange={(e) => setMode(e.target.value)}>
                  <option value="explain">Explain Concept</option>
                  <option value="flashcards">Active Recall Flashcards</option>
                  <option value="plan">90-Min Study Plan</option>
                </select>
              </div>
              <button type="submit" className="btn btn-primary" disabled={coachLoading}>
                <Sparkles size={15} /> {coachLoading ? 'Generating...' : 'Generate'}
              </button>
            </form>

            {!coachResult ? (
              <div className="empty-state">
                <Brain size={34} color="var(--text-subtle)" />
                <h4>Try generating a study guide, flashcards, or 90-minute plan</h4>
                <p>Enter any subject and topic above and click Generate to test it live.</p>
              </div>
            ) : (
              <div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 12,
                    flexWrap: 'wrap',
                    marginBottom: 12,
                  }}
                >
                  <h3 style={{ margin: 0, fontSize: '1.1rem' }}>{coachResult.title}</h3>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() =>
                      saveTopicAsStudyTask(
                        subject,
                        topic,
                        coachResult.summary || (coachResult.steps || []).join(' • ')
                      )
                    }
                  >
                    <Plus size={14} /> Add to Today&apos;s Study Planner
                  </button>
                </div>

                {coachResult.summary && (
                  <p style={{ margin: '0 0 14px', color: 'var(--text-muted)', lineHeight: 1.55 }}>
                    {coachResult.summary}
                  </p>
                )}

                {Array.isArray(coachResult.steps) && coachResult.steps.length > 0 && (
                  <div className="item-list">
                    {coachResult.steps.map((step, idx) => (
                      <div key={idx} className="item-row">
                        <span className="badge badge-primary">Step {idx + 1}</span>
                        <div className="item-main" style={{ lineHeight: 1.5 }}>
                          {step}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {Array.isArray(coachResult.cards) && coachResult.cards.length > 0 && (
                  <div className="flashcard-grid">
                    {coachResult.cards.map((card, idx) => {
                      const shown = Boolean(revealedCards[idx]);
                      return (
                        <div key={idx} className="flashcard">
                          <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--primary)' }}>
                            FLASHCARD #{idx + 1}
                          </div>
                          <div style={{ fontWeight: 600, lineHeight: 1.45 }}>{card.question}</div>
                          {shown ? (
                            <div
                              style={{
                                fontSize: '0.86rem',
                                color: 'var(--text-muted)',
                                paddingTop: 8,
                                borderTop: '1px solid var(--border)',
                                lineHeight: 1.45,
                              }}
                            >
                              {card.answer}
                            </div>
                          ) : null}
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            style={{ alignSelf: 'flex-start', marginTop: 'auto' }}
                            onClick={() =>
                              setRevealedCards((prev) => ({ ...prev, [idx]: !prev[idx] }))
                            }
                          >
                            {shown ? 'Hide Answer' : 'Reveal Answer'}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div>
          <form onSubmit={searchResources} className="toolbar">
            <div className="toolbar-grow">
              <input
                className="input"
                placeholder="Search any topic, concept, or textbook (e.g. AVL Tree, Calculus, Algorithm)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                required
              />
            </div>
            <button type="submit" className="btn btn-primary" disabled={resourceLoading}>
              <Search size={15} /> {resourceLoading ? 'Searching APIs...' : 'Search Learning APIs'}
            </button>
          </form>

          {resourceError && <div className="alert alert-error">{resourceError}</div>}

          <div className="dashboard-grid">
            {/* Wikipedia + Dictionary Concept Card */}
            <section className="card">
              <div className="card-header">
                <h2 className="card-title">
                  <BookMarked size={18} color="var(--primary)" /> Concept &amp; Dictionary Summary
                </h2>
                <span className="badge badge-primary">Wikipedia &amp; Dictionary APIs</span>
              </div>
              <div className="card-body">
                {!conceptData ? (
                  <p style={{ margin: 0, color: 'var(--text-muted)' }}>
                    Click <strong>Search Learning APIs</strong> to fetch an academic overview and definition.
                  </p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                    {conceptData.wiki ? (
                      <div>
                        <h3 style={{ margin: '0 0 6px', fontSize: '1.04rem' }}>{conceptData.wiki.title}</h3>
                        <p style={{ margin: '0 0 10px', color: 'var(--text-muted)', lineHeight: 1.55, fontSize: '0.9rem' }}>
                          {conceptData.wiki.extract}
                        </p>
                        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                          {conceptData.wiki.url && (
                            <a
                              href={conceptData.wiki.url}
                              target="_blank"
                              rel="noreferrer"
                              className="btn btn-secondary btn-sm"
                            >
                              Read Article <ExternalLink size={13} />
                            </a>
                          )}
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            onClick={() =>
                              saveTopicAsStudyTask(
                                searchQuery,
                                conceptData.wiki.title,
                                conceptData.wiki.extract
                              )
                            }
                          >
                            <Plus size={13} /> Save to Study Planner
                          </button>
                        </div>
                      </div>
                    ) : (
                      <p style={{ margin: 0, color: 'var(--text-muted)' }}>
                        No exact Wikipedia summary found for &ldquo;{conceptData.query}&rdquo;.
                      </p>
                    )}

                    {conceptData.dictionary && (
                      <div
                        style={{
                          padding: 12,
                          borderRadius: 'var(--radius-sm)',
                          background: 'var(--surface-muted)',
                          border: '1px solid var(--border)',
                        }}
                      >
                        <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>
                          {conceptData.dictionary.word}{' '}
                          <span style={{ color: 'var(--text-subtle)', fontWeight: 500 }}>
                            {conceptData.dictionary.phonetic} ({conceptData.dictionary.partOfSpeech})
                          </span>
                        </div>
                        <div style={{ fontSize: '0.86rem', color: 'var(--text-muted)', marginTop: 4 }}>
                          {conceptData.dictionary.definition}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </section>

            {/* Video Lectures Card */}
            <section className="card">
              <div className="card-header">
                <h2 className="card-title">
                  <Video size={18} color="var(--rose)" /> Video Lectures
                </h2>
                <span className="badge badge-info">
                  {videosData?.source === 'youtube-api' ? 'YouTube Data API v3' : 'Lecture Search'}
                </span>
              </div>
              <div className="card-body">
                {!videosData ? (
                  <p style={{ margin: 0, color: 'var(--text-muted)' }}>
                    Search any topic above to find recommended university lectures and tutorials.
                  </p>
                ) : (
                  <div className="item-list">
                    {videosData.message && (
                      <div className="alert alert-info" style={{ marginBottom: 6 }}>
                        {videosData.message}
                      </div>
                    )}
                    {(videosData.videos || []).map((v) => (
                      <div key={v.id} className="item-row">
                        <div className="item-main">
                          <div className="item-title">{v.title}</div>
                          <div className="item-meta">{v.channelTitle}</div>
                        </div>
                        <a href={v.url} target="_blank" rel="noreferrer" className="btn btn-secondary btn-sm">
                          Watch <ExternalLink size={13} />
                        </a>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>

            {/* Open Library Textbooks Card */}
            <section className="card" style={{ gridColumn: '1 / -1' }}>
              <div className="card-header">
                <h2 className="card-title">
                  <Library size={18} color="var(--amber)" /> Recommended Textbooks &amp; References
                </h2>
                <span className="badge badge-warning">Open Library API</span>
              </div>
              <div className="card-body">
                {books.length === 0 ? (
                  <p style={{ margin: 0, color: 'var(--text-muted)' }}>
                    Run a search above to discover textbooks and reference editions from Open Library.
                  </p>
                ) : (
                  <div className="dashboard-grid">
                    {books.map((book) => (
                      <div key={book.key} className="item-row">
                        <div className="item-main">
                          <div className="item-title">{book.title}</div>
                          <div className="item-meta">
                            <span>{book.authors}</span>
                            {book.firstPublishYear && <span>Published {book.firstPublishYear}</span>}
                          </div>
                        </div>
                        <a href={book.url} target="_blank" rel="noreferrer" className="btn btn-secondary btn-sm">
                          Open <ExternalLink size={13} />
                        </a>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>
          </div>
        </div>
      )}
    </div>
  );
}
